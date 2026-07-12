import { useOutletContext, useNavigate } from 'react-router-dom';
import { 
    FileText, Users, AlertTriangle, CheckCircle, 
    TrendingUp, ShieldAlert, Sparkles, ChevronRight, 
    Clock, Activity, BookOpen, Calendar, Download
} from 'lucide-react';
import { 
    BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer
} from 'recharts';

export const StaffDashboard = () => {
    // Retrieve the activeRole state passed down from StaffLayout's Outlet
    const context = useOutletContext();
    const activeRole = context?.activeRole || 'Supervisor';
    const navigate = useNavigate();

    // --- MOCK DATA: SUPERVISOR VIEW ---
    const supervisorMetrics = {
        totalPending: 12,
        evaluatorsPending: 4,
        urgentAction: 3
    };

    const pendingProposals = [
        { id: 1, student: "Zandile Mkhize", degree: "Masters in IT", title: "AI-Driven Optimization of Distributed Power Grids", submitted: "14 OCT 2026" },
        { id: 2, student: "David Nkosi", degree: "PhD in Computer Science", title: "Blockchain for Secure Academic Record Management", submitted: "18 OCT 2026" }
    ];

    // --- MOCK DATA: EVALUATOR VIEW ---
    const evaluatorMetrics = {
        totalEvaluated: 42,
        pendingRequests: 8,
        approvalRate: "85%"
    };

    const evaluationQueue = [
        { id: 101, student: "Zandile Mkhize", degree: "PhD in Computer Science", supervisor: "Prof. Anton van Wyk", title: "Optimization Algorithms for Distributed Sensor Networks in Harsh Environments", match: "92%" },
        { id: 102, student: "Liam Petersen", degree: "MSc in Data Science", supervisor: "Dr. Sarah Jenkins", title: "Predictive Modeling of Marine Ecosystem Shifts Using Machine Learning", match: "45%" }
    ];

    const chartData = [
        { month: "Jan", evaluations: 12 }, { month: "Feb", evaluations: 19 },
        { month: "Mar", evaluations: 15 }, { month: "Apr", evaluations: 22 },
        { month: "May", evaluations: 28 }, { month: "Jun", evaluations: 34 }
    ];

    return (
        <main className="max-w-[1400px] mx-auto mt-8 px-6 space-y-8 animate-in fade-in duration-500 pb-12">
            
            {/* Header Section */}
            <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4">
                <div>
                    <h1 className="text-3xl font-black text-[#00000a] tracking-tight">
                        {activeRole === 'Supervisor' ? 'Supervisor Evaluation' : 'Evaluator Dashboard'}
                    </h1>
                    <p className="text-sm text-gray-500 font-medium mt-1">
                        {activeRole === 'Supervisor' ? 'Manage pending IT proposals and allocate evaluators.' : 'Review and evaluate pending postgraduate proposals.'}
                    </p>
                </div>
                <div className="flex space-x-3">
                    <button className="bg-white border border-gray-200 text-[#00000a] px-4 py-2.5 rounded-xl font-bold text-sm flex items-center shadow-sm hover:bg-gray-50 transition-colors">
                        <Download className="w-4 h-4 mr-2" /> {activeRole === 'Supervisor' ? 'Generate PDF Dossier' : 'Export Queue'}
                    </button>
                    {activeRole === 'Evaluator' && (
                        <button className="bg-[#F4C132] hover:bg-[#d8a829] text-[#00000a] px-6 py-2.5 rounded-xl font-bold text-sm transition-all flex items-center shadow-md">
                            Automate Report
                        </button>
                    )}
                </div>
            </div>

            {/* --- ROW 1: INTERACTIVE KPI CARDS --- */}
            <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                
                {/* KPI 1 */}
                <div className="bg-white p-6 rounded-3xl border border-gray-100 shadow-[0_8px_30px_rgb(0,0,0,0.04)] relative overflow-hidden group hover:border-[#F4C132] transition-colors cursor-pointer">
                    <div className="absolute -right-4 -top-4 w-24 h-24 bg-blue-50 rounded-full opacity-50 group-hover:scale-150 transition-transform duration-500"></div>
                    <div className="flex justify-between items-start relative z-10">
                        <div>
                            <p className="text-[11px] font-bold text-gray-400 uppercase tracking-widest mb-1">
                                {activeRole === 'Supervisor' ? 'Total Pending' : 'Total Evaluated'}
                            </p>
                            <h3 className="text-4xl font-black text-[#00000a]">
                                {activeRole === 'Supervisor' ? supervisorMetrics.totalPending : evaluatorMetrics.totalEvaluated}
                            </h3>
                        </div>
                        <div className="p-3 bg-blue-100 text-blue-700 rounded-2xl">
                            <FileText className="w-6 h-6" />
                        </div>
                    </div>
                    <div className="mt-4 flex items-center text-xs font-bold text-gray-500">
                        <Activity className="w-4 h-4 mr-1" /> Updated just now
                    </div>
                </div>

                {/* KPI 2 */}
                <div className="bg-white p-6 rounded-3xl border border-gray-100 shadow-[0_8px_30px_rgb(0,0,0,0.04)] relative overflow-hidden group hover:border-[#F4C132] transition-colors cursor-pointer">
                    <div className="absolute -right-4 -top-4 w-24 h-24 bg-yellow-50 rounded-full opacity-50 group-hover:scale-150 transition-transform duration-500"></div>
                    <div className="flex justify-between items-start relative z-10">
                        <div>
                            <p className="text-[11px] font-bold text-gray-400 uppercase tracking-widest mb-1">
                                {activeRole === 'Supervisor' ? 'Evaluators Pending' : 'Pending Requests'}
                            </p>
                            <h3 className="text-4xl font-black text-[#00000a]">
                                {activeRole === 'Supervisor' ? supervisorMetrics.evaluatorsPending : evaluatorMetrics.pendingRequests}
                            </h3>
                        </div>
                        <div className="p-3 bg-yellow-100 text-yellow-700 rounded-2xl">
                            <Users className="w-6 h-6" />
                        </div>
                    </div>
                    <div className="mt-4 flex items-center text-xs font-bold text-yellow-700">
                        <Clock className="w-4 h-4 mr-1" /> Requires immediate attention
                    </div>
                </div>

                {/* KPI 3 */}
                <div className="bg-white p-6 rounded-3xl border border-gray-100 shadow-[0_8px_30px_rgb(0,0,0,0.04)] relative overflow-hidden group hover:border-[#F4C132] transition-colors cursor-pointer">
                    <div className={`absolute -right-4 -top-4 w-24 h-24 rounded-full opacity-50 group-hover:scale-150 transition-transform duration-500 ${activeRole === 'Supervisor' ? 'bg-red-50' : 'bg-green-50'}`}></div>
                    <div className="flex justify-between items-start relative z-10">
                        <div>
                            <p className="text-[11px] font-bold text-gray-400 uppercase tracking-widest mb-1">
                                {activeRole === 'Supervisor' ? 'Urgent Action' : 'Approval Rate'}
                            </p>
                            <h3 className="text-4xl font-black text-[#00000a]">
                                {activeRole === 'Supervisor' ? supervisorMetrics.urgentAction : evaluatorMetrics.approvalRate}
                            </h3>
                        </div>
                        <div className={`p-3 rounded-2xl ${activeRole === 'Supervisor' ? 'bg-red-100 text-red-700' : 'bg-green-100 text-green-700'}`}>
                            {activeRole === 'Supervisor' ? <AlertTriangle className="w-6 h-6" /> : <CheckCircle className="w-6 h-6" />}
                        </div>
                    </div>
                    <div className={`mt-4 flex items-center text-xs font-bold ${activeRole === 'Supervisor' ? 'text-red-600' : 'text-green-600'}`}>
                        {activeRole === 'Supervisor' ? (
                            <><ShieldAlert className="w-4 h-4 mr-1" /> Approaching 14-day SLA deadline</>
                        ) : (
                            <><TrendingUp className="w-4 h-4 mr-1" /> Historical average consistency</>
                        )}
                    </div>
                </div>
            </div>

            {/* --- ROW 2: DYNAMIC MAIN CONTENT --- */}
            <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
                
                {/* LEFT COLUMN: Data Lists (Takes up 2/3 of space) */}
                <div className="lg:col-span-2 space-y-6">
                    <h3 className="text-lg font-black text-[#00000a] flex items-center">
                        <BookOpen className="w-5 h-5 text-[#F4C132] mr-2" />
                        {activeRole === 'Supervisor' ? 'Pending Proposals' : 'Evaluation Queue'}
                    </h3>

                    {activeRole === 'Supervisor' ? (
                        /* SUPERVISOR: Pending Proposals List */
                        pendingProposals.map(proposal => (
                            <div key={proposal.id} className="bg-white p-6 rounded-3xl shadow-[0_8px_30px_rgb(0,0,0,0.04)] border border-gray-100 hover:shadow-lg transition-shadow">
                                <div className="flex items-center gap-3 mb-3">
                                    <span className="bg-blue-50 text-blue-700 px-3 py-1 rounded-full text-xs font-bold">{proposal.degree}</span>
                                    <span className="text-sm font-bold text-gray-700">{proposal.student}</span>
                                </div>
                                <h4 className="text-xl font-bold text-[#00000a] mb-2">{proposal.title}</h4>
                                <p className="text-xs font-semibold text-gray-400 mb-6 flex items-center">
                                    <Clock className="w-3.5 h-3.5 mr-1" /> SUBMITTED: {proposal.submitted}
                                </p>
                                <div className="flex gap-3">
                                    <button className="px-5 py-2 border border-gray-200 text-[#00000a] font-bold text-sm rounded-xl hover:bg-gray-50 transition-colors">
                                        Review Full Text
                                    </button>
                                    <button className="px-5 py-2 bg-[#00000a] text-white font-bold text-sm rounded-xl hover:bg-gray-800 transition-colors flex items-center">
                                        <Users className="w-4 h-4 mr-2" /> Allocate Evaluators
                                    </button>
                                </div>
                            </div>
                        ))
                    ) : (
                        /* EVALUATOR: Evaluation Queue List */
                        evaluationQueue.map(evalItem => (
                            <div key={evalItem.id} className="bg-white p-6 rounded-3xl shadow-[0_8px_30px_rgb(0,0,0,0.04)] border border-gray-100 hover:shadow-lg transition-shadow">
                                <div className="flex justify-between items-start mb-3">
                                    <div className="flex items-center gap-3">
                                        <div className="w-10 h-10 bg-gray-100 rounded-full flex items-center justify-center font-bold text-[#00000a]">
                                            {evalItem.student.split(' ').map(n => n[0]).join('')}
                                        </div>
                                        <div>
                                            <h4 className="font-bold text-[#00000a]">{evalItem.student}</h4>
                                            <span className="bg-gray-100 text-gray-600 px-2 py-0.5 rounded text-[10px] font-bold">{evalItem.degree}</span>
                                        </div>
                                    </div>
                                    <button className="text-xs font-bold text-indigo-600 hover:text-indigo-800">New Request</button>
                                </div>
                                
                                <h4 className="text-lg font-bold text-[#00000a] mt-4 mb-1">{evalItem.title}</h4>
                                <p className="text-xs text-gray-500 font-medium mb-4">ASSIGNED SUPERVISOR: <span className="font-bold text-gray-700">{evalItem.supervisor}</span></p>

                                <div className="bg-indigo-50 border border-indigo-100 rounded-xl p-4 mb-6 flex items-start">
                                    <Sparkles className="w-5 h-5 text-indigo-500 mr-3 shrink-0" />
                                    <div>
                                        <h5 className="text-xs font-bold text-indigo-900 mb-1">System Insight</h5>
                                        <p className="text-xs text-indigo-700 leading-relaxed">Topic matches evaluator expertise based on historical data. ({evalItem.match} match).</p>
                                    </div>
                                </div>

                                <div className="flex gap-3">
                                    <button className="px-5 py-2 bg-[#F4C132] text-[#00000a] font-bold text-sm rounded-xl hover:bg-[#d8a829] shadow-sm transition-colors">
                                        Evaluate Student
                                    </button>
                                    <button className="px-5 py-2 border border-gray-200 text-gray-500 font-bold text-sm rounded-xl hover:bg-red-50 hover:text-red-600 hover:border-red-200 transition-colors">
                                        Decline Request
                                    </button>
                                </div>
                            </div>
                        ))
                    )}
                </div>

                {/* RIGHT COLUMN: Tools, Deadlines & Charts (Takes up 1/3 of space) */}
                <div className="space-y-6">
                    
                    {activeRole === 'Supervisor' ? (
                        <>
                            {/* Supervisor Tools */}
                            <div className="bg-[#00000a] p-6 rounded-3xl shadow-xl">
                                <h3 className="text-lg font-black text-white mb-6">Evaluation Tools</h3>
                                <div className="space-y-2">
                                    <button className="w-full text-left px-4 py-3 bg-white/10 hover:bg-white/20 text-white text-sm font-semibold rounded-xl transition-colors flex items-center">
                                        <Sparkles className="w-4 h-4 text-[#F4C132] mr-3" /> AI Topic Saturation Check
                                    </button>
                                    <button className="w-full text-left px-4 py-3 bg-white/10 hover:bg-white/20 text-white text-sm font-semibold rounded-xl transition-colors flex items-center">
                                        <FileText className="w-4 h-4 text-white mr-3" /> IT Research Rubrics
                                    </button>
                                    <button className="w-full text-left px-4 py-3 bg-white/10 hover:bg-white/20 text-white text-sm font-semibold rounded-xl transition-colors flex items-center">
                                        <Calendar className="w-4 h-4 text-white mr-3" /> Defense Schedule
                                    </button>
                                </div>
                            </div>

                            {/* Supervisor Deadlines */}
                            <div className="bg-white p-6 rounded-3xl shadow-[0_8px_30px_rgb(0,0,0,0.04)] border border-gray-100">
                                <h3 className="text-lg font-black text-[#00000a] mb-6">Upcoming Deadlines</h3>
                                <div className="space-y-6 relative before:absolute before:inset-0 before:ml-2 before:-translate-x-px md:before:mx-auto md:before:translate-x-0 before:h-full before:w-0.5 before:bg-gradient-to-b before:from-transparent before:via-gray-200 before:to-transparent">
                                    <div className="relative flex items-center justify-between md:justify-normal md:odd:flex-row-reverse group is-active">
                                        <div className="flex items-center justify-center w-4 h-4 rounded-full border-2 border-white bg-[#F4C132] shrink-0 md:order-1 md:group-odd:-translate-x-1/2 md:group-even:translate-x-1/2 shadow-sm"></div>
                                        <div className="w-[calc(100%-2rem)] md:w-[calc(50%-1.5rem)]">
                                            <div className="flex flex-col">
                                                <span className="text-[10px] font-bold text-gray-400 uppercase">18 Oct</span>
                                                <span className="text-sm font-bold text-[#00000a]">Ethics Board Review</span>
                                            </div>
                                        </div>
                                    </div>
                                    <div className="relative flex items-center justify-between md:justify-normal md:odd:flex-row-reverse group is-active">
                                        <div className="flex items-center justify-center w-4 h-4 rounded-full border-2 border-white bg-gray-300 shrink-0 md:order-1 md:group-odd:-translate-x-1/2 md:group-even:translate-x-1/2 shadow-sm"></div>
                                        <div className="w-[calc(100%-2rem)] md:w-[calc(50%-1.5rem)]">
                                            <div className="flex flex-col">
                                                <span className="text-[10px] font-bold text-gray-400 uppercase">22 Oct</span>
                                                <span className="text-sm font-bold text-[#00000a]">Proposal Feedback Due</span>
                                            </div>
                                        </div>
                                    </div>
                                </div>
                            </div>
                        </>
                    ) : (
                        <>
                            {/* Evaluator Chart */}
                            <div className="bg-white p-6 rounded-3xl shadow-[0_8px_30px_rgb(0,0,0,0.04)] border border-gray-100 flex flex-col min-h-[300px]">
                                <h3 className="text-lg font-black text-[#00000a] mb-1">Analytics at a Glance</h3>
                                <p className="text-xs text-gray-500 mb-6 leading-relaxed">Evaluations processed over the last 6 months compared to department average.</p>
                                
                                <div className="flex-1">
                                    <ResponsiveContainer width="100%" height="100%">
                                        <BarChart data={chartData} margin={{ top: 0, right: 0, left: -25, bottom: 0 }}>
                                            <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#f1f5f9" />
                                            <XAxis dataKey="month" axisLine={false} tickLine={false} tick={{fill: '#64748b', fontSize: 10, fontWeight: 'bold'}} />
                                            <YAxis axisLine={false} tickLine={false} tick={{fill: '#64748b', fontSize: 10}} />
                                            <Tooltip cursor={{fill: '#f8fafc'}} contentStyle={{borderRadius: '12px', border: 'none', boxShadow: '0 10px 15px -3px rgb(0 0 0 / 0.1)', fontSize: '12px', fontWeight: 'bold'}} />
                                            <Bar dataKey="evaluations" fill="#00000a" radius={[4, 4, 0, 0]} barSize={24} />
                                        </BarChart>
                                    </ResponsiveContainer>
                                </div>
                                
                                <button className="w-full mt-4 text-xs font-bold text-center text-gray-500 hover:text-[#00000a] transition-colors border-t border-gray-100 pt-4 flex items-center justify-center">
                                    View Full Report <ChevronRight className="w-3 h-3 ml-1" />
                                </button>
                            </div>

                            {/* Evaluator Resources */}
                            <div className="bg-[#00000a] p-6 rounded-3xl shadow-xl relative overflow-hidden">
                                <div className="absolute -right-10 -top-10 w-40 h-40 bg-white/5 rounded-full pointer-events-none"></div>
                                <h3 className="text-lg font-black text-white mb-6 relative z-10">Institutional Resources</h3>
                                <div className="space-y-3 relative z-10">
                                    <button className="w-full text-left px-4 py-3 bg-white/10 hover:bg-white/20 rounded-xl transition-colors flex items-center group">
                                        <div className="p-2 bg-white/10 rounded-lg mr-3 group-hover:bg-[#F4C132] transition-colors">
                                            <FileText className="w-4 h-4 text-white group-hover:text-[#00000a]" />
                                        </div>
                                        <div>
                                            <p className="text-white text-sm font-bold leading-tight">NMU Formatting Guidelines</p>
                                            <p className="text-gray-400 text-[10px] mt-0.5">2026 Updated Version</p>
                                        </div>
                                    </button>
                                    <button className="w-full text-left px-4 py-3 bg-white/10 hover:bg-white/20 rounded-xl transition-colors flex items-center group">
                                        <div className="p-2 bg-white/10 rounded-lg mr-3 group-hover:bg-[#F4C132] transition-colors">
                                            <ShieldAlert className="w-4 h-4 text-white group-hover:text-[#00000a]" />
                                        </div>
                                        <div>
                                            <p className="text-white text-sm font-bold leading-tight">Postgraduate Assessment</p>
                                            <p className="text-gray-400 text-[10px] mt-0.5">Official Policy Document</p>
                                        </div>
                                    </button>
                                </div>
                            </div>
                        </>
                    )}
                </div>
            </div>
        </main>
    );
};