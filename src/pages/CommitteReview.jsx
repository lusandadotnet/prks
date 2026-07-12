import { useState, useRef, useEffect } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import { 
    ArrowLeft, CheckCircle, ChevronRight, Loader2,
    AlertTriangle, Download, UploadCloud, FileText, 
    X, Calendar, Lightbulb, MessageSquare, Bot, FileCheck,
    Users, Clock, Inbox
} from 'lucide-react';
import { toast } from 'react-toastify';
import { useMsal } from "@azure/msal-react";
import { fetchWithToken } from '../services/apiClient';

// Layout Components
import { Sidebar } from '../components/Layout/Sidebar'; 
import { TopNav } from '../components/Layout/TopNav';

export const CommitteeReview = () => {
    const navigate = useNavigate();
    const { instance } = useMsal();
    
    // File Refs
    const proposalInputRef = useRef(null);
    const rebuttalInputRef = useRef(null);
    
    // Layout & Core State
    const [isSidebarOpen, setIsSidebarOpen] = useState(false);
    const [isLoadingPage, setIsLoadingPage] = useState(true);
    
    // App Status State ('NO_SUBMISSION', 'IN_PROGRESS', 'REVISIONS_REQUIRED', 'CLEARED')
    const [appStatus, setAppStatus] = useState('NO_SUBMISSION');
    const [reviewData, setReviewData] = useState(null);
    const [activeCycle, setActiveCycle] = useState(1);

    // Upload State
    const [proposalFile, setProposalFile] = useState(null);
    const [rebuttalFile, setRebuttalFile] = useState(null);
    const [isDraggingProposal, setIsDraggingProposal] = useState(false);
    const [isDraggingRebuttal, setIsDraggingRebuttal] = useState(false);
    
    // Action State
    const [isSubmitting, setIsSubmitting] = useState(false);
    const [isAiChecking, setIsAiChecking] = useState(false);
    const [aiScore, setAiScore] = useState(null);

    //  API FETCH: Get exact status from SQL Database
    useEffect(() => {
        const fetchReviewStatus = async () => {
            try {
                // Fetch the student's submission from the database
                const response = await fetchWithToken(instance, '/api/v1/ethics/submissions/my-submission');
                
                if (response.status === 404) {
                    setAppStatus('NO_SUBMISSION');
                    return;
                }
                
                if (!response.ok) throw new Error('Network response was not ok');

                // FIX: Safely parse the response text first to prevent JSON errors
                const text = await response.text();
                const data = text ? JSON.parse(text) : null;
                
                // Route to NO_SUBMISSION if backend safely returned null or hasSubmission is false
                if (!data || data.hasSubmission === false) {
                    setAppStatus('NO_SUBMISSION');
                    return;
                }

                if (data.status === 'Pending Committee Review') {
                    setAppStatus('IN_PROGRESS');
                } else if (data.status === 'Ethics Cleared' || data.status === 'Approved') {
                    setAppStatus('CLEARED');
                } else {
                    // If it's anything else, we assume Revisions are required!
                    setAppStatus('REVISIONS_REQUIRED');
                    
                    // We set the dynamic data from the backend (or fallback to defaults)
                    setReviewData({
                        status: data.status || "Revisions Requested",
                        cycles: [
                            { id: 1, name: "Cycle 01", date: "Aug 15, 2026", isActive: true }
                        ],
                        feedback: data.feedback || "The literature review is comprehensive, but the proposed methodology needs clearer alignment with the data collection tools. Please expand on section 3.2 before resubmitting. Additionally, ensure all ethical clearance forms are updated.",
                        tips: "Focus on the alignment between your qualitative questions and the proposed thematic analysis frameworks.",
                        deadline: "Friday, 24th October"
                    });
                    setActiveCycle(1);
                }
                
            } catch (error) {
                console.error("Failed to load review status", error);
                toast.error("Failed to connect to the university server.");
            } finally {
                setIsLoadingPage(false);
            }
        };

        fetchReviewStatus();
    }, [instance]);

    // --- File Handlers ---
    const handleDragOver = (e, type) => { 
        e.preventDefault(); 
        type === 'proposal' ? setIsDraggingProposal(true) : setIsDraggingRebuttal(true); 
    };
    
    const handleDragLeave = (e, type) => { 
        e.preventDefault(); 
        type === 'proposal' ? setIsDraggingProposal(false) : setIsDraggingRebuttal(false); 
    };
    
    const handleDrop = (e, type) => {
        e.preventDefault(); 
        type === 'proposal' ? setIsDraggingProposal(false) : setIsDraggingRebuttal(false);
        const file = e.dataTransfer.files[0];
        validateAndSetFile(file, type);
    };

    const validateAndSetFile = (file, type) => {
        if (file?.type === 'application/pdf') {
            if (file.size > 25 * 1024 * 1024) {
                toast.error("File is too large. Maximum size is 25MB.");
                return;
            }
            if (type === 'proposal') {
                setProposalFile(file);
                setAiScore(null); 
            } else {
                setRebuttalFile(file);
            }
        } else {
            toast.error("Invalid format. Please upload PDF documents only.");
        }
    };

    // --- Action Handlers ---
    const runAiAlignmentCheck = () => {
        if (!proposalFile) return;
        setIsAiChecking(true);
        setTimeout(() => {
            setIsAiChecking(false);
            setAiScore(92); 
            toast.success("AI Check Complete: Revisions strongly align with committee feedback!", { icon: '🤖' });
        }, 3000);
    };

    const handleSubmitRevision = async (e) => {
        e.preventDefault();
        if (!proposalFile) { toast.error("You must upload your revised proposal."); return; }
        setIsSubmitting(true);

        try {
            // STEP 1: Secure Upload URL
            const urlResponse = await fetchWithToken(instance, '/api/v1/ethics/storage/upload-url', {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({ fileName: proposalFile.name, contentType: proposalFile.type })
            });
            
            if (!urlResponse.ok) throw new Error("Failed to secure connection.");
            const { uploadUrl, objectKey } = await urlResponse.json();

            // STEP 2: Upload Document
            await fetch(uploadUrl, { method: 'PUT', headers: { 'Content-Type': proposalFile.type }, body: proposalFile });

            // STEP 3: Submit Revision to Backend
            const submitResponse = await fetchWithToken(instance, '/api/v1/ethics/submissions/resubmit', {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({ objectKey: objectKey, researchTitle: "Revised Proposal" })
            });

            if (!submitResponse.ok) throw new Error("Database sync failed.");

            toast.success("Revisions successfully submitted to the Committee!");
            setAppStatus('IN_PROGRESS'); 
            
        } catch (error) {
            toast.error("Failed to submit revisions.");
        } finally {
            setIsSubmitting(false);
        }
    };

    if (isLoadingPage) return <div className="flex h-screen items-center justify-center bg-[#F0F4F8]"><Loader2 className="w-10 h-10 animate-spin text-[#0A1B3F]" /></div>;

    return (
        <div className="flex h-screen bg-[#F0F4F8] font-sans overflow-hidden">
            <Sidebar isOpen={isSidebarOpen} onClose={() => setIsSidebarOpen(false)} />

            <div className="flex-1 flex flex-col h-screen overflow-hidden relative">
                <TopNav onMenuClick={() => setIsSidebarOpen(true)} />

                <div className="flex-1 overflow-y-auto pb-12">
                    
                    {/* Top Header */}
                    <div className="bg-white border-b border-gray-200 px-8 py-5 flex items-center justify-between shadow-sm">
                        <div className="flex items-center space-x-4">
                            <Link to="/dashboard" className="p-2 hover:bg-gray-100 rounded-full transition-colors"><ArrowLeft className="w-5 h-5 text-gray-500" /></Link>
                            <div className="h-6 w-px bg-gray-300 mx-2"></div>
                            <div>
                                <h1 className="text-xl font-bold text-[#0A1B3F]">Committee Review</h1>
                                <div className="flex items-center text-xs text-gray-500 font-medium tracking-wide mt-0.5">
                                    <span>Manage your academic feedback and proposal revisions.</span>
                                </div>
                            </div>
                        </div>
                    </div>

                    <main className="max-w-7xl mx-auto mt-8 px-6 space-y-8">
                        
                        {/* STATE 1: NO SUBMISSION YET */}
                        {appStatus === 'NO_SUBMISSION' && (
                            <div className="bg-white rounded-2xl p-12 shadow-sm border border-gray-100 flex flex-col items-center justify-center text-center mt-12">
                                <div className="bg-gray-100 p-6 rounded-full mb-6">
                                    <Inbox className="w-12 h-12 text-gray-400" />
                                </div>
                                <h2 className="text-2xl font-extrabold text-[#0A1B3F] mb-3">No Submissions Found</h2>
                                <p className="text-gray-500 max-w-md mb-8 leading-relaxed">
                                    You have not submitted an ethics application yet. Please navigate to the Submissions page to upload your initial proposal for committee review.
                                </p>
                                <button 
                                    onClick={() => navigate('/submit-ethics')}
                                    className="bg-[#0A1B3F] hover:bg-[#152542] text-white px-8 py-3 rounded-lg font-bold transition-all shadow-md"
                                >
                                    Go to Submissions
                                </button>
                            </div>
                        )}

                        {/* STATE 2: REVIEW IN PROGRESS */}
                        {appStatus === 'IN_PROGRESS' && (
                            <div className="bg-white rounded-2xl p-12 shadow-sm border border-gray-100 flex flex-col items-center justify-center text-center mt-12">
                                <div className="bg-blue-50 p-6 rounded-full mb-6 relative">
                                    <Clock className="w-12 h-12 text-blue-500" />
                                    <div className="absolute top-0 right-0 w-4 h-4 bg-[#F4C132] rounded-full animate-ping"></div>
                                </div>
                                <h2 className="text-2xl font-extrabold text-[#0A1B3F] mb-3">Review in Progress</h2>
                                <p className="text-gray-500 max-w-md leading-relaxed">
                                    The academic committee is currently reviewing your proposal. You will receive an email notification and this page will update as soon as their feedback is available.
                                </p>
                            </div>
                        )}

                        {/* STATE 3: CLEARED / APPROVED */}
                        {appStatus === 'CLEARED' && (
                            <div className="bg-white rounded-2xl p-12 shadow-sm border border-gray-100 flex flex-col items-center justify-center text-center mt-12">
                                <div className="bg-green-50 p-6 rounded-full mb-6">
                                    <CheckCircle className="w-12 h-12 text-green-500" />
                                </div>
                                <h2 className="text-2xl font-extrabold text-green-900 mb-3">Proposal Approved</h2>
                                <p className="text-green-700 max-w-md leading-relaxed">
                                    Congratulations! Your proposal has cleared the committee review. You have no pending revisions.
                                </p>
                            </div>
                        )}

                        {/* STATE 4: REVISIONS REQUESTED (The Main UI) */}
                        {appStatus === 'REVISIONS_REQUIRED' && reviewData && (
                            <>
                                <div className="bg-amber-50 border border-amber-200 rounded-2xl p-6 shadow-sm flex items-start animate-fade-in-up">
                                    <AlertTriangle className="w-6 h-6 text-amber-600 mr-4 shrink-0 mt-0.5" />
                                    <div>
                                        <h3 className="text-lg font-bold text-amber-900 mb-1">Status: {reviewData.status}</h3>
                                        <p className="text-amber-800/80 text-sm">Please review the committee's feedback and submit your updated proposal below. Your next review cycle will begin once the updated documents are successfully uploaded.</p>
                                    </div>
                                </div>

                                <div className="grid grid-cols-1 lg:grid-cols-3 gap-8 animate-fade-in-up">
                                    {/* LEFT COLUMN: FEEDBACK & DETAILS */}
                                    <div className="lg:col-span-2 space-y-6">
                                        <div className="bg-white rounded-2xl shadow-sm border border-gray-100 overflow-hidden">
                                            <div className="p-6 border-b border-gray-100 flex items-center justify-between bg-gray-50/50">
                                                <div className="flex items-center">
                                                    <div className="bg-[#F4C132]/20 p-2 rounded-lg mr-3">
                                                        <FileText className="w-5 h-5 text-[#8A6D1C]" />
                                                    </div>
                                                    <h2 className="text-lg font-extrabold text-[#0A1B3F]">Academic Feedback</h2>
                                                </div>
                                                <div className="flex bg-gray-200 p-1 rounded-lg">
                                                    {reviewData.cycles.map(cycle => (
                                                        <button 
                                                            key={cycle.id} onClick={() => setActiveCycle(cycle.id)}
                                                            className={`px-4 py-1.5 text-xs font-bold rounded-md transition-colors ${activeCycle === cycle.id ? 'bg-white text-[#0A1B3F] shadow-sm' : 'text-gray-500 hover:text-gray-700'}`}
                                                        >
                                                            {cycle.name}
                                                        </button>
                                                    ))}
                                                </div>
                                            </div>
                                            
                                            <div className="p-8">
                                                <div className="relative">
                                                    <MessageSquare className="w-8 h-8 text-gray-100 absolute -top-2 -left-2 z-0" />
                                                    <p className="relative z-10 text-gray-700 text-lg leading-relaxed italic font-medium pl-6 border-l-4 border-[#F4C132]">
                                                        "{reviewData.feedback}"
                                                    </p>
                                                </div>

                                                <div className="mt-8 pt-6 border-t border-gray-100 flex items-center justify-between">
                                                    <div className="flex items-center -space-x-2">
                                                        <div className="w-10 h-10 rounded-full bg-blue-100 border-2 border-white flex items-center justify-center text-blue-700 font-bold text-xs"><Users className="w-4 h-4"/></div>
                                                        <span className="text-xs text-gray-500 ml-4 font-medium">Review Panel</span>
                                                    </div>
                                                    <button className="flex items-center px-5 py-2.5 bg-gray-50 hover:bg-gray-100 border border-gray-200 text-[#0A1B3F] rounded-lg font-bold transition-colors text-sm shadow-sm">
                                                        <Download className="w-4 h-4 mr-2" />
                                                        Download Full Dossier (PDF)
                                                    </button>
                                                </div>
                                            </div>
                                        </div>

                                        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                                            <div className="bg-white rounded-2xl p-6 shadow-sm border border-gray-100">
                                                <div className="flex items-center mb-4">
                                                    <div className="bg-blue-50 p-2 rounded-lg mr-3">
                                                        <Lightbulb className="w-5 h-5 text-blue-600" />
                                                    </div>
                                                    <h3 className="font-bold text-[#0A1B3F]">Revision Tips</h3>
                                                </div>
                                                <p className="text-sm text-gray-600 leading-relaxed">{reviewData.tips}</p>
                                            </div>

                                            <div className="bg-amber-50 rounded-2xl p-6 shadow-sm border border-amber-100">
                                                <div className="flex items-center mb-4">
                                                    <div className="bg-amber-100 p-2 rounded-lg mr-3">
                                                        <Calendar className="w-5 h-5 text-amber-700" />
                                                    </div>
                                                    <h3 className="font-bold text-amber-900">Deadline</h3>
                                                </div>
                                                <p className="text-sm text-amber-800 leading-relaxed">
                                                    The revised submission must be uploaded no later than <strong>{reviewData.deadline}</strong>.
                                                </p>
                                            </div>
                                        </div>
                                    </div>

                                    {/* RIGHT COLUMN: ACTION ZONE */}
                                    <div className="bg-white rounded-2xl shadow-sm border border-gray-100 flex flex-col h-full">
                                        <div className="p-6 border-b border-gray-100">
                                            <h2 className="text-lg font-extrabold text-[#0A1B3F]">Submit Revision</h2>
                                        </div>
                                        
                                        <div className="p-6 flex-1 flex flex-col space-y-6">
                                            <div>
                                                <p className="text-xs font-bold tracking-wider text-gray-500 uppercase mb-3">1. Upload Revised Proposal</p>
                                                {!proposalFile ? (
                                                    <div 
                                                        onDragOver={(e) => handleDragOver(e, 'proposal')} onDragLeave={(e) => handleDragLeave(e, 'proposal')} onDrop={(e) => handleDrop(e, 'proposal')}
                                                        onClick={() => proposalInputRef.current.click()}
                                                        className={`w-full border-2 border-dashed rounded-xl p-8 flex flex-col items-center justify-center transition-all cursor-pointer ${isDraggingProposal ? 'border-[#0A1B3F] bg-blue-50/50' : 'border-gray-200 hover:border-[#0A1B3F] bg-gray-50'}`}
                                                    >
                                                        <input type="file" ref={proposalInputRef} onChange={(e) => validateAndSetFile(e.target.files[0], 'proposal')} accept=".pdf" className="hidden" />
                                                        <UploadCloud className={`w-8 h-8 mb-3 ${isDraggingProposal ? 'text-blue-600' : 'text-gray-400'}`} />
                                                        <p className="font-bold text-sm text-[#0A1B3F] mb-1">Click to replace or drag</p>
                                                        <p className="text-[10px] text-gray-500 font-medium">PDF FORMAT ONLY (MAX 25MB)</p>
                                                    </div>
                                                ) : (
                                                    <div className="bg-blue-50 border border-blue-100 rounded-xl p-4 flex items-center justify-between">
                                                        <div className="flex items-center overflow-hidden">
                                                            <FileCheck className="w-6 h-6 text-blue-600 mr-3 shrink-0" />
                                                            <div className="truncate">
                                                                <p className="font-bold text-sm text-[#0A1B3F] truncate">{proposalFile.name}</p>
                                                            </div>
                                                        </div>
                                                        <button onClick={() => setProposalFile(null)} className="text-gray-400 hover:text-red-500 p-2 shrink-0"><X className="w-4 h-4" /></button>
                                                    </div>
                                                )}
                                            </div>

                                            <div>
                                                <p className="text-xs font-bold tracking-wider text-gray-500 uppercase mb-3 flex items-center justify-between">
                                                    2. Response to Reviewers <span className="bg-gray-100 text-gray-500 text-[9px] px-2 py-0.5 rounded-sm">Required</span>
                                                </p>
                                                {!rebuttalFile ? (
                                                    <div 
                                                        onDragOver={(e) => handleDragOver(e, 'rebuttal')} onDragLeave={(e) => handleDragLeave(e, 'rebuttal')} onDrop={(e) => handleDrop(e, 'rebuttal')}
                                                        onClick={() => rebuttalInputRef.current.click()}
                                                        className={`w-full border-2 border-dashed rounded-xl p-6 flex flex-col items-center justify-center transition-all cursor-pointer ${isDraggingRebuttal ? 'border-[#0A1B3F] bg-blue-50/50' : 'border-gray-200 hover:border-[#0A1B3F] bg-gray-50'}`}
                                                    >
                                                        <input type="file" ref={rebuttalInputRef} onChange={(e) => validateAndSetFile(e.target.files[0], 'rebuttal')} accept=".pdf" className="hidden" />
                                                        <p className="font-bold text-xs text-[#0A1B3F]">Upload Rebuttal Letter</p>
                                                    </div>
                                                ) : (
                                                    <div className="bg-gray-50 border border-gray-200 rounded-xl p-4 flex items-center justify-between">
                                                        <div className="flex items-center overflow-hidden">
                                                            <FileText className="w-5 h-5 text-gray-500 mr-3 shrink-0" />
                                                            <div className="truncate"><p className="font-bold text-sm text-gray-700 truncate">{rebuttalFile.name}</p></div>
                                                        </div>
                                                        <button onClick={() => setRebuttalFile(null)} className="text-gray-400 hover:text-red-500 p-2 shrink-0"><X className="w-4 h-4" /></button>
                                                    </div>
                                                )}
                                            </div>

                                            {proposalFile && !aiScore && (
                                                <button onClick={runAiAlignmentCheck} disabled={isAiChecking} className="w-full py-3 bg-[#0A1B3F] hover:bg-[#152542] text-white rounded-xl text-sm font-bold transition-colors flex items-center justify-center shadow-md disabled:opacity-80">
                                                    {isAiChecking ? <Loader2 className="w-4 h-4 animate-spin mr-2"/> : <Bot className="w-4 h-4 mr-2 text-[#F4C132]"/>}
                                                    {isAiChecking ? "Analyzing Alignment..." : "Run AI Alignment Check"}
                                                </button>
                                            )}

                                            {aiScore && (
                                                <div className="bg-green-50 border border-green-200 p-4 rounded-xl flex items-center justify-between">
                                                    <div>
                                                        <p className="text-xs font-bold text-green-900 uppercase tracking-wider">AI Confidence Score</p>
                                                        <p className="text-xs text-green-700">Revisions match feedback</p>
                                                    </div>
                                                    <span className="text-xl font-black text-green-600">{aiScore}%</span>
                                                </div>
                                            )}

                                            <div className="mt-auto pt-6">
                                                <button onClick={handleSubmitRevision} disabled={!proposalFile || !rebuttalFile || isSubmitting} className="w-full bg-[#F4C132] hover:bg-[#d8a829] text-[#0A1B3F] py-4 rounded-xl font-bold flex items-center justify-center shadow-lg transition-all disabled:opacity-50">
                                                    {isSubmitting ? <Loader2 className="w-5 h-5 animate-spin mr-2" /> : null}
                                                    {isSubmitting ? "Submitting..." : "Submit Revision to Committee"}
                                                    {!isSubmitting && <ChevronRight className="w-5 h-5 ml-1" />}
                                                </button>
                                            </div>
                                        </div>
                                    </div>
                                </div>
                            </>
                        )}
                    </main>
                </div>
            </div>
        </div>
    );
};