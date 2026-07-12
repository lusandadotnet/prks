import { 
    LayoutDashboard, 
    Users, 
    FileText,
    Settings, 
    HelpCircle, 
    LogOut, 
    X,
    GraduationCap,
    CheckSquare,
    BarChart2,
    Archive,
    ClipboardList
} from 'lucide-react';
import { useNavigate, useLocation } from 'react-router-dom';
import { useMsal } from "@azure/msal-react";

export const StaffSidebar = ({ isOpen, onClose, activeRole, setActiveRole }) => {
    const navigate = useNavigate();
    const location = useLocation();
    const { instance } = useMsal();

    const handleLogout = () => {
        instance.logoutRedirect();
    };

    const isActive = (path) => location.pathname === path;

    return (
        <>
            {/* Mobile Overlay */}
            {isOpen && (
                <div 
                    className="fixed inset-0 bg-[#00000a]/80 backdrop-blur-sm z-40 lg:hidden"
                    onClick={onClose}
                />
            )}
            
            {/* Sidebar Container */}
            <aside className={`
                fixed inset-y-0 left-0 z-50 w-72 bg-[#00000a] text-white flex flex-col
                transform transition-transform duration-300 ease-in-out shadow-2xl
                ${isOpen ? 'translate-x-0' : '-translate-x-full'} 
                lg:relative lg:translate-x-0 lg:shadow-none
            `}>
                {/* Logo Section */}
                <div className="p-8 flex justify-between items-start pb-6">
                    <div className="flex items-center gap-4">
                        <div className="bg-[#F4C132] p-2.5 rounded-xl shadow-lg">
                            <GraduationCap className="w-6 h-6 text-[#00000a]" />
                        </div>
                        <div>
                            <h2 className="text-xl font-bold text-[#F4C132] leading-tight">Postgrad<br/>Staff</h2>
                            <p className="text-xs text-indigo-300/70 font-medium tracking-wide mt-1">School of IT</p>
                        </div>
                    </div>
                    <button onClick={onClose} className="lg:hidden text-gray-400 hover:text-white transition-colors">
                        <X className="w-6 h-6" />
                    </button>
                </div>

                {/* --- ROLE SWITCHER TOGGLE --- */}
                <div className="px-6 mb-6">
                    <p className="text-[10px] font-bold text-indigo-300/50 uppercase tracking-widest mb-2 text-center">Active Workspace</p>
                    <div className="bg-white/5 p-1.5 rounded-xl flex items-center relative border border-white/10">
                        <button 
                            onClick={() => setActiveRole('Supervisor')}
                            className={`flex-1 py-2 text-xs font-bold rounded-lg transition-all z-10 ${
                                activeRole === 'Supervisor' ? 'bg-[#F4C132] text-[#0A1B3F] shadow-md' : 'text-gray-400 hover:text-white'
                            }`}
                        >
                            Supervisor
                        </button>
                        <button 
                            onClick={() => setActiveRole('Evaluator')}
                            className={`flex-1 py-2 text-xs font-bold rounded-lg transition-all z-10 ${
                                activeRole === 'Evaluator' ? 'bg-[#F4C132] text-[#0A1B3F] shadow-md' : 'text-gray-400 hover:text-white'
                            }`}
                        >
                            Evaluator
                        </button>
                    </div>
                </div>

                {/* Navigation Links */}
                <nav className="flex-1 px-4 overflow-y-auto space-y-8">
                    
                    {/* DYNAMIC MENU SECTION */}
                    <div>
                        <p className="px-4 text-[11px] font-bold text-indigo-300/50 uppercase tracking-widest mb-3">Menu</p>
                        <div className="space-y-1.5">
                            <button 
                                onClick={() => navigate('/staff/dashboard')}
                                className={`w-full flex items-center space-x-3 px-4 py-3.5 rounded-xl font-semibold transition-all ${isActive('/staff/dashboard') ? 'bg-[#F4C132] text-[#0A1B3F] shadow-lg' : 'text-gray-400 hover:bg-white/5 hover:text-white'}`}
                            >
                                <LayoutDashboard className="w-5 h-5" />
                                <span>Dashboard</span>
                            </button>
                            
                            {/* SUPERVISOR SPECIFIC LINKS */}
                            {activeRole === 'Supervisor' && (
                                <>
                                    <button 
                                        onClick={() => navigate('/staff/students')}
                                        className={`w-full flex items-center space-x-3 px-4 py-3.5 rounded-xl font-semibold transition-all ${isActive('/staff/students') ? 'bg-[#F4C132] text-[#0A1B3F] shadow-lg' : 'text-gray-400 hover:bg-white/5 hover:text-white'}`}
                                    >
                                        <Users className="w-5 h-5" />
                                        <span>View Students</span>
                                    </button>

                                    <button 
                                        onClick={() => navigate('/staff/evaluations')}
                                        className={`w-full flex items-center space-x-3 px-4 py-3.5 rounded-xl font-semibold transition-all ${isActive('/staff/evaluations') ? 'bg-[#F4C132] text-[#0A1B3F] shadow-lg' : 'text-gray-400 hover:bg-white/5 hover:text-white'}`}
                                    >
                                        <ClipboardList className="w-5 h-5" />
                                        <span>Evaluations</span>
                                    </button>

                                    <button 
                                        onClick={() => navigate('/staff/final-review')}
                                        className={`w-full flex items-center space-x-3 px-4 py-3.5 rounded-xl font-semibold transition-all ${isActive('/staff/final-review') ? 'bg-[#F4C132] text-[#0A1B3F] shadow-lg' : 'text-gray-400 hover:bg-white/5 hover:text-white'}`}
                                    >
                                        <CheckSquare className="w-5 h-5" />
                                        <span>Supervisor Final Review</span>
                                    </button>
                                </>
                            )}

                            {/* EVALUATOR SPECIFIC LINKS */}
                            {activeRole === 'Evaluator' && (
                                <>
                                    <button 
                                        onClick={() => navigate('/staff/queue')}
                                        className={`w-full flex items-center space-x-3 px-4 py-3.5 rounded-xl font-semibold transition-all ${isActive('/staff/queue') ? 'bg-[#F4C132] text-[#0A1B3F] shadow-lg' : 'text-gray-400 hover:bg-white/5 hover:text-white'}`}
                                    >
                                        <FileText className="w-5 h-5" />
                                        <span>Evaluation Queue</span>
                                    </button>

                                    <button 
                                        onClick={() => navigate('/staff/insights')}
                                        className={`w-full flex items-center space-x-3 px-4 py-3.5 rounded-xl font-semibold transition-all ${isActive('/staff/insights') ? 'bg-[#F4C132] text-[#0A1B3F] shadow-lg' : 'text-gray-400 hover:bg-white/5 hover:text-white'}`}
                                    >
                                        <BarChart2 className="w-5 h-5" />
                                        <span>Statistical Insights</span>
                                    </button>

                                    <button 
                                        onClick={() => navigate('/staff/archives')}
                                        className={`w-full flex items-center space-x-3 px-4 py-3.5 rounded-xl font-semibold transition-all ${isActive('/staff/archives') ? 'bg-[#F4C132] text-[#0A1B3F] shadow-lg' : 'text-gray-400 hover:bg-white/5 hover:text-white'}`}
                                    >
                                        <Archive className="w-5 h-5" />
                                        <span>Archived Reviews</span>
                                    </button>
                                </>
                            )}
                        </div>
                    </div>

                    {/* SETTINGS SECTION */}
                    <div>
                        <p className="px-4 text-[11px] font-bold text-indigo-300/50 uppercase tracking-widest mb-3">System</p>
                        <div className="space-y-1.5">
                            <button 
                                onClick={() => navigate('/staff/settings')}
                                className={`w-full flex items-center space-x-3 px-4 py-3.5 rounded-xl font-semibold transition-all ${isActive('/staff/settings') ? 'bg-[#F4C132] text-[#0A1B3F] shadow-lg' : 'text-gray-400 hover:bg-white/5 hover:text-white'}`}
                            >
                                <Settings className="w-5 h-5" />
                                <span>{activeRole} Settings</span>
                            </button>
                        </div>
                    </div>
                </nav>

                {/* Bottom Actions (Help & Logout) */}
                <div className="p-4 border-t border-white/10 space-y-1.5">
                    <button className="w-full flex items-center space-x-3 px-4 py-3 rounded-xl font-semibold text-gray-400 hover:bg-white/5 hover:text-white transition-all">
                        <HelpCircle className="w-5 h-5" />
                        <span>IT Help Desk</span>
                    </button>
                    <button 
                        onClick={handleLogout}
                        className="w-full flex items-center space-x-3 px-4 py-3 rounded-xl font-bold text-red-400 hover:bg-red-500/10 hover:text-red-300 transition-all"
                    >
                        <LogOut className="w-5 h-5" />
                        <span>Logout</span>
                    </button>
                </div>
            </aside>
        </>
    );
};