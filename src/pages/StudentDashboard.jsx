import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom'; 
import { useMsal } from "@azure/msal-react";
import { fetchWithToken } from "../services/apiClient"; 
import { CheckSquare, UploadCloud, Sparkles, TrendingUp, Loader2, ArrowRight, Search, X, AlertTriangle, RefreshCcw} from 'lucide-react';
import { StudentLayout } from '../components/Layout/StudentLayout'; 
import { useIdleTimeout } from '../hooks/useIdleTimeout';
import { toast } from 'react-toastify';



export const StudentDashboard = () => {

    useIdleTimeout(30);
    const { instance } = useMsal();
    const navigate = useNavigate(); 
    
    const [isLoading, setIsLoading] = useState(true);
    const [error, setError] = useState(null);
    const [dashboardData, setDashboardData] = useState(null);

    // State for Custom Topic AI Search
    const [searchTopic, setSearchTopic] = useState('');
    const [isSearchingAi, setIsSearchingAi] = useState(false);
    const [customAiData, setCustomAiData] = useState(null);

    useEffect(() => {
        const fetchDashboardData = async () => {
            try {
                const response = await fetchWithToken(instance, '/api/v1/students/me/dashboard');
                if (!response.ok) throw new Error("Failed to fetch dashboard data.");
                
                const data = await response.json();
                setDashboardData(data);
            } catch (err) {
                console.error("Dashboard Sync Error:", err);
                setError("Could not connect to the university central database.");
            } finally {
                setIsLoading(false);
            }
        };
        fetchDashboardData();
    }, [instance]);

    //  Search Handler
    const handleTopicSearch = async (e) => {
        e.preventDefault();
        if (!searchTopic.trim()) return;
        
        setIsSearchingAi(true);
        try {
            // Hit the new endpoint we just created
            const response = await fetchWithToken(instance, `/api/v1/students/me/ai-insights?topic=${encodeURIComponent(searchTopic)}`);
            if (!response.ok) throw new Error("AI Sync failed");
            
            const data = await response.json();
            setCustomAiData(data);
            toast.success(`AI Insights generated for: ${searchTopic}`, { icon: '🤖' });
        } catch (error) {
            toast.error("Failed to fetch custom AI insights.");
        } finally {
            setIsSearchingAi(false);
        }
    };

    //  Reset Handler (Back to Course Mode)
    const clearCustomSearch = () => {
        setSearchTopic('');
        setCustomAiData(null);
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

    // Determine which data to display (Custom Search vs Default Course Data)
    const displayTrends = customAiData ? customAiData.trendAnalysis : dashboardData.trendAnalysis;
    const displaySuggestions = customAiData ? customAiData.suggestions : dashboardData.aiSuggestions;

    return (
        <StudentLayout>
            <div className="space-y-6 animate-fade-in">
                
                {/* Page Title & Phase Banner */}
                <div className="bg-white p-6 rounded-2xl shadow-sm border border-gray-100 flex flex-col md:flex-row justify-between items-start md:items-center gap-4">
                    <div>
                        <h1 className="text-2xl md:text-3xl font-extrabold text-[#00000a] tracking-tight mb-2">
                            Academic Lifecycle Progress
                        </h1>
                        <div className="flex flex-wrap items-center gap-3">
                            <span className="bg-[#F4C132]/20 text-[#8A6D1C] px-3 py-1 rounded-full text-xs font-bold uppercase tracking-wider">
                                {dashboardData.currentPhase}
                            </span>
                            <span className="text-sm text-gray-500 font-medium">{dashboardData.registeredProgram}</span>
                        </div>
                    </div>
                    
                    <button 
                        onClick={() => navigate(dashboardData.actionRoute || '/submit-ethics')}
                        className="w-full md:w-auto bg-[#00000a] hover:bg-[#152542] text-white px-6 py-3 rounded-lg font-bold transition-all flex items-center justify-center space-x-2 shadow-lg"
                    >
                        {dashboardData.currentPhase === 'Proposal Submission' ? <UploadCloud className="w-5 h-5" /> : <ArrowRight className="w-5 h-5" />}
                        <span>{dashboardData.actionText || 'Submit Document'}</span>
                    </button>
                </div>

                {/* Lifecycle Milestones */}
                <div className="bg-white p-6 md:p-8 rounded-2xl shadow-sm border border-gray-100">
                    <h3 className="text-sm font-bold text-[#00000a] uppercase tracking-wider mb-6 flex items-center">
                        <CheckSquare className="w-4 h-4 mr-2" /> Lifecycle Milestones
                    </h3>
                    
                    <div className="flex flex-col md:flex-row justify-between relative">
                        <div className="hidden md:block absolute top-5 left-8 right-8 h-1 bg-gray-100 -z-10"></div>
                        
                        {dashboardData.milestones.map((milestone, index) => (
                            <div key={index} className="flex md:flex-col items-center gap-4 md:gap-2 mb-6 md:mb-0 bg-white md:bg-transparent pr-4 md:pr-0">
                                <div className={`w-10 h-10 rounded-full flex items-center justify-center font-bold text-sm border-4 
                                    ${milestone.status === 'Completed' ? 'bg-[#00000a] text-white border-white ring-4 ring-[#0A1B3F]/20' : 
                                      milestone.status === 'In Progress' ? 'bg-[#F4C132] text-[#00000a] border-white ring-4 ring-[#F4C132]/30' : 
                                      'bg-gray-100 text-gray-400 border-white'}`}
                                >
                                    {milestone.status === 'Completed' ? <CheckSquare className="w-5 h-5" /> : index + 1}
                                </div>
                                <div className="text-left md:text-center mt-2">
                                    <p className={`text-sm font-bold ${milestone.status !== 'Pending' ? 'text-[#00000a]' : 'text-gray-400'}`}>{milestone.step}</p>
                                    <p className="text-xs text-gray-500 mt-0.5">{milestone.subtext}</p>
                                </div>
                            </div>
                        ))}
                    </div>
                </div>

                {/* Bottom Grid: Trends & AI */}
                <div className="grid grid-cols-1 lg:grid-cols-3 gap-6 relative">
                    
                    {/* If AI is searching, show overlay loading state */}
                    {isSearchingAi && (
                        <div className="absolute inset-0 bg-white/50 backdrop-blur-[2px] z-20 flex flex-col items-center justify-center rounded-2xl">
                            <Loader2 className="w-10 h-10 animate-spin text-[#0A1B3F] mb-4" />
                            <p className="font-bold text-[#0A1B3F]">Generating Custom Academic Insights...</p>
                        </div>
                    )}

                    {/* Trend Analysis */}
                    <div className="bg-white p-6 rounded-2xl shadow-sm border border-gray-100 lg:col-span-1 flex flex-col relative z-10">
                        <div className="flex items-center justify-between mb-6">
                            <h3 className="text-sm font-bold text-[#00000a] uppercase tracking-wider flex items-center">
                                <TrendingUp className="w-4 h-4 mr-2" /> Trend Analysis
                            </h3>
                            {customAiData && <span className="bg-blue-100 text-blue-800 text-[10px] font-bold px-2 py-0.5 rounded uppercase">Custom Topic</span>}
                        </div>
                        
                        <div className="flex flex-col items-center justify-center mb-6">
                            <div className="w-40 h-40 rounded-full border-[12px] border-[#F4C132] border-r-gray-100 flex items-center justify-center relative transition-all">
                                <div className="text-center">
                                    <span className="text-3xl font-black text-[#00000a]">{displayTrends.saturation}%</span>
                                    <p className="text-[10px] text-gray-500 font-bold uppercase tracking-wider">Saturation</p>
                                </div>
                            </div>
                        </div>

                        <div className="w-full text-left space-y-4 pt-4 border-t border-gray-100 mt-auto">
                            <div>
                                <p className="text-[10px] text-gray-500 font-bold uppercase tracking-wider mb-1">Field / Focus</p>
                                <p className="text-sm font-bold text-[#00000a]">{displayTrends.field}</p>
                            </div>

                            <div>
                                <p className="text-[10px] text-gray-500 font-bold uppercase tracking-wider mb-1">Current Competitiveness</p>
                                <p className={`text-sm font-black uppercase tracking-wide ${displayTrends.competitiveness === 'High Priority' ? 'text-red-600' : 'text-green-600'}`}>
                                    {displayTrends.competitiveness}
                                </p>
                            </div>

                            <div className="bg-red-50/80 border-l-4 border-red-500 p-3 rounded-r-lg">
                                <p className="text-xs text-red-900 leading-relaxed font-medium">
                                    {displayTrends.justification}
                                </p>
                            </div>
                        </div>
                    </div>

                    {/* Strategic AI Suggestions */}
                    <div className="bg-[#00000a] p-8 rounded-2xl shadow-md lg:col-span-2 relative overflow-hidden flex flex-col z-10">
                        <div className="absolute top-0 right-0 p-8 opacity-10 pointer-events-none">
                            <Sparkles className="w-48 h-48 text-white" />
                        </div>
                        
                        <div className="relative z-10 flex-1 flex flex-col">
                            <h3 className="text-sm font-bold text-white uppercase tracking-wider mb-4 flex items-center">
                                <Sparkles className="w-4 h-4 mr-2 text-[#F4C132]" /> Strategic AI Suggestions
                            </h3>

                            {/*  THE NEW SEARCH BAR */}
                            <form onSubmit={handleTopicSearch} className="mb-6 flex gap-2">
                                <div className="relative flex-1">
                                    <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
                                        <Search className="h-4 w-4 text-gray-400" />
                                    </div>
                                    <input 
                                        type="text" 
                                        value={searchTopic}
                                        onChange={(e) => setSearchTopic(e.target.value)}
                                        placeholder="Have a specific topic? e.g. AI in Healthcare..."
                                        className="w-full bg-white/10 border border-white/20 text-white rounded-lg pl-10 pr-4 py-2.5 text-sm focus:outline-none focus:border-[#F4C132] transition-colors placeholder:text-gray-500"
                                    />
                                </div>
                                <button type="submit" disabled={isSearchingAi || !searchTopic} className="bg-[#F4C132] hover:bg-[#d8a829] text-[#0A1B3F] px-4 py-2.5 rounded-lg font-bold text-sm transition-colors disabled:opacity-50">
                                    Search
                                </button>
                            </form>

                            {customAiData ? (
                                <div className="flex items-center justify-between mb-4 bg-blue-900/30 p-3 rounded-lg border border-blue-500/30">
                                    <p className="text-blue-200 text-xs font-medium">
                                        Showing custom insights for: <strong className="text-white">"{searchTopic}"</strong>
                                    </p>
                                    <button onClick={clearCustomSearch} className="text-xs text-[#F4C132] hover:text-white flex items-center font-bold">
                                        <X className="w-3 h-3 mr-1"/> Revert to Course Defaults
                                    </button>
                                </div>
                            ) : (
                                <p className="text-gray-300 text-sm mb-4 leading-relaxed">
                                    Based on your current course: <strong className="text-white">{dashboardData.registeredProgram}</strong>
                                </p>
                            )}

                            <div className="space-y-3 mt-auto">
                                {displaySuggestions.map((suggestion, index) => (
                                    <div key={suggestion.id || index} className="bg-white/5 hover:bg-white/10 transition-colors border border-white/10 rounded-xl p-5 cursor-pointer backdrop-blur-sm">
                                        <div className="flex items-start gap-4">
                                            <div className="bg-white/10 text-white rounded w-8 h-8 flex items-center justify-center font-bold text-sm shrink-0">
                                                {index + 1}
                                            </div>
                                            <div>
                                                <h4 className="text-[#F4C132] font-bold mb-1">{suggestion.title}</h4>
                                                <p className="text-gray-300 text-sm leading-snug">{suggestion.description}</p>
                                            </div>
                                        </div>
                                    </div>
                                ))}
                            </div>
                        </div>
                    </div>
                </div>

            </div>
        </StudentLayout>
    );
};