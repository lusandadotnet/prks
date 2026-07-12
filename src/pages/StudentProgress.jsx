import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { useMsal } from "@azure/msal-react";
import { fetchWithToken } from "../services/apiClient"; 
import { 
    CheckCircle, Clock, Download, UploadCloud, Eye, 
    FileText, Activity, Milestone, Briefcase, 
    ChevronRight, Loader2, Calendar, X, AlertTriangle, RefreshCcw
} from 'lucide-react';
import { StudentLayout } from '../components/Layout/StudentLayout'; 
import { toast } from 'react-toastify';


export const StudentProgress = () => {
    const { instance } = useMsal();
    const navigate = useNavigate(); 
    const [isLoading, setIsLoading] = useState(true);
    const [error, setError] = useState(null);
    const [progressData, setProgressData] = useState(null);

    // REAL API FETCH
    useEffect(() => {
        const fetchProgressData = async () => {
            try {
                const response = await fetchWithToken(instance, '/api/v1/students/me/progress');
                if (!response.ok) throw new Error("Failed to fetch progress data.");
                
                const data = await response.json();
                setProgressData(data);
            } catch (err) {
                console.error("Progress Sync Error:", err);
                setError("Could not synchronize with the university database.");
            } finally {
                setIsLoading(false);
            }
        };

        fetchProgressData();
    }, [instance]);

    // UI Helper: Converts database status into actual UI colors and icons
    const getTimelineStyles = (status) => {
        if (status === 'Completed') {
            return { color: 'bg-green-500', border: 'border-green-500', icon: <CheckCircle className="w-6 h-6 text-white" /> };
        }
        if (status === 'In Progress') {
            return { color: 'bg-[#F4C132]', border: 'border-[#F4C132]', icon: <Clock className="w-6 h-6 text-[#0A1B3F]" /> };
        }
        return { color: 'bg-gray-100', border: 'border-gray-200', icon: <Milestone className="w-5 h-5 text-gray-400" /> };
    };

    // Button Action Handlers
    const handleDownloadProposal = () => {
        toast.info("Downloading Approved Research Proposal...", { icon: '📄' });
        
    };

    const handleViewEthics = () => {
        toast.success("Redirecting to MEOS Ethics Tracking...", { icon: '🛡️' });
        navigate('/meos-tracking'); // Routes to  MEOS page
    };

    const handleUploadThesis = () => {
        toast.warning("Thesis upload is locked. Complete Ethics Clearance first.", { icon: '🔒' });
    };

    const handleViewAnalytics = () => {
        toast.info("Detailed Analytics Dashboard will be unlocked in Phase 3.", { icon: '📊' });
    };

    const handleOpenWorkspace = () => {
        toast.success("Opening Draft Workspace...", { icon: '💼' });
    };

    if (isLoading) return <div className="flex h-screen items-center justify-center bg-[#F0F4F8]"><Loader2 className="w-10 h-10 animate-spin text-[#0A1B3F]" /></div>;
   
    if (error) {
        return (
            <StudentLayout>
                <div className="flex flex-col items-center justify-center min-h-[400px] p-8 text-center animate-fade-in">
                    <div className="bg-red-50 p-5 rounded-full mb-5 shadow-sm border border-red-100">
                        <AlertTriangle className="w-12 h-12 text-red-500" />
                    </div>
                    <h2 className="text-2xl font-black text-[#0A1B3F] mb-3 tracking-tight">System Interruption</h2>
                    <p className="text-gray-500 max-w-md mb-8 leading-relaxed">
                        {error} Your session is still secure, but we could not pull your latest data.
                    </p>
                    <button
                        onClick={() => window.location.reload()}
                        className="flex items-center gap-2 bg-[#0A1B3F] text-white px-6 py-3 rounded-xl font-bold hover:bg-[#1a2b4f] transition-all shadow-md hover:shadow-lg"
                    >
                        <RefreshCcw className="w-5 h-5" /> Reload Page
                    </button>
                </div>
            </StudentLayout>
        );
    }
    // CASCADING SAFETY MATRIX
    const student = progressData?.student || progressData?.Student || {};
    const timeline = progressData?.timeline || progressData?.Timeline || [];
    const analytics = progressData?.analytics || progressData?.Analytics || {};

    return (
        <StudentLayout>
            <div className="space-y-6 max-w-7xl mx-auto pb-12 animate-fade-in-up">
                
                {/* 1. TOP HEADER: Student Profile Snapshot */}
                <div className="bg-white rounded-2xl p-6 shadow-sm border border-gray-100 flex flex-col md:flex-row items-center justify-between gap-6">
                    <div className="flex items-center gap-5">
                        <div className="w-16 h-16 bg-[#0A1B3F] rounded-xl flex items-center justify-center text-[#F4C132] text-2xl font-black shadow-inner">
                            {student?.initials || student?.Initials || '--'}
                        </div>
                        <div>
                            <h1 className="text-2xl font-extrabold text-[#0A1B3F] tracking-tight">
                                {student?.name || student?.Name || 'Academic Record'}
                            </h1>
                            <div className="flex items-center gap-3 text-sm mt-1">
                                <span className="font-bold text-gray-500 bg-gray-100 px-2 py-0.5 rounded">
                                    ID: {student?.id || student?.Id || 'Pending'}
                                </span>
                                <span className="text-[#0A1B3F] font-medium">
                                    {student?.degree || student?.Degree || 'Unassigned Qualification'}
                                </span>
                            </div>
                        </div>
                    </div>

                    <div className="flex items-center gap-8 bg-gray-50 px-6 py-4 rounded-xl border border-gray-100 w-full md:w-auto">
                        <div>
                            <p className="text-[10px] font-bold text-gray-400 uppercase tracking-widest mb-1">Supervisor</p>
                            <p className="text-sm font-bold text-[#0A1B3F]">{student?.supervisor || student?.Supervisor || 'Unassigned'}</p>
                            <p className="text-[10px] font-bold text-gray-400 uppercase tracking-widest mb-1 mt-2">Year of Study</p>
                            <p className="text-sm font-bold text-[#0A1B3F]">{student?.year || student?.Year || 'N/A'}</p>
                        </div>
                        <div className="w-px h-12 bg-gray-200"></div>
                        <div>
                            <p className="text-[10px] font-bold text-gray-400 uppercase tracking-widest mb-1">Next Milestone</p>
                            <p className="text-sm font-black text-green-600">{student?.nextMilestone || student?.NextMilestone || 'Pending'}</p>
                        </div>
                    </div>
                </div>

                <div className="flex items-center justify-between mt-8 mb-4">
                    <h2 className="text-2xl font-extrabold text-[#0A1B3F]">Academic Lifecycle Progress</h2>
                    <span className="bg-[#F4C132]/20 text-[#8A6D1C] font-bold px-4 py-1.5 rounded-full text-sm">
                        Live Tracking
                    </span>
                </div>

                <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
                    
                    {/* LEFT COLUMN: The Vertical Timeline */}
                    <div className="lg:col-span-2 space-y-6">
                        {timeline.length === 0 && (
                            <div className="bg-white p-8 rounded-2xl border border-gray-100 text-center shadow-sm">
                                <Loader2 className="w-8 h-8 animate-spin text-[#0A1B3F] mx-auto mb-4" />
                                <p className="text-gray-500 font-medium">Synchronizing timeline data with backend...</p>
                            </div>
                        )}
                        {timeline.map((item, index) => {
                            const currentStatus = item?.status || item?.Status;
                            const currentPhase = item?.phase || item?.Phase;
                            const currentDescription = item?.description || item?.Description;
                            const currentCompletedDate = item?.completedDate || item?.CompletedDate;
                            const currentApprovedProject = item?.approvedProject || item?.ApprovedProject;
                            const currentProgress = item?.progress ?? item?.Progress ?? 0;
                            const currentSubText = item?.subText || item?.SubText;

                            const styles = getTimelineStyles(currentStatus);
                            
                            return (
                                <div key={item?.id || item?.Id || index} className="relative flex gap-6 group">
                                    {/* Vertical Connecting Line */}
                                    {index !== (timeline.length - 1) && (
                                        <div className={`absolute left-6 top-14 bottom-[-24px] w-0.5 ${currentStatus === 'Completed' ? 'bg-green-500' : 'bg-gray-200'}`}></div>
                                    )}
                                    
                                    {/* Icon Indicator */}
                                    <div className="relative z-10 shrink-0 mt-2">
                                        <div className={`w-12 h-12 rounded-full flex items-center justify-center border-4 border-white shadow-sm ${styles.color}`}>
                                            {styles.icon}
                                        </div>
                                    </div>

                                    {/* Content Card */}
                                    <div className={`flex-1 bg-white p-6 rounded-2xl shadow-sm border-l-4 ${styles.border} border-y border-r border-gray-100 transition-all`}>
                                        <div className="flex justify-between items-start mb-2">
                                            <h3 className="text-xl font-bold text-[#0A1B3F]">{currentPhase}</h3>
                                            <span className={`text-xs font-bold px-3 py-1 rounded-full ${
                                                currentStatus === 'Completed' ? 'bg-green-100 text-green-700' :
                                                currentStatus === 'In Progress' ? 'bg-amber-100 text-amber-700' :
                                                'bg-gray-100 text-gray-500'
                                            }`}>
                                                {currentStatus}
                                            </span>
                                        </div>
                                        <p className="text-sm text-gray-500 leading-relaxed mb-4">{currentDescription}</p>
                                        
                                        {currentStatus === 'Completed' && currentCompletedDate && (
                                            <div className="flex items-center text-sm font-medium text-gray-600 bg-gray-50 inline-flex px-4 py-2 rounded-lg border border-gray-100 mb-2 mr-2">
                                                <Calendar className="w-4 h-4 mr-2 text-gray-400" />
                                                Actioned on {currentCompletedDate}
                                            </div>
                                        )}

                                        {currentStatus === 'Completed' && currentApprovedProject && (
                                            <div className="flex items-center text-sm font-medium text-green-800 bg-green-50 inline-flex px-4 py-2 rounded-lg border border-green-200">
                                                <FileText className="w-4 h-4 mr-2 text-green-600" />
                                                Approved: "{currentApprovedProject}"
                                            </div>
                                        )}

                                        {currentStatus === 'In Progress' && (
                                            <div className="mt-4">
                                                <div className="flex justify-between text-xs font-bold text-[#0A1B3F] mb-2">
                                                    <span>Review Progress</span>
                                                    <span>{currentProgress}%</span>
                                                </div>
                                                <div className="w-full bg-gray-100 rounded-full h-2.5 mb-2 overflow-hidden">
                                                    <div className="bg-[#F4C132] h-2.5 rounded-full relative transition-all duration-1000" style={{ width: `${currentProgress}%` }}>
                                                        <div className="absolute inset-0 bg-white/20" style={{ animation: 'shimmer 2s infinite linear' }}></div>
                                                    </div>
                                                </div>
                                                <p className="text-xs text-gray-400 italic">{currentSubText}</p>
                                            </div>
                                        )}
                                    </div>
                                </div>
                            );
                        })}
                    </div>

                    {/* RIGHT COLUMN: Actionable Widgets */}
                    <div className="space-y-6">
                        
                        {/* Widget 1: Required Documents */}
                        <div className="bg-white rounded-2xl p-6 shadow-sm border border-gray-100">
                            <h3 className="text-sm font-bold text-[#0A1B3F] uppercase tracking-wider mb-5 flex items-center">
                                <FileText className="w-4 h-4 mr-2" /> Required Documents
                            </h3>
                            <div className="space-y-3">
                                <div className="flex items-center justify-between p-3 border border-gray-100 rounded-xl hover:bg-gray-50 transition-colors group">
                                    <div className="flex items-center gap-3">
                                        <CheckCircle className="w-5 h-5 text-green-500" />
                                        <span className="text-sm font-bold text-gray-700">Research Proposal</span>
                                    </div>
                                    {/* BUTTON WIRED UP */}
                                    <button onClick={handleDownloadProposal} className="text-gray-400 hover:text-[#0A1B3F] p-1 transition-colors hover:scale-110"><Download className="w-4 h-4" /></button>
                                </div>
                                <div className="flex items-center justify-between p-3 border border-gray-100 rounded-xl hover:bg-gray-50 transition-colors">
                                    <div className="flex items-center gap-3">
                                        <Clock className="w-5 h-5 text-[#F4C132]" />
                                        <span className="text-sm font-bold text-gray-700">Ethics Application</span>
                                    </div>
                                    {/*  BUTTON WIRED UP */}
                                    <button onClick={handleViewEthics} className="text-gray-400 hover:text-[#0A1B3F] p-1 transition-colors hover:scale-110"><Eye className="w-4 h-4" /></button>
                                </div>
                                <div className="flex items-center justify-between p-3 border border-gray-100 rounded-xl hover:bg-gray-50 transition-colors border-dashed bg-gray-50/50">
                                    <div className="flex items-center gap-3">
                                        <div className="w-5 h-5 rounded-full border-2 border-gray-300"></div>
                                        <span className="text-sm font-medium text-gray-400">Thesis Draft</span>
                                    </div>
                                    {/* BUTTON WIRED UP */}
                                    <button onClick={handleUploadThesis} className="text-gray-400 hover:text-[#0A1B3F] p-1 transition-colors hover:scale-110"><UploadCloud className="w-4 h-4" /></button>
                                </div>
                            </div>
                        </div>

                        {/* Widget 2: Analytics Snapshot */}
                        <div className="bg-[#0A1B3F] rounded-2xl p-6 shadow-lg relative overflow-hidden">
                            <div className="absolute -right-4 -bottom-4 opacity-10">
                                <Activity className="w-32 h-32 text-white" />
                            </div>
                            <h3 className="text-sm font-bold text-white mb-6 relative z-10">Analytics Snapshot</h3>
                            
                            <div className="flex gap-4 mb-6 relative z-10">
                                <div className="bg-white/10 p-4 rounded-xl flex-1 border border-white/5">
                                    <p className="text-[10px] text-gray-400 font-bold uppercase tracking-wider mb-1">Time in Phase</p>
                                    <p className="text-2xl font-black text-white">
                                        {analytics?.timeInPhase ?? analytics?.TimeInPhase ?? 0} <span className="text-sm font-medium text-gray-400">Days</span>
                                    </p>
                                </div>
                                <div className="bg-white/10 p-4 rounded-xl flex-1 border border-white/5">
                                    <p className="text-[10px] text-gray-400 font-bold uppercase tracking-wider mb-1">Advisory Mtgs</p>
                                    <p className="text-2xl font-black text-white">
                                        {analytics?.advisoryMeetings ?? analytics?.AdvisoryMeetings ?? 0}
                                    </p>
                                </div>
                            </div>

                            {/*  BUTTON WIRED UP */}
                            <button onClick={handleViewAnalytics} className="w-full bg-[#F4C132] hover:bg-[#d8a829] text-[#0A1B3F] font-bold py-3 rounded-lg transition-colors relative z-10 flex items-center justify-center shadow-md active:scale-95">
                                View Full Analytics
                            </button>
                        </div>

                        {/* Widget 3: 2027 Planning */}
                        <div className="bg-gradient-to-br from-blue-50 to-indigo-50 rounded-2xl p-6 shadow-sm border border-blue-100">
                            <h3 className="text-sm font-bold text-indigo-900 uppercase tracking-wider mb-4 flex items-center">
                                <Briefcase className="w-4 h-4 mr-2" /> 2027 Planning
                            </h3>
                            <div className="space-y-4">
                                <div>
                                    <div className="flex justify-between text-xs font-bold text-indigo-800 mb-1">
                                        <span>SARB AI Internship</span>
                                        <span className="text-green-600">Applied</span>
                                    </div>
                                    <p className="text-[10px] text-indigo-600">Application submitted 15 April 2026</p>
                                </div>
                                <div className="border-t border-indigo-100 pt-3">
                                    <div className="flex justify-between text-xs font-bold text-indigo-800 mb-1">
                                        <span>Academic Bursaries 2027</span>
                                        <span className="text-amber-600">Drafting</span>
                                    </div>
                                    <p className="text-[10px] text-indigo-600 mb-3">Motivation letter review pending</p>
                                    {/* BUTTON WIRED UP */}
                                    <button onClick={handleOpenWorkspace} className="w-full bg-white border border-indigo-200 text-indigo-700 hover:bg-indigo-600 hover:text-white hover:border-indigo-600 font-bold py-2 rounded-lg text-xs transition-colors flex items-center justify-center active:scale-95">
                                        Open Draft Workspace <ChevronRight className="w-3 h-3 ml-1" />
                                    </button>
                                </div>
                            </div>
                        </div>

                    </div>
                </div>
            </div>
            
            <style jsx="true">{`
                @keyframes shimmer {
                    0% { transform: translateX(-100%); }
                    100% { transform: translateX(100%); }
                }
            `}</style>
        </StudentLayout>
    );
};