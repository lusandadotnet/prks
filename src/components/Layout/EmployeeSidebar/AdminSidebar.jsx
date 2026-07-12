import { 
    LayoutDashboard, 
    Users, 
    UserCheck, 
    ShieldCheck, 
    Settings, 
    HelpCircle, 
    LogOut, 
    X,
    GraduationCap,
    UserPlus
} from 'lucide-react';
import { useNavigate, useLocation } from 'react-router-dom';
import { useMsal } from "@azure/msal-react";

export const AdminSidebar = ({ isOpen, onClose }) => {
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
                <div className="p-8 flex justify-between items-start">
                    <div className="flex items-center gap-4">
                        <div className="bg-[#F4C132] p-2.5 rounded-xl">
                            <GraduationCap className="w-6 h-6 text-[#00000a]" />
                        </div>
                        <div>
                            <h2 className="text-xl font-bold text-[#F4C132] leading-tight">Postgrad<br/>Admin</h2>
                            <p className="text-xs text-indigo-300/70 font-medium tracking-wide mt-1">School of IT</p>
                        </div>
                    </div>
                    <button onClick={onClose} className="lg:hidden text-gray-400 hover:text-white">
                        <X className="w-6 h-6" />
                    </button>
                </div>

                {/* Navigation Links */}
                <nav className="flex-1 px-4 overflow-y-auto space-y-8">
                    
                    {/* MENU SECTION */}
                    <div>
                        <p className="px-4 text-[11px] font-bold text-indigo-300/50 uppercase tracking-widest mb-3">Menu</p>
                        <div className="space-y-1.5">
                            <button 
                                onClick={() => navigate('/admin/dashboard')}
                                className={`w-full flex items-center space-x-3 px-4 py-3.5 rounded-xl font-semibold transition-all ${isActive('/admin/dashboard') ? 'bg-[#F4C132] text-[#0A1B3F] shadow-lg' : 'text-gray-400 hover:bg-white/5 hover:text-white'}`}
                            >
                                <LayoutDashboard className="w-5 h-5" />
                                <span>Overview Dashboard</span>
                            </button>
                            
                            <button 
                                onClick={() => navigate('/admin/students')}
                                className={`w-full flex items-center space-x-3 px-4 py-3.5 rounded-xl font-semibold transition-all ${isActive('/admin/students') ? 'bg-[#F4C132] text-[#0A1B3F] shadow-lg' : 'text-gray-400 hover:bg-white/5 hover:text-white'}`}
                            >
                                <Users className="w-5 h-5" />
                                <span>View Students</span>
                            </button>

                            <button 
                                onClick={() => navigate('/admin/supervisors')}
                                className={`w-full flex items-center space-x-3 px-4 py-3.5 rounded-xl font-semibold transition-all ${isActive('/admin/supervisors') ? 'bg-[#F4C132] text-[#0A1B3F] shadow-lg' : 'text-gray-400 hover:bg-white/5 hover:text-white'}`}
                            >
                                <UserCheck className="w-5 h-5" />
                                <span>View Supervisors</span>
                            </button>

                             <button 
                                onClick={() => navigate('/admin/evaluators')}
                                className={`w-full flex items-center space-x-3 px-4 py-3.5 rounded-xl font-semibold transition-all ${isActive('/admin/evaluators') ? 'bg-[#F4C132] text-[#0A1B3F] shadow-lg' : 'text-gray-400 hover:bg-white/5 hover:text-white'}`}
                            >
                                <ShieldCheck className="w-5 h-5" />
                                <span>View Evaluators</span>
                            </button>

                            <button 
                                onClick={() => navigate('/admin/assign')}
                                className={`w-full flex items-center space-x-3 px-4 py-3.5 rounded-xl font-semibold transition-all ${isActive('/admin/assign') ? 'bg-[#F4C132] text-[#0A1B3F] shadow-lg' : 'text-gray-400 hover:bg-white/5 hover:text-white'}`}
                            >
                                <UserPlus className="w-5 h-5" />
                                <span>Assign Supervisor</span>
                            </button>
                        </div>
                    </div>

                    {/* SETTINGS SECTION */}
                    <div>
                        <p className="px-4 text-[11px] font-bold text-indigo-300/50 uppercase tracking-widest mb-3">System</p>
                        <div className="space-y-1.5">
                            <button 
                                onClick={() => navigate('/admin/settings')}
                                className={`w-full flex items-center space-x-3 px-4 py-3.5 rounded-xl font-semibold transition-all ${isActive('/admin/settings') ? 'bg-[#F4C132] text-[#0A1B3F] shadow-lg' : 'text-gray-400 hover:bg-white/5 hover:text-white'}`}
                            >
                                <Settings className="w-5 h-5" />
                                <span>System Settings</span>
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