import { useState, useRef, useEffect } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import { 
    ArrowLeft, CheckCircle, ShieldCheck, ChevronRight, Loader2,
    Clock, AlertCircle, FileText, UploadCloud, Link as LinkIcon,
    RefreshCw, ExternalLink, Download, FileCheck, Bookmark, Trash2,
    Lock
} from 'lucide-react';
import { toast } from 'react-toastify';
import { useMsal } from "@azure/msal-react";
import { fetchWithToken } from '../services/apiClient';

// Layout Components
import { Sidebar } from '../components/Layout/Sidebar'; 
import { TopNav } from '../components/Layout/TopNav';

export const MeosTracking = () => {
    const navigate = useNavigate();
    const { instance } = useMsal();
    
    // Layout State
    const [isSidebarOpen, setIsSidebarOpen] = useState(false);
    const [isLoadingPage, setIsLoadingPage] = useState(true);
    const [hasProposal, setHasProposal] = useState(false);

    // --- TRACKING STATE ---
    // Phases: 1 (Proposal Approved), 2 (MEOS Submitted), 3 (Committee Review), 4 (Ethics Cleared)
    const [currentPhase, setCurrentPhase] = useState(1); 
    
    // Form State
    const [meosRef, setMeosRef] = useState('');
    const [submissionDate, setSubmissionDate] = useState('');
    const [isSubmittingTracking, setIsSubmittingTracking] = useState(false);
    
    // Intelligence State
    const [isRevisionsRequired, setIsRevisionsRequired] = useState(false);
    const [daysInReview, setDaysInReview] = useState(0);

    // Final Certificate State
    const [certificateKey, setCertificateKey] = useState(null);

    // Get exact status from SQL Database
    useEffect(() => {
        const fetchTrackingData = async () => {
            try {
                const response = await fetchWithToken(instance, '/api/v1/ethics/meos-tracking');
                if (response.ok) {
                    const data = await response.json();
                    
                    // Check if they even have an active proposal yet
                    if (data.hasProposal === false) {
                        setHasProposal(false);
                    } else {
                        setHasProposal(true);
                        setCurrentPhase(data.currentPhase);
                        if (data.meosReference) setMeosRef(data.meosReference);
                        if (data.submissionDate) setSubmissionDate(data.submissionDate.split('T')[0]); 
                        setIsRevisionsRequired(data.isRevisionsRequired);
                        if (data.certificateKey) setCertificateKey(data.certificateKey);
                    }
                }
            } catch (error) {
                console.error("Failed to load tracking data", error);
                toast.error("Failed to connect to university servers.");
            } finally {
                setIsLoadingPage(false);
            }
        };

        fetchTrackingData();
    }, [instance]);

    // SLA Timer Logic (Runs if they are in Phase 3)
    useEffect(() => {
        if (currentPhase >= 3 && submissionDate) {
            const submitDate = new Date(submissionDate);
            const today = new Date();
            const diffTime = Math.abs(today - submitDate);
            const diffDays = Math.ceil(diffTime / (1000 * 60 * 60 * 24)); 
            setDaysInReview(diffDays);
        }
    }, [currentPhase, submissionDate]);

    // --- HANDLERS ---

    // 1. Strict MEOS Reference Validation & Live Submit
    const handleMeosLogSubmit = async (e) => {
        e.preventDefault();
        
        // Strict Regex: YYYY-AAA-1234-5678 (e.g., 2026-LAW-2867-5532)
        const refRegex = /^\d{4}-[A-Z]{3}-\d{4}-\d{4}$/i;

        if (!refRegex.test(meosRef)) {
            toast.error("Invalid Reference Format. Must be YYYY-AAA-1234-5678", {
                style: { backgroundColor: '#fee2e2', color: '#991b1b', fontWeight: 'bold' }
            });
            return;
        }

        if (!submissionDate) {
            toast.error("Please provide the exact MEOS Submission Date.");
            return;
        }

        setIsSubmittingTracking(true);

        try {
            const response = await fetchWithToken(instance, '/api/v1/ethics/meos-tracking/log', { 
                method: 'POST', 
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({ MeosReference: meosRef, SubmissionDate: submissionDate }) 
            });

            if (!response.ok) throw new Error("Database sync failed.");

            toast.success("MEOS Tracking synchronized securely!");
            setCurrentPhase(3); // Move to Committee Review
        } catch (error) {
            toast.error("Failed to sync with the server.");
        } finally {
            setIsSubmittingTracking(false);
        }
    };

    // 2. Live Revision Toggle
    const handleToggleRevisions = async () => {
        try {
            const response = await fetchWithToken(instance, '/api/v1/ethics/meos-tracking/toggle-revisions', { 
                method: 'POST',
                headers: { 'Content-Type': 'application/json' }
            });

            if (response.ok) {
                const data = await response.json();
                setIsRevisionsRequired(data.isRevisionsRequired);
                
                if (data.isRevisionsRequired) {
                    toast.warning("Status Updated: Revisions Required. Supervisor Notified.");
                } else {
                    toast.success("Status Updated: Revisions Completed. Resumed pending review.");
                }
            }
        } catch (error) {
            toast.error("Failed to update revision status.");
        }
    };

    // 3. Download Certificate Handler
    const handleDownloadCertificate = () => {
        if (!certificateKey) {
            toast.error("Certificate is not yet available.");
            return;
        }
        
        // Trigger the download directly from S3 using the S3 Key
        const s3BaseUrl = "https://postgradbucket.s3.af-south-1.amazonaws.com/";
        const fullUrl = `${s3BaseUrl}${certificateKey}`;
        
        window.open(fullUrl, '_blank');
        toast.success("Downloading Official Certificate...", { icon: '📄' });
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
                                <h1 className="text-xl font-bold text-[#0A1B3F]">Official MEOS Tracking</h1>
                                <div className="flex items-center text-xs text-gray-500 font-medium tracking-wide mt-0.5">
                                    <Link to="/dashboard" className="hover:text-[#0A1B3F]">Dashboard</Link>
                                    <ChevronRight className="w-3 h-3 mx-1" />
                                    <span className="text-[#0A1B3F]">External Sync</span>
                                </div>
                            </div>
                        </div>
                        <button onClick={() => window.open("https://meos-apply.mandela.ac.za/", "_blank")} className="hidden md:flex items-center space-x-2 bg-[#F4C132] hover:bg-[#d8a829] text-[#0A1B3F] px-4 py-2 rounded-lg font-bold transition-all shadow-sm">
                            <span>Launch Official MEOS</span>
                            <ExternalLink className="w-4 h-4" />
                        </button>
                    </div>

                    <main className="max-w-7xl mx-auto mt-8 px-6 space-y-8">
                        
                        {/* NO PROPOSAL STATE */}
                        {!hasProposal ? (
                            <div className="bg-white rounded-2xl p-16 shadow-sm border border-gray-100 flex flex-col items-center justify-center text-center mt-12 animate-fade-in-up">
                                <div className="bg-blue-50 p-6 rounded-full mb-6">
                                    <ShieldCheck className="w-16 h-16 text-blue-300" />
                                </div>
                                <h2 className="text-2xl font-extrabold text-[#0A1B3F] mb-4">No Active Proposal Found</h2>
                                <p className="text-gray-500 max-w-lg mb-8 leading-relaxed text-lg">
                                    You must submit an internal Ethics Proposal to the system before you can track an external MEOS application.
                                </p>
                                <button 
                                    onClick={() => navigate('/submit-ethics')}
                                    className="bg-[#0A1B3F] hover:bg-[#152542] text-white px-8 py-3.5 rounded-xl font-bold transition-all flex items-center shadow-lg"
                                >
                                    <FileText className="w-5 h-5 mr-2" />
                                    Submit Internal Proposal First
                                </button>
                            </div>
                        ) : (
                            <>
                                {/* THE 4-STEP PROGRESS UI */}
                                <div className="bg-white rounded-2xl p-8 shadow-sm border border-gray-100 animate-fade-in-up">
                                    <div className="flex flex-col md:flex-row items-center justify-between relative">
                                        <div className="hidden md:block absolute top-1/2 left-10 right-10 h-1 bg-gray-100 -z-10 -translate-y-1/2"></div>
                                        
                                        {[
                                            { step: 1, title: "Proposal Approved", desc: "Internal Cleared" },
                                            { step: 2, title: "MEOS Logged", desc: "Sync Reference" },
                                            { step: 3, title: "Committee Review", desc: "Infonetica System" },
                                            { step: 4, title: "Ethics Cleared", desc: "Download Certificate" }
                                        ].map((item) => (
                                            <div key={item.step} className="flex flex-col items-center bg-white px-4 relative z-10 w-full md:w-1/4 mb-6 md:mb-0">
                                                <div className={`w-12 h-12 rounded-full flex items-center justify-center font-bold text-lg mb-3 transition-all duration-500
                                                    ${currentPhase > item.step ? 'bg-green-500 text-white shadow-lg shadow-green-500/30' : 
                                                    currentPhase === item.step ? 'bg-[#0A1B3F] text-[#F4C132] ring-4 ring-[#0A1B3F]/20' : 
                                                    'bg-gray-100 text-gray-400 border-2 border-gray-200'}`}
                                                >
                                                    {currentPhase > item.step ? <CheckCircle className="w-6 h-6" /> : item.step}
                                                </div>
                                                <p className={`font-bold text-sm ${currentPhase >= item.step ? 'text-[#0A1B3F]' : 'text-gray-400'}`}>{item.title}</p>
                                                <p className="text-xs text-gray-500">{item.desc}</p>
                                            </div>
                                        ))}
                                    </div>
                                </div>

                                <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
                                    
                                    {/* LEFT COLUMN: INTERACTIVE INPUTS */}
                                    <div className="lg:col-span-2 space-y-6">
                                        
                                        {/* CARD 1: MEOS Sync Form */}
                                        <div className={`bg-white rounded-2xl shadow-sm border border-gray-100 overflow-hidden transition-all duration-500 ${currentPhase > 2 ? 'opacity-70 pointer-events-none' : 'animate-fade-in-up'}`}>
                                            <div className="p-6 border-b border-gray-100 flex items-center justify-between bg-blue-50/30">
                                                <h2 className="text-lg font-extrabold text-[#0A1B3F] flex items-center">
                                                    <LinkIcon className="w-5 h-5 mr-3 text-blue-600" />
                                                    Synchronize External Application
                                                </h2>
                                                {currentPhase > 2 && <span className="bg-green-100 text-green-800 text-xs font-bold px-3 py-1 rounded-full flex items-center"><CheckCircle className="w-3 h-3 mr-1"/> Synced</span>}
                                            </div>
                                            
                                            <form onSubmit={handleMeosLogSubmit} className="p-8">
                                                <div className="bg-amber-50 border border-amber-200 text-amber-800 p-4 rounded-xl mb-6 text-sm flex items-start">
                                                    <AlertCircle className="w-5 h-5 mr-3 shrink-0 mt-0.5" />
                                                    <p>Create your application on the official <a href="https://meos-apply.mandela.ac.za/" target="_blank" rel="noreferrer" className="font-bold underline text-amber-900">NMU MEOS Platform</a> first. Once you secure PI signatures and submit, paste your official Tracking ID below.</p>
                                                </div>

                                                <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                                                    <div className="space-y-2">
                                                        <label className="text-xs font-bold tracking-wider text-gray-500 uppercase">Official MEOS Reference</label>
                                                        <input 
                                                            type="text" required 
                                                            value={meosRef} onChange={(e) => setMeosRef(e.target.value.toUpperCase())}
                                                            placeholder="YYYY-AAA-1234-5678"
                                                            className="w-full px-4 py-3 bg-gray-50 border border-gray-200 text-[#0A1B3F] rounded-lg font-bold focus:bg-white focus:border-blue-500 outline-none transition-all placeholder:font-normal"
                                                        />
                                                    </div>
                                                    <div className="space-y-2">
                                                        <label className="text-xs font-bold tracking-wider text-gray-500 uppercase">Exact Submission Date</label>
                                                        <input 
                                                            type="date" required 
                                                            value={submissionDate} onChange={(e) => setSubmissionDate(e.target.value)}
                                                            className="w-full px-4 py-3 bg-gray-50 border border-gray-200 text-[#0A1B3F] rounded-lg font-bold focus:bg-white focus:border-blue-500 outline-none transition-all"
                                                        />
                                                    </div>
                                                </div>

                                                <div className="mt-8 flex justify-end">
                                                    <button 
                                                        type="submit" disabled={isSubmittingTracking || currentPhase > 2}
                                                        className="bg-[#0A1B3F] hover:bg-[#152542] text-white px-8 py-3 rounded-lg font-bold transition-all flex items-center shadow-lg disabled:opacity-50"
                                                    >
                                                        {isSubmittingTracking ? <Loader2 className="w-5 h-5 animate-spin mr-2" /> : <RefreshCw className="w-5 h-5 mr-2" />}
                                                        Link Application
                                                    </button>
                                                </div>
                                            </form>
                                        </div>

                                        {/* CARD 2: Final Certificate Download */}
                                        <div className={`bg-white rounded-2xl shadow-sm border border-gray-100 overflow-hidden transition-all duration-500 ${currentPhase < 3 ? 'opacity-50 grayscale pointer-events-none' : 'animate-fade-in-up'}`} style={{animationDelay: '100ms'}}>
                                            <div className="p-6 border-b border-gray-100 flex items-center justify-between">
                                                <h2 className="text-lg font-extrabold text-[#0A1B3F] flex items-center">
                                                    <ShieldCheck className="w-5 h-5 mr-3 text-green-600" />
                                                    Final Approval Documentation
                                                </h2>
                                            </div>
                                            <div className="p-8">
                                                
                                                {currentPhase < 4 ? (
                                                    <div className="flex flex-col items-center justify-center p-8 bg-gray-50 border border-gray-200 rounded-xl text-center">
                                                        <Lock className="w-12 h-12 text-gray-300 mb-4" />
                                                        <p className="font-bold text-gray-600 text-lg mb-2">Awaiting External Board Approval</p>
                                                        <p className="text-sm text-gray-500 max-w-md">Once the external MEOS committee issues your final clearance, the official certificate will appear here for download.</p>
                                                    </div>
                                                ) : (
                                                    <div className="flex flex-col md:flex-row items-center justify-between p-6 bg-green-50 border-2 border-green-500 rounded-xl">
                                                        <div className="flex items-center mb-4 md:mb-0">
                                                            <div className="bg-green-500 p-3 rounded-full mr-4 shadow-sm shadow-green-500/40">
                                                                <FileCheck className="w-8 h-8 text-white" />
                                                            </div>
                                                            <div>
                                                                <p className="font-extrabold text-green-900 text-lg">Ethics Cleared</p>
                                                                <p className="text-sm font-medium text-green-700 mt-0.5">Your official certificate is ready.</p>
                                                            </div>
                                                        </div>
                                                        <button 
                                                            onClick={handleDownloadCertificate}
                                                            className="w-full md:w-auto bg-[#0A1B3F] hover:bg-[#152542] text-white px-8 py-4 rounded-xl font-bold transition-all shadow-lg flex items-center justify-center group hover:-translate-y-0.5"
                                                        >
                                                            <Download className="w-5 h-5 mr-2 group-hover:scale-110 transition-transform" />
                                                            Download Certificate
                                                        </button>
                                                    </div>
                                                )}
                                            </div>
                                        </div>
                                    </div>

                                    {/* RIGHT COLUMN: INTELLIGENCE & TRACKING */}
                                    <div className="space-y-6 animate-fade-in-up" style={{animationDelay: '200ms'}}>
                                        
                                        {/* CARD 3: SLA Tracker */}
                                        <div className="bg-[#0A1B3F] text-white rounded-2xl p-6 shadow-xl relative overflow-hidden">
                                            <div className="absolute -right-4 -top-4 opacity-10"><Clock className="w-32 h-32" /></div>
                                            <h3 className="text-xs font-bold uppercase tracking-widest text-blue-300 mb-6">Service Level Tracker</h3>
                                            
                                            {currentPhase < 3 ? (
                                                <div className="text-center py-6">
                                                    <p className="text-sm text-gray-400 font-medium">Link your MEOS reference to activate the timeline tracker.</p>
                                                </div>
                                            ) : currentPhase === 4 ? (
                                                <div className="relative z-10 flex flex-col items-center">
                                                    <div className="text-5xl font-black mb-2 text-green-400"><CheckCircle className="w-16 h-16" /></div>
                                                    <p className="text-sm font-bold text-green-100 mb-2">Process Completed</p>
                                                </div>
                                            ) : (
                                                <div className="relative z-10 flex flex-col items-center">
                                                    <div className={`text-6xl font-black mb-2 ${daysInReview > 45 ? 'text-red-400 animate-pulse' : 'text-[#F4C132]'}`}>
                                                        {daysInReview}
                                                    </div>
                                                    <p className="text-sm font-bold text-blue-100 mb-6">Days in Committee Review</p>
                                                    
                                                    {daysInReview > 45 && (
                                                        <div className="bg-red-500/20 border border-red-500/50 rounded-lg p-3 text-xs">
                                                            ⚠️ Review period exceeds institutional average. A notification has been sent to your supervisor.
                                                        </div>
                                                    )}
                                                </div>
                                            )}
                                        </div>

                                        {/* CARD 4: Revisions Toggle */}
                                        <div className={`bg-white rounded-2xl p-6 shadow-sm border border-gray-100 transition-all ${currentPhase < 3 || currentPhase === 4 ? 'opacity-50 pointer-events-none' : ''}`}>
                                            <h3 className="text-xs font-bold uppercase tracking-widest text-gray-500 mb-4">Review Status Override</h3>
                                            <div className="flex items-center justify-between p-4 bg-gray-50 rounded-xl border border-gray-100">
                                                <div>
                                                    <p className="font-bold text-[#0A1B3F] text-sm">Action Required</p>
                                                    <p className="text-xs text-gray-500">Committee requested revisions?</p>
                                                </div>
                                                <button 
                                                    onClick={handleToggleRevisions}
                                                    className={`relative inline-flex h-6 w-11 items-center rounded-full transition-colors ${isRevisionsRequired ? 'bg-amber-500' : 'bg-gray-300'}`}
                                                >
                                                    <span className={`inline-block h-4 w-4 transform rounded-full bg-white transition-transform ${isRevisionsRequired ? 'translate-x-6' : 'translate-x-1'}`} />
                                                </button>
                                            </div>
                                        </div>

                                        {/* CARD 5: Quick Resources */}
                                        <div className="bg-white rounded-2xl p-6 shadow-sm border border-gray-100">
                                            <h3 className="text-xs font-bold uppercase tracking-widest text-gray-500 mb-4 flex items-center">
                                                <Bookmark className="w-4 h-4 mr-2" /> Essential Resources
                                            </h3>
                                            <div className="space-y-3">
                                                <a href="#" className="flex items-center justify-between p-3 hover:bg-blue-50 rounded-lg transition-colors group">
                                                    <span className="text-sm font-bold text-gray-700 group-hover:text-blue-700">Informed Consent Template</span>
                                                    <Download className="w-4 h-4 text-gray-400 group-hover:text-blue-500" />
                                                </a>
                                                <a href="#" className="flex items-center justify-between p-3 hover:bg-blue-50 rounded-lg transition-colors group">
                                                    <span className="text-sm font-bold text-gray-700 group-hover:text-blue-700">NMU Code of Conduct</span>
                                                    <Download className="w-4 h-4 text-gray-400 group-hover:text-blue-500" />
                                                </a>
                                                <a href="#" className="flex items-center justify-between p-3 hover:bg-blue-50 rounded-lg transition-colors group">
                                                    <span className="text-sm font-bold text-gray-700 group-hover:text-blue-700">REC-H User Guide</span>
                                                    <Download className="w-4 h-4 text-gray-400 group-hover:text-blue-500" />
                                                </a>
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