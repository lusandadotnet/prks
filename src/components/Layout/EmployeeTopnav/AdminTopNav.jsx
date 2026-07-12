import { useState, useRef, useEffect } from 'react';
import { useMsal } from "@azure/msal-react";
import { useNavigate } from "react-router-dom"; 
import { Menu, Bell, User, X, Search, LogOut, Settings, ShieldCheck, MessageSquare } from 'lucide-react';

export const AdminTopNav = ({ onMenuClick }) => {
    const { instance, accounts } = useMsal();
    const navigate = useNavigate(); 
    
    const [isNotifOpen, setIsNotifOpen] = useState(false);
    const [isProfileOpen, setIsProfileOpen] = useState(false);
    const notifRef = useRef(null);
    const profileRef = useRef(null);

    // Mock unread message count - this will come from SignalR/DB later
    const unreadMessagesCount = 2; 

    const toggleNotif = () => {
        setIsNotifOpen(!isNotifOpen);
        if (isProfileOpen) setIsProfileOpen(false);
    };

    const toggleProfile = () => {
        setIsProfileOpen(!isProfileOpen);
        if (isNotifOpen) setIsNotifOpen(false);
    };

    const handleLogout = () => {
        instance.logoutRedirect();
    };

    // Close dropdowns when clicking outside
    useEffect(() => {
        const handleClickOutside = (event) => {
            if (notifRef.current && !notifRef.current.contains(event.target)) setIsNotifOpen(false);
            if (profileRef.current && !profileRef.current.contains(event.target)) setIsProfileOpen(false);
        };
        document.addEventListener('mousedown', handleClickOutside);
        return () => document.removeEventListener('mousedown', handleClickOutside);
    }, []);

    return (
        <header className="bg-white/80 backdrop-blur-md sticky top-0 z-30 border-b border-gray-200 px-6 py-4 flex items-center justify-between">
            
            {/* Left side: Hamburger (Mobile) + Title */}
            <div className="flex items-center gap-4">
                <button onClick={onMenuClick} className="lg:hidden text-[#00000a] hover:bg-gray-100 p-2 rounded-lg transition-colors">
                    <Menu className="w-6 h-6" />
                </button>
                <h1 className="text-sm md:text-base font-black text-[#00000a] tracking-widest uppercase hidden md:block">
                    Admin Portal
                </h1>
            </div>

            {/* Middle: Admin Search Bar */}
            <div className="flex-1 max-w-xl mx-4">
                <div className="relative group">
                    <Search className="absolute left-4 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400 group-focus-within:text-[#00000a] transition-colors" />
                    <input 
                        type="text" 
                        placeholder="Search students, supervisors, dossiers..." 
                        className="w-full bg-gray-100 border border-transparent focus:bg-white focus:border-[#00000a]/20 text-[#00000a] rounded-full pl-11 pr-4 py-2.5 text-sm font-medium outline-none transition-all shadow-sm"
                    />
                </div>
            </div>

            {/* Right side: Messages, Notifications & Profile */}
            <div className="flex items-center gap-5">
                
                {/* 💬 MESSAGE INBOX NAVIGATOR */}
                <button 
                    onClick={() => navigate('/admin/messages')}
                    className="relative transition-colors p-2 rounded-full text-gray-500 hover:text-[#00000a] hover:bg-gray-100"
                    title="System Inbox"
                >
                    <MessageSquare className="w-6 h-6" />
                    {unreadMessagesCount > 0 && (
                        <span className="absolute top-1 right-1 bg-red-600 text-white text-[10px] font-bold w-4 h-4 flex items-center justify-center rounded-full border-2 border-white animate-pulse">
                            {unreadMessagesCount}
                        </span>
                    )}
                </button>

                {/* 🔔 NOTIFICATION BELL */}
                <div className="relative" ref={notifRef}>
                    <button onClick={toggleNotif} className={`relative transition-colors p-2 rounded-full ${isNotifOpen ? 'bg-indigo-50 text-indigo-600' : 'text-gray-500 hover:text-[#00000a] hover:bg-gray-100'}`}>
                        <Bell className="w-6 h-6" />
                        <span className="absolute top-1 right-1 bg-red-600 text-white text-[10px] font-bold w-4 h-4 flex items-center justify-center rounded-full border-2 border-white animate-pulse">
                            3
                        </span>
                    </button>

                    {/* Notification Pop-up Box */}
                    {isNotifOpen && (
                        <div className="absolute right-0 mt-3 w-80 sm:w-96 bg-white rounded-2xl shadow-xl border border-gray-100 overflow-hidden z-50 transform origin-top-right transition-all">
                            <div className="flex items-center justify-between px-5 py-4 border-b border-gray-100 bg-gray-50/50">
                                <h3 className="font-bold text-[#00000a]">System Alerts</h3>
                                <button className="text-xs font-semibold text-indigo-600 hover:text-indigo-800 transition-colors">
                                    Mark all read
                                </button>
                            </div>
                            
                            <div className="max-h-[400px] overflow-y-auto divide-y divide-gray-50">
                                <div className="p-4 flex gap-4 hover:bg-gray-50 cursor-pointer transition-colors bg-indigo-50/30">
                                    <div className="shrink-0 mt-1"><ShieldCheck className="w-5 h-5 text-amber-500" /></div>
                                    <div className="flex-1 min-w-0">
                                        <p className="text-sm font-semibold text-[#00000a] truncate">Unassigned Proposals</p>
                                        <p className="text-xs text-gray-500 mt-0.5 line-clamp-2">12 proposals require supervisor assignment.</p>
                                    </div>
                                </div>
                            </div>
                        </div>
                    )}
                </div>
                
                <div className="h-8 w-px bg-gray-200 hidden md:block"></div>
                
                {/* 👤 PROFILE DROPDOWN */}
                <div className="relative" ref={profileRef}>
                    <button onClick={toggleProfile} className="flex items-center gap-2 bg-gray-100 hover:bg-gray-200 px-3 py-1.5 rounded-full transition-colors focus:ring-2 focus:ring-[#00000a] focus:ring-offset-2">
                        <div className="bg-[#00000a] text-[#F4C132] rounded-full flex items-center justify-center font-bold text-xs h-7 w-7 border-2 border-white shadow-sm">
                            AD
                        </div>
                        <span className="text-sm font-bold text-[#00000a] hidden md:block pr-1">Admin</span>
                    </button>

                    {/* Profile Pop-up Box */}
                    {isProfileOpen && (
                        <div className="absolute right-0 mt-3 w-64 bg-white rounded-2xl shadow-xl border border-gray-100 overflow-hidden z-50">
                            <div className="bg-[#00000a] p-4 text-center">
                                <h2 className="text-white font-bold text-base">System Administrator</h2>
                                <p className="text-gray-400 text-xs font-medium mt-0.5">School of IT</p>
                            </div>
                            <div className="p-2">
                                <button onClick={() => navigate('/admin/settings')} className="w-full text-left px-4 py-2.5 text-sm font-semibold text-gray-700 hover:bg-gray-50 hover:text-[#00000a] rounded-xl transition-colors flex items-center gap-3">
                                    <Settings className="w-4 h-4 text-gray-400" /> Portal Settings
                                </button>
                                <div className="my-1 border-t border-gray-100"></div>
                                <button onClick={handleLogout} className="w-full text-left px-4 py-2.5 text-sm font-semibold text-red-600 hover:bg-red-50 rounded-xl transition-colors flex items-center gap-3">
                                    <LogOut className="w-4 h-4" /> Secure Logout
                                </button>
                            </div>
                        </div>
                    )}
                </div>
            </div>
        </header>
    );
};