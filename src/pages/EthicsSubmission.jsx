import { useState, useRef, useEffect } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import { 
    ArrowLeft, UploadCloud, FileText, CheckCircle, 
    AlertTriangle, Trash2, ShieldCheck, ChevronRight, Loader2,
    TrendingUp, Bot, BookOpen, FileCheck, Users, Milestone,
    Lock, Unlock, Clock, Edit3
} from 'lucide-react';
import { toast } from 'react-toastify';
import { useMsal } from "@azure/msal-react";
import { fetchWithToken } from '../services/apiClient';
import { Sidebar } from '../components/Layout/Sidebar'; 
import { TopNav } from '../components/Layout/TopNav';

export const EthicsSubmission = () => {
    const navigate = useNavigate();
    const fileInputRef = useRef(null);
    const { instance } = useMsal(); 
    
    const [isSidebarOpen, setIsSidebarOpen] = useState(false);
    const [isLoadingPage, setIsLoadingPage] = useState(true);

    const [isDragging, setIsDragging] = useState(false);
    const [file, setFile] = useState(null);
    const [isSubmitting, setIsSubmitting] = useState(false);
    const [uploadProgress, setUploadProgress] = useState(0);

    const [existingSubmission, setExistingSubmission] = useState(null);
    const [isEditing, setIsEditing] = useState(false); 

    const [isAnalyzing, setIsAnalyzing] = useState(false);
    const [aiFeedback, setAiFeedback] = useState(null);

    const [formData, setFormData] = useState({
        researchTitle: '',
        supervisor: '',
        riskLevel: 'Low',
        humanSubjects: 'No'
    });

    useEffect(() => {
        const fetchSubmissionStatus = async () => {
            try {
                const response = await fetchWithToken(instance, '/api/v1/ethics/submissions/my-submission');
                
                if (response.status === 200) {
                    const data = await response.json();
                    
                    // FIX: Ensure the API actually returned a submission before locking the form
                    if (data && data.hasSubmission !== false) {
                        setExistingSubmission(data);
                        setIsEditing(false); 
                        
                        setFormData({
                            researchTitle: data.title || '',
                            supervisor: data.supervisor || '',
                            riskLevel: data.riskLevel || 'Low',
                            humanSubjects: 'No'
                        });
                    }
                }
            } catch (error) {
                console.error("Failed to fetch submission status", error);
            } finally {
                setIsLoadingPage(false);
            }
        };

        fetchSubmissionStatus();
    }, [instance]);

    // REAL AI ANALYSIS HOOK
    useEffect(() => {
        const runRealAiAnalysis = async () => {
            if (file && formData.researchTitle !== '') {
                setIsAnalyzing(true);
                
                try {
                    const formDataPayload = new FormData();
                    formDataPayload.append('document', file);
                    formDataPayload.append('title', formData.researchTitle);
                    formDataPayload.append('riskLevel', formData.riskLevel);

                    const response = await fetchWithToken(instance, '/api/v1/ethics/submissions/analyze-draft', {
                        method: 'POST',
                        body: formDataPayload 
                    });

                    if (response.ok) {
                        const data = await response.json();
                        
                        setAiFeedback({
                            saturation: data.saturation || data.Saturation || 0,
                            competitiveness: data.competitiveness || data.Competitiveness || "Pending",
                            suggestion: data.suggestion || data.Suggestion || "Analysis complete."
                        });
                        
                        toast.info("AI Document Review Complete", { icon: '🤖', autoClose: 3000 });
                    } else {
                        throw new Error("Analysis failed");
                    }
                } catch (error) {
                    console.error("AI Check Error:", error);
                    toast.error("Could not run AI analysis on this document.");
                    setAiFeedback(null);
                } finally {
                    setIsAnalyzing(false);
                }
            } else if (!file) {
                setAiFeedback(null);
            }
        };

        runRealAiAnalysis();
    }, [file]);

    const handleDragOver = (e) => { e.preventDefault(); setIsDragging(true); };
    const handleDragLeave = (e) => { e.preventDefault(); setIsDragging(false); };
    
    const handleDrop = (e) => {
        e.preventDefault();
        setIsDragging(false);
        if (isFormLocked) return; 
        validateAndSetFile(e.dataTransfer.files[0]);
    };

    const handleFileSelect = (e) => validateAndSetFile(e.target.files[0]);

    const validateAndSetFile = (selectedFile) => {
        if (!formData.researchTitle) {
            toast.warning("Please enter your Research Title first so the AI can analyze the alignment.", {
                style: { backgroundColor: '#0A1B3F', color: '#FFFFFF', fontWeight: 'bold' },
                progressStyle: { background: '#F4C132' },
                icon: '🛡️'
            });
            return;
        }

        if (selectedFile && selectedFile.type === 'application/pdf') {
            if (selectedFile.size > 10 * 1024 * 1024) { 
                toast.error("File is too large. Maximum size is 10MB.");
                return;
            }
            setFile(selectedFile);
        } else {
            toast.error("Invalid file type. Please upload a PDF document.");
        }
    };

    const removeFile = () => {
        setFile(null);
        if (fileInputRef.current) fileInputRef.current.value = '';
    };

    const handleUnlockClick = () => {
        toast.info(
            ({ closeToast }) => (
                <div className="p-2">
                    <p className="font-bold mb-2">Unlock Submission?</p>
                    <p className="text-sm mb-4">This will delete your previous file and use 1 attempt. Proceed?</p>
                    <div className="flex space-x-2">
                        <button 
                            className="bg-red-600 text-white px-3 py-1 rounded text-xs font-bold"
                            onClick={() => {
                                setIsEditing(true);
                                closeToast();
                            }}
                        >
                            Yes, Proceed
                        </button>
                        <button 
                            className="bg-gray-200 text-gray-800 px-3 py-1 rounded text-xs font-bold"
                            onClick={closeToast}
                        >
                            Cancel
                        </button>
                    </div>
                </div>
            ),
            {
                autoClose: false, 
                closeOnClick: false,
                style: { backgroundColor: '#FFFFFF', color: '#0A1B3F', border: '2px solid #0A1B3F' }
            }
        );
    };
    
    const handleSubmit = async (e) => {
        e.preventDefault();
        
        if (!file) {
            toast.error("Please upload your Ethics Application PDF.");
            return;
        }

        setIsSubmitting(true);
        setUploadProgress(10); 

        try {
            setUploadProgress(30);
            const urlResponse = await fetchWithToken(instance, '/api/v1/ethics/storage/upload-url', {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({ fileName: file.name, contentType: file.type })
            });

            if (!urlResponse.ok) throw new Error("Failed to securely connect to the server.");
            const { uploadUrl, objectKey } = await urlResponse.json();

            setUploadProgress(60);
            const uploadResponse = await fetch(uploadUrl, {
                method: 'PUT',
                headers: { 'Content-Type': file.type },
                body: file
            });

            if (!uploadResponse.ok) throw new Error("Cloud document upload failed.");

            setUploadProgress(85);
            
            // FIX: Uses existingSubmission to decide route
            const endpoint = existingSubmission ? '/api/v1/ethics/submissions/resubmit' : '/api/v1/ethics/submissions/submit';
            
            const submitResponse = await fetchWithToken(instance, endpoint, {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({
                    objectKey: objectKey,
                    researchTitle: formData.researchTitle,
                    supervisorId: formData.supervisor, // Backend might expect ID instead of name
                    riskLevel: formData.riskLevel
                })
            });

            if (!submitResponse.ok) throw new Error("Failed to save submission to the database.");

            setUploadProgress(100);
            toast.success("Ethics application securely submitted!", {
                style: { backgroundColor: '#0A1B3F', color: '#FFFFFF' },
                progressStyle: { background: '#F4C132' },
                icon: '🛡️'
            });

            setTimeout(() => {
                navigate('/dashboard');
            }, 1500);

        } catch (error) {
            console.error("Submission Error:", error);
            toast.error(error.message || "An error occurred during submission.");
            setIsSubmitting(false);
            setUploadProgress(0); 
        }
    };

    const isFormLocked = existingSubmission !== null && !isEditing;
    const isPermanentlyLocked = existingSubmission?.attemptsUsed >= existingSubmission?.maxAttempts;

    if (isLoadingPage) {
        return (
            <div className="flex h-screen items-center justify-center bg-[#F0F4F8]">
                <Loader2 className="w-10 h-10 animate-spin text-[#0A1B3F]" />
            </div>
        );
    }

    return (
        <div className="flex h-screen bg-[#F0F4F8] font-sans overflow-hidden">
            <Sidebar isOpen={isSidebarOpen} onClose={() => setIsSidebarOpen(false)} />

            <div className="flex-1 flex flex-col h-screen overflow-hidden relative">
                <TopNav onMenuClick={() => setIsSidebarOpen(true)} />

                <div className="flex-1 overflow-y-auto pb-12">
                    <div className="bg-white border-b border-gray-200 px-8 py-5 flex items-center justify-between shadow-sm">
                        <div className="flex items-center space-x-4">
                            <Link to="/dashboard" className="p-2 hover:bg-gray-100 rounded-full transition-colors group flex items-center space-x-2">
                                <ArrowLeft className="w-5 h-5 text-gray-500 group-hover:text-[#0A1B3F]" />
                            </Link>
                            <div className="h-6 w-px bg-gray-300 mx-2"></div>
                            <div>
                                <h1 className="text-xl font-bold text-[#0A1B3F]">Ethics Clearance</h1>
                                <div className="flex items-center text-xs text-gray-500 font-medium tracking-wide mt-0.5">
                                    <Link to="/dashboard" className="hover:text-[#0A1B3F] transition-colors">Dashboard</Link>
                                    <ChevronRight className="w-3 h-3 mx-1" />
                                    <span className="text-[#0A1B3F]">Submissions</span>
                                </div>
                            </div>
                        </div>
                        <div className="hidden md:flex items-center space-x-2 bg-blue-50 px-4 py-2 rounded-lg border border-blue-100">
                            {isFormLocked ? <Lock className="w-4 h-4 text-blue-600" /> : <ShieldCheck className="w-4 h-4 text-blue-600" />}
                            <span className="text-xs font-bold text-blue-800 uppercase tracking-wider">
                                {isFormLocked ? "Vault Locked" : "AES-256 Secured"}
                            </span>
                        </div>
                    </div>

                    <main className="max-w-7xl mx-auto mt-8 px-6 grid grid-cols-1 lg:grid-cols-3 gap-8">
                        <div className="lg:col-span-2 space-y-8">
                            
                            <form onSubmit={handleSubmit} className="bg-white rounded-2xl shadow-[0_8px_30px_rgb(0,0,0,0.04)] border border-gray-100 overflow-hidden relative">
                                {isFormLocked && (
                                    <div className="absolute inset-0 bg-gray-50/50 backdrop-blur-[1px] z-20 flex items-center justify-center cursor-not-allowed"></div>
                                )}

                                <div className="p-8 md:p-10 border-b border-gray-100">
                                    <h2 className="text-lg font-extrabold text-[#0A1B3F] mb-6 flex items-center">
                                        <FileText className="w-5 h-5 mr-3 text-[#F4C132]" />
                                        Ethics Parameters
                                    </h2>
                                    
                                    <div className="grid grid-cols-1 md:grid-cols-2 gap-6 relative z-10">
                                        <div className="col-span-1 md:col-span-2 space-y-2">
                                            <label className="text-xs font-bold tracking-wider text-gray-500 uppercase">Proposed Research Title</label>
                                            <input 
                                                type="text" required disabled={isFormLocked}
                                                // FIX: Added fallback empty string to prevent uncontrolled input warning
                                                value={formData.researchTitle || ''} 
                                                onChange={(e) => setFormData({...formData, researchTitle: e.target.value})}
                                                className="w-full px-4 py-3 bg-gray-50 border border-gray-200 text-[#0A1B3F] rounded-lg font-medium focus:bg-white focus:border-[#0A1B3F] outline-none transition-all disabled:opacity-60 disabled:cursor-not-allowed"
                                            />
                                        </div>

                                        <div className="space-y-2">
                                            <label className="text-xs font-bold tracking-wider text-gray-500 uppercase">Assigned Supervisor</label>
                                            <select 
                                                required disabled={isFormLocked}
                                                // FIX: Added fallback empty string
                                                value={formData.supervisor || ''}
                                                onChange={(e) => setFormData({...formData, supervisor: e.target.value})}
                                                className="w-full px-4 py-3 bg-gray-50 border border-gray-200 text-[#0A1B3F] rounded-lg font-medium focus:bg-white focus:border-[#0A1B3F] outline-none transition-all appearance-none disabled:opacity-60 disabled:cursor-not-allowed"
                                            >
                                                <option value="" disabled>Select Admin-Assigned Supervisor...</option>
                                                {/* Make sure these values match your database EmployeeIds! Using names for now */}
                                                <option value="1">Dr. Ngoqo</option>
                                                <option value="2">Prof. Smith</option>
                                                <option value="3">Dr. M. Van Der Merwe</option>
                                            </select>
                                        </div>

                                        <div className="space-y-2">
                                            <label className="text-xs font-bold tracking-wider text-gray-500 uppercase">Risk Classification</label>
                                            <select 
                                                // FIX: Added fallback
                                                value={formData.riskLevel || 'Low'} disabled={isFormLocked}
                                                onChange={(e) => setFormData({...formData, riskLevel: e.target.value})}
                                                className="w-full px-4 py-3 bg-gray-50 border border-gray-200 text-[#0A1B3F] rounded-lg font-medium focus:bg-white focus:border-[#0A1B3F] outline-none transition-all appearance-none disabled:opacity-60 disabled:cursor-not-allowed"
                                            >
                                                <option value="Low">Low Risk (Standard Desk Research)</option>
                                                <option value="Medium">Medium Risk (Surveys / Interviews)</option>
                                                <option value="High">High Risk (Vulnerable Groups / Clinical)</option>
                                            </select>
                                        </div>
                                    </div>
                                </div>

                                <div className="p-8 md:p-10 bg-gray-50/50">
                                    <div className="flex items-center justify-between mb-6 relative z-10">
                                        <h2 className="text-lg font-extrabold text-[#0A1B3F] flex items-center">
                                            <UploadCloud className="w-5 h-5 mr-3 text-[#F4C132]" />
                                            Application Document
                                        </h2>
                                        <span className="text-xs font-bold bg-gray-200 text-gray-600 px-3 py-1 rounded-full">PDF Only</span>
                                    </div>

                                    <div className="relative z-10">
                                        {!file ? (
                                            <div 
                                                onDragOver={handleDragOver}
                                                onDragLeave={handleDragLeave}
                                                onDrop={handleDrop}
                                                onClick={() => !isFormLocked && fileInputRef.current.click()}
                                                className={`w-full border-2 border-dashed rounded-xl p-12 flex flex-col items-center justify-center transition-all ${
                                                    isFormLocked ? 'border-gray-200 bg-gray-100 opacity-60 cursor-not-allowed' : 
                                                    isDragging ? 'border-[#0A1B3F] bg-blue-50/50 cursor-pointer' : 'border-gray-300 bg-white hover:border-[#0A1B3F] hover:bg-gray-50 cursor-pointer'
                                                }`}
                                            >
                                                <input type="file" ref={fileInputRef} onChange={handleFileSelect} accept=".pdf" className="hidden" disabled={isFormLocked} />
                                                <div className="bg-blue-50 p-4 rounded-full mb-4">
                                                    {isFormLocked ? <Lock className="w-8 h-8 text-gray-400" /> : <UploadCloud className="w-8 h-8 text-blue-600" />}
                                                </div>
                                                <p className="text-base font-bold text-[#0A1B3F] mb-1">
                                                    {isFormLocked ? 'Vault Locked' : 'Click to browse or drag document here'}
                                                </p>
                                                <p className="text-sm text-gray-500">
                                                    {isFormLocked ? 'Unlock attempts below to upload a new file.' : 'Document will be scanned by AI upon selection.'}
                                                </p>
                                            </div>
                                        ) : (
                                            <div className="bg-white border border-green-200 rounded-xl p-6 flex items-center justify-between shadow-sm">
                                                <div className="flex items-center space-x-4">
                                                    <div className="bg-green-100 p-3 rounded-full">
                                                        <CheckCircle className="w-6 h-6 text-green-600" />
                                                    </div>
                                                    <div>
                                                        <p className="text-sm font-bold text-[#0A1B3F]">{file.name}</p>
                                                        <p className="text-xs text-gray-500 font-medium">{(file.size / (1024 * 1024)).toFixed(2)} MB • Ready for submission</p>
                                                    </div>
                                                </div>
                                                {!isFormLocked && (
                                                    <button type="button" onClick={removeFile} className="p-2 hover:bg-red-50 rounded-lg transition-colors">
                                                        <Trash2 className="w-5 h-5 text-gray-400 hover:text-red-500" />
                                                    </button>
                                                )}
                                            </div>
                                        )}
                                    </div>
                                </div>

                                <div className="p-8 border-t border-gray-100 bg-white flex justify-end relative z-10">
                                    <button 
                                        type="submit"
                                        disabled={isSubmitting || !file || isAnalyzing || isFormLocked}
                                        className={`relative overflow-hidden px-10 py-4 rounded-lg font-bold text-white flex items-center transition-all shadow-lg ${
                                            isSubmitting || !file || isAnalyzing || isFormLocked ? 'bg-gray-400 cursor-not-allowed' : 'bg-[#0A1B3F] hover:bg-[#152542] hover:-translate-y-0.5 hover:shadow-xl'
                                        }`}
                                    >
                                        {isSubmitting ? (
                                            <>
                                                <div className="absolute top-0 left-0 h-full bg-[#152542] transition-all duration-300" style={{ width: `${uploadProgress}%` }}></div>
                                                <span className="relative z-10 flex items-center">
                                                    <Loader2 className="w-5 h-5 mr-2 animate-spin" />
                                                    Encrypting & Uploading ({uploadProgress}%)...
                                                </span>
                                            </>
                                        ) : (
                                            <>
                                                {isEditing ? "Submit Revision & Delete Old File" : "Secure Submit Application"}
                                                <ChevronRight className="w-5 h-5 ml-2" />
                                            </>
                                        )}
                                    </button>
                                </div>
                            </form>

                            {/* THE SUBMISSION SUMMARY PANEL */}
                            {existingSubmission && !isEditing && (
                                <div className="bg-white border-2 border-blue-100 rounded-2xl p-8 shadow-sm animate-fade-in-up">
                                    <div className="flex items-center justify-between mb-6">
                                        <h3 className="text-lg font-bold text-[#0A1B3F] flex items-center">
                                            <CheckCircle className="w-6 h-6 text-green-500 mr-2" />
                                            Active Submission on File
                                        </h3>
                                        <span className="bg-green-100 text-green-800 text-xs font-bold px-3 py-1 rounded-full uppercase tracking-wider">
                                            {existingSubmission.status}
                                        </span>
                                    </div>

                                    <div className="grid grid-cols-2 gap-4 mb-8">
                                        <div className="bg-gray-50 p-4 rounded-xl border border-gray-100 flex items-start">
                                            <Clock className="w-5 h-5 text-blue-500 mr-3 shrink-0 mt-0.5" />
                                            <div>
                                                <p className="text-xs text-gray-500 font-bold uppercase tracking-wider mb-1">Submitted On</p>
                                                <p className="text-sm font-medium text-[#0A1B3F]">
                                                    {new Date(existingSubmission.submissionDate).toLocaleDateString('en-ZA', { 
                                                        year: 'numeric', month: 'short', day: 'numeric', hour: '2-digit', minute: '2-digit' 
                                                    })}
                                                </p>
                                            </div>
                                        </div>
                                        <div className="bg-gray-50 p-4 rounded-xl border border-gray-100 flex items-start">
                                            <Edit3 className="w-5 h-5 text-amber-500 mr-3 shrink-0 mt-0.5" />
                                            <div>
                                                <p className="text-xs text-gray-500 font-bold uppercase tracking-wider mb-1">Attempts Used</p>
                                                <p className="text-sm font-bold text-[#0A1B3F]">
                                                    {existingSubmission.attemptsUsed} / {existingSubmission.maxAttempts}
                                                </p>
                                            </div>
                                        </div>
                                    </div>

                                    {isPermanentlyLocked ? (
                                        <div className="bg-red-50 border border-red-200 rounded-xl p-5 flex items-center text-red-800">
                                            <Lock className="w-6 h-6 mr-3 shrink-0" />
                                            <p className="text-sm font-medium">
                                                <strong>Vault Permanently Locked.</strong> You have exhausted your maximum ({existingSubmission.maxAttempts}) submission attempts. Please contact your assigned supervisor for an override.
                                            </p>
                                        </div>
                                    ) : (
                                        <div className="flex items-center justify-between bg-blue-50/50 p-5 rounded-xl border border-blue-100">
                                            <p className="text-sm text-gray-600 font-medium">Need to replace your document?</p>
                                            <button 
                                                onClick={handleUnlockClick}
                                                className="bg-white border-2 border-[#0A1B3F] text-[#0A1B3F] hover:bg-[#0A1B3F] hover:text-white px-6 py-2.5 rounded-lg font-bold transition-all flex items-center shadow-sm"
                                            >
                                                <Unlock className="w-4 h-4 mr-2" />
                                                Unlock Form
                                            </button>
                                        </div>
                                    )}
                                </div>
                            )}
                        </div>

                        {/* RIGHT COLUMN */}
                        <div className="space-y-6">
                            
                            <div className="bg-white rounded-2xl p-6 shadow-sm border border-gray-100">
                                <h3 className="text-sm font-extrabold text-[#0A1B3F] mb-6 flex items-center uppercase tracking-wider">
                                    <Milestone className="w-4 h-4 mr-2 text-[#F4C132]" />
                                    Academic Milestones
                                </h3>
                                <div className="space-y-6 relative before:absolute before:inset-0 before:ml-[11px] before:-translate-x-px md:before:mx-auto md:before:translate-x-0 before:h-full before:w-0.5 before:bg-gradient-to-b before:from-transparent before:via-gray-200 before:to-transparent">
                                    
                                    <div className="relative flex items-center justify-between md:justify-normal md:odd:flex-row-reverse group is-active">
                                        <div className="flex items-center justify-center w-6 h-6 rounded-full border-2 border-white bg-green-500 text-white shadow shrink-0 z-10">
                                            <CheckCircle className="w-3 h-3" />
                                        </div>
                                        <div className="w-[calc(100%-3rem)] md:w-[calc(50%-2rem)] p-3 rounded-lg bg-green-50 border border-green-100 ml-4">
                                            <h4 className="font-bold text-sm text-green-900">Registered</h4>
                                        </div>
                                    </div>

                                    <div className="relative flex items-center justify-between md:justify-normal md:odd:flex-row-reverse group is-active">
                                        <div className="flex items-center justify-center w-6 h-6 rounded-full border-2 border-white bg-green-500 text-white shadow shrink-0 z-10">
                                            <CheckCircle className="w-3 h-3" />
                                        </div>
                                        <div className="w-[calc(100%-3rem)] md:w-[calc(50%-2rem)] p-3 rounded-lg bg-green-50 border border-green-100 ml-4">
                                            <h4 className="font-bold text-sm text-green-900">Proposal Approved</h4>
                                        </div>
                                    </div>

                                    <div className="relative flex items-center justify-between md:justify-normal md:odd:flex-row-reverse group">
                                        <div className="flex items-center justify-center w-6 h-6 rounded-full border-4 border-white bg-[#F4C132] shrink-0 z-10 shadow"></div>
                                        <div className="w-[calc(100%-3rem)] md:w-[calc(50%-2rem)] p-3 rounded-lg bg-white border-2 border-[#F4C132] ml-4 shadow-sm">
                                            <h4 className="font-bold text-sm text-[#0A1B3F]">Ethics Clearance</h4>
                                        </div>
                                    </div>

                                    <div className="relative flex items-center justify-between md:justify-normal md:odd:flex-row-reverse group">
                                        <div className="flex items-center justify-center w-6 h-6 rounded-full border-2 border-white bg-gray-200 shrink-0 z-10"></div>
                                        <div className="w-[calc(100%-3rem)] md:w-[calc(50%-2rem)] p-3 rounded-lg bg-gray-50 border border-gray-100 ml-4 opacity-50">
                                            <h4 className="font-bold text-sm text-gray-500">Final Exam</h4>
                                        </div>
                                    </div>
                                </div>
                            </div>

                            <div className="bg-[#0A1B3F] rounded-2xl p-6 shadow-lg text-white relative overflow-hidden">
                                <div className="absolute top-0 right-0 w-32 h-32 bg-blue-500 rounded-full mix-blend-multiply filter blur-2xl opacity-20 animate-pulse"></div>
                                
                                <h3 className="text-sm font-extrabold text-[#F4C132] mb-4 flex items-center uppercase tracking-wider relative z-10">
                                    <Bot className="w-5 h-5 mr-2" />
                                    AI Pre-Submission Check
                                </h3>

                                {!file && !isAnalyzing && (
                                    <div className="text-center py-6 relative z-10">
                                        <TrendingUp className="w-8 h-8 text-blue-400 mx-auto mb-3 opacity-50" />
                                        <p className="text-xs text-blue-200 leading-relaxed">
                                            Upload your document. The AI will automatically scan it and provide a strategic analysis before you submit.
                                        </p>
                                    </div>
                                )}

                                {isAnalyzing && (
                                    <div className="text-center py-8 relative z-10 flex flex-col items-center">
                                        <Loader2 className="w-8 h-8 text-[#F4C132] animate-spin mb-3" />
                                        <p className="text-xs font-bold text-blue-200 animate-pulse uppercase tracking-widest">Analyzing Document...</p>
                                    </div>
                                )}

                                {aiFeedback && !isAnalyzing && (
                                    <div className="space-y-5 relative z-10 animate-fade-in-up">
                                        <div>
                                            <div className="flex justify-between items-end mb-1">
                                                <span className="text-xs text-blue-200 uppercase tracking-wider font-bold">Topic Saturation</span>
                                                <span className="text-sm font-bold text-white">{aiFeedback.saturation}%</span>
                                            </div>
                                            <div className="w-full bg-blue-900/50 rounded-full h-2 mt-2 border border-blue-800">
                                                <div className="bg-[#F4C132] h-full rounded-full transition-all duration-1000" style={{ width: `${aiFeedback.saturation}%` }}></div>
                                            </div>
                                        </div>
                                        
                                        <div className="bg-white/10 p-4 rounded-xl border border-white/10">
                                            <p className="text-[10px] font-bold text-blue-300 uppercase tracking-widest mb-1">Strategic AI Suggestion</p>
                                            <p className="text-sm text-gray-100 leading-relaxed">
                                                {aiFeedback.suggestion}
                                            </p>
                                        </div>
                                    </div>
                                )}
                            </div>
                        </div>
                    </main>
                </div>
            </div>
        </div>
    );
};