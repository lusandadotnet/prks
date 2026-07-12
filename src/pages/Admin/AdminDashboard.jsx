import { useState } from 'react';
import { 
    Users, FileText, Activity, Download, 
    TrendingUp, ShieldAlert, Sparkles, ChevronRight, 
    Briefcase, AlertTriangle, CheckCircle
} from 'lucide-react';
import { useNavigate } from 'react-router-dom';
import { 
    BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, Legend
} from 'recharts';
import { AdminSidebar } from '../../components/Layout/EmployeeSidebar/AdminSidebar'; 
import { AdminTopNav } from '../../components/Layout/EmployeeTopnav/AdminTopNav';

export const AdminDashboard = () => {
    const [isSidebarOpen, setIsSidebarOpen] = useState(false);
    const navigate = useNavigate();

    // --- MOCK DATA ---
    const topMetrics = {
        totalStudents: 428,
        growth: "+12%",
        unassignedStudents: 4,
        urgentEvaluations: 2,
        staffAtCapacity: 3
    };

    // Data for Recharts
    const chartData = [
        { department: "Comp Sci", masters: 80, doctoral: 50 },
        { department: "Info Tech", masters: 95, doctoral: 40 },
        { department: "Info Systems", masters: 65, doctoral: 30 }
    ];

    const aiInsights = [
        { topic: "Cybersecurity in Fintech", status: "HIGH", description: "38 new submissions in last 30 days. Potentially exhausting available IT faculty." },
        { topic: "Sustainable AI", status: "MEDIUM", description: "Growing interest in resource-efficient model training within Computer Science." },
        { topic: "Edge Computing in RSA", status: "STEADY", description: "Consistent focus from Informatics. Supervisory capacity is stable." }
    ];

    return (
        <div className="flex h-screen bg-[#F8FAFC] font-sans overflow-hidden">
            {/* Sidebar */}
            <AdminSidebar isOpen={isSidebarOpen} onClose={() => setIsSidebarOpen(false)} />

            <div className="flex-1 flex flex-col h-screen overflow-hidden relative">
                {/* Top Navigation */}
                <AdminTopNav onMenuClick={() => setIsSidebarOpen(true)} />

                {/* Main Scrollable Area */}
                <div className="flex-1 overflow-y-auto pb-12">
                    <main className="max-w-[1400px] mx-auto mt-8 px-6 space-y-8 animate-in fade-in duration-500">
                        
                        {/* Header Section */}
                        <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4">
                            <div>
                                <h1 className="text-3xl font-black text-[#00000a] tracking-tight">System Overview</h1>
                                <p className="text-sm text-gray-500 font-medium mt-1">Key metrics and research insights for the School of IT.</p>
                            </div>
                            <div className="flex space-x-3">
                                <button className="bg-white border border-gray-200 text-[#00000a] px-4 py-2.5 rounded-xl font-bold text-sm flex items-center shadow-sm hover:bg-gray-50 transition-colors">
                                    <Download className="w-4 h-4 mr-2" /> Export Report
                                </button>
                                <button className="bg-[#F4C132] hover:bg-[#d8a829] text-[#00000a] px-6 py-2.5 rounded-xl font-bold text-sm transition-all flex items-center shadow-md">
                                    Automate Report
                                </button>
                            </div>
                        </div>

                        {/* --- ROW 1: INTERACTIVE KPI CARDS --- */}
                        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
                            
                            {/* KPI 1: Total Students */}
                            <div 
                                onClick={() => navigate('/admin/students')}
                                className="bg-white p-6 rounded-3xl border border-gray-100 shadow-[0_8px_30px_rgb(0,0,0,0.04)] relative overflow-hidden group hover:border-[#F4C132] transition-colors cursor-pointer"
                            >
                                <div className="absolute -right-4 -top-4 w-24 h-24 bg-blue-50 rounded-full opacity-50 group-hover:scale-150 transition-transform duration-500"></div>
                                <div className="flex justify-between items-start relative z-10">
                                    <div>
                                        <p className="text-[11px] font-bold text-gray-400 uppercase tracking-widest mb-1">Total Postgrads</p>
                                        <h3 className="text-4xl font-black text-[#00000a]">{topMetrics.totalStudents}</h3>
                                    </div>
                                    <div className="p-3 bg-blue-100 text-blue-700 rounded-2xl">
                                        <Users className="w-6 h-6" />
                                    </div>
                                </div>
                                <div className="mt-4 flex items-center text-xs font-bold text-green-600">
                                    <TrendingUp className="w-4 h-4 mr-1" /> {topMetrics.growth} vs last semester
                                </div>
                            </div>

                            {/* KPI 2: Unassigned Students */}
                            <div 
                                onClick={() => navigate('/admin/assign')}
                                className="bg-white p-6 rounded-3xl border border-gray-100 shadow-[0_8px_30px_rgb(0,0,0,0.04)] relative overflow-hidden group hover:border-[#F4C132] transition-colors cursor-pointer"
                            >
                                <div className="absolute -right-4 -top-4 w-24 h-24 bg-red-50 rounded-full opacity-50 group-hover:scale-150 transition-transform duration-500"></div>
                                <div className="flex justify-between items-start relative z-10">
                                    <div>
                                        <p className="text-[11px] font-bold text-gray-400 uppercase tracking-widest mb-1">Unassigned</p>
                                        <h3 className="text-4xl font-black text-[#00000a]">{topMetrics.unassignedStudents}</h3>
                                    </div>
                                    <div className="p-3 bg-red-100 text-red-700 rounded-2xl">
                                        <AlertTriangle className="w-6 h-6" />
                                    </div>
                                </div>
                                <div className="mt-4 flex items-center text-xs font-bold text-red-600">
                                    <ShieldAlert className="w-4 h-4 mr-1" /> Requires supervisor allocation
                                </div>
                            </div>

                            {/* KPI 3: Staff Capacity */}
                            <div 
                                onClick={() => navigate('/admin/supervisors')}
                                className="bg-white p-6 rounded-3xl border border-gray-100 shadow-[0_8px_30px_rgb(0,0,0,0.04)] relative overflow-hidden group hover:border-[#F4C132] transition-colors cursor-pointer"
                            >
                                <div className="absolute -right-4 -top-4 w-24 h-24 bg-yellow-50 rounded-full opacity-50 group-hover:scale-150 transition-transform duration-500"></div>
                                <div className="flex justify-between items-start relative z-10">
                                    <div>
                                        <p className="text-[11px] font-bold text-gray-400 uppercase tracking-widest mb-1">Staff at Capacity</p>
                                        <h3 className="text-4xl font-black text-[#00000a]">{topMetrics.staffAtCapacity}</h3>
                                    </div>
                                    <div className="p-3 bg-yellow-100 text-yellow-700 rounded-2xl">
                                        <Briefcase className="w-6 h-6" />
                                    </div>
                                </div>
                                <div className="mt-4 flex items-center text-xs font-bold text-yellow-700">
                                    <Activity className="w-4 h-4 mr-1" /> Check workload distribution
                                </div>
                            </div>

                            {/* KPI 4: Pending Evaluations */}
                            <div 
                                onClick={() => navigate('/admin/evaluators')}
                                className="bg-white p-6 rounded-3xl border border-gray-100 shadow-[0_8px_30px_rgb(0,0,0,0.04)] relative overflow-hidden group hover:border-[#F4C132] transition-colors cursor-pointer"
                            >
                                <div className="absolute -right-4 -top-4 w-24 h-24 bg-purple-50 rounded-full opacity-50 group-hover:scale-150 transition-transform duration-500"></div>
                                <div className="flex justify-between items-start relative z-10">
                                    <div>
                                        <p className="text-[11px] font-bold text-gray-400 uppercase tracking-widest mb-1">Overdue Reviews</p>
                                        <h3 className="text-4xl font-black text-[#00000a]">{topMetrics.urgentEvaluations}</h3>
                                    </div>
                                    <div className="p-3 bg-purple-100 text-purple-700 rounded-2xl">
                                        <FileText className="w-6 h-6" />
                                    </div>
                                </div>
                                <div className="mt-4 flex items-center text-xs font-bold text-purple-700">
                                    <ShieldAlert className="w-4 h-4 mr-1" /> External reviewers past SLA
                                </div>
                            </div>
                        </div>

                        {/* --- ROW 2: CHART & INSIGHTS --- */}
                        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
                            
                            {/* RECHARTS COMPONENT */}
                            <div className="bg-white p-6 rounded-3xl shadow-[0_8px_30px_rgb(0,0,0,0.04)] border border-gray-100 lg:col-span-2 flex flex-col min-h-[400px]">
                                <div className="flex justify-between items-center mb-6">
                                    <div>
                                        <h3 className="text-lg font-black text-[#00000a]">Submission Rates by IT Domain</h3>
                                        <p className="text-xs text-gray-500 mt-1">Comparing Master's and Doctoral active research.</p>
                                    </div>
                                </div>

                                <div className="flex-1">
                                    <ResponsiveContainer width="100%" height="100%">
                                        <BarChart data={chartData} margin={{ top: 20, right: 30, left: -20, bottom: 5 }}>
                                            <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#f1f5f9" />
                                            <XAxis dataKey="department" axisLine={false} tickLine={false} tick={{fill: '#64748b', fontSize: 12, fontWeight: 'bold'}} />
                                            <YAxis axisLine={false} tickLine={false} tick={{fill: '#64748b', fontSize: 12}} />
                                            <Tooltip 
                                                cursor={{fill: '#f8fafc'}}
                                                contentStyle={{borderRadius: '12px', border: '1px solid #f1f5f9', boxShadow: '0 10px 15px -3px rgb(0 0 0 / 0.1)'}}
                                            />
                                            <Legend iconType="circle" wrapperStyle={{ fontSize: '12px', fontWeight: 'bold', paddingTop: '20px' }} />
                                            <Bar dataKey="masters" name="Master's Submissions" fill="#00000a" radius={[4, 4, 0, 0]} barSize={40} />
                                            <Bar dataKey="doctoral" name="Doctoral Submissions" fill="#F4C132" radius={[4, 4, 0, 0]} barSize={40} />
                                        </BarChart>
                                    </ResponsiveContainer>
                                </div>
                            </div>

                            
                            <div className="bg-[#00000a] p-6 rounded-3xl shadow-xl flex flex-col relative overflow-hidden">
                                {/* Decorative background elements */}
                                <div className="absolute -right-20 -top-20 w-64 h-64 bg-white/5 rounded-full pointer-events-none"></div>
                                
                                <div className="flex items-center mb-6 relative z-10">
                                    <Sparkles className="w-5 h-5 text-[#F4C132] mr-2" />
                                    <h3 className="text-lg font-black text-white">AI Research Insight</h3>
                                </div>
                                <p className="text-sm text-gray-400 leading-relaxed mb-6 relative z-10">
                                    Automated analysis of current proposals indicates trending topics. Consider allocating additional supervisory resources here.
                                </p>

                                <div className="space-y-4 flex-1 relative z-10">
                                    {aiInsights.map((insight, index) => (
                                        <div key={index} className="bg-white/10 backdrop-blur-md p-4 rounded-2xl border border-white/10 hover:bg-white/20 transition-colors">
                                            <div className="flex justify-between items-start mb-2">
                                                <h4 className="font-bold text-white text-sm pr-2">{insight.topic}</h4>
                                                <span className={`text-[9px] font-black px-2 py-1 rounded tracking-widest uppercase ${
                                                    insight.status === 'HIGH' ? 'bg-red-500/20 text-red-300' :
                                                    insight.status === 'MEDIUM' ? 'bg-blue-500/20 text-blue-300' :
                                                    'bg-gray-500/20 text-gray-300'
                                                }`}>
                                                    {insight.status}
                                                </span>
                                            </div>
                                            <p className="text-xs text-gray-400 leading-relaxed">{insight.description}</p>
                                        </div>
                                    ))}
                                </div>

                                <button className="w-full mt-6 bg-[#F4C132] hover:bg-[#d8a829] text-[#00000a] font-bold py-3 rounded-xl text-sm transition-all shadow-lg flex items-center justify-center relative z-10">
                                    View Full AI Report <ChevronRight className="w-4 h-4 ml-1" />
                                </button>
                            </div>

                        </div>
                    </main>
                </div>
            </div>
        </div>
    );
};