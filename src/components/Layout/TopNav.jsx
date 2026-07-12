import { useState, useRef, useEffect } from 'react';
import { useMsal } from "@azure/msal-react";
import { useNavigate } from "react-router-dom"; 
import { fetchWithToken } from "../../services/apiClient"; 
import { 
    Menu, Bell, User, X, CheckCircle, Trash2, 
    AlertCircle, Shield, Settings, LogOut, BookOpen, Clock, Loader2
} from 'lucide-react';

export const TopNav = ({ onMenuClick }) => {
    // FIX: Imported inProgress to stop the console from spamming errors
    const { instance, accounts, inProgress } = useMsal();
    const navigate = useNavigate(); 
    
    const [isNotifOpen, setIsNotifOpen] = useState(false);
    const [isProfileOpen, setIsProfileOpen] = useState(false);
    const notifRef = useRef(null);
    const profileRef = useRef(null);

    const [notifications, setNotifications] = useState([]);
    const [studentProfile, setStudentProfile] = useState(null);
    const [isLoadingProfile, setIsLoadingProfile] = useState(true);

    useEffect(() => {
        const fetchTopNavData = async () => {
            try {
                // 1. Fetch Profile
                const profileRes = await fetchWithToken(instance, '/api/v1/students/me/profile-sync');
                if (profileRes.ok) {
                    // FIX: Safely parse text first to prevent JSON input errors
                    const text = await profileRes.text();
                    const pData = text ? JSON.parse(text) : null;
                    
                    if (pData) {
                        setStudentProfile({
                            name: pData.fullNames || "Student",
                            email: pData.emailAddress || accounts[0]?.username,
                            studentId: pData.studentNumber || "Pending ID",
                            degree: pData.registeredProgram || "Unassigned Program",
                            role: pData.role || "Student"
                        });
                    }
                }

                // 2. Fetch Notifications
                const notifRes = await fetchWithToken(instance, '/api/v1/students/me/notifications');
                if (notifRes.ok) {
                    // FIX: Safely parse text first and ensure it is an array
                    const text = await notifRes.text();
                    const nData = text ? JSON.parse(text) : [];
                    
                    // Only process if nData is actually an array
                    if (Array.isArray(nData)) {
                        const deletedIds = JSON.parse(localStorage.getItem('deletedNotifs') || '[]');
                        const readIds = JSON.parse(localStorage.getItem('readNotifs') || '[]');

                        const visibleNotifs = nData
                            .filter(n => !deletedIds.includes(n.id))
                            .map(n => readIds.includes(n.id) ? { ...n, unread: false } : n);

                        setNotifications(visibleNotifs);
                    } else {
                        setNotifications([]);
                    }
                }
            } catch (error) {
                console.error("TopNav Sync Error:", error);
            } finally {
                setIsLoadingProfile(false);
            }
        };

        // Only fetch on initial mount
        fetchTopNavData();

        // Polling interval
        const pollingInterval = setInterval(() => {
            // Using the inProgress hook safely
            if (inProgress === "none") {
                fetchTopNavData();
            }
        }, 30000); 

        return () => clearInterval(pollingInterval);
    }, [instance, accounts, inProgress]);

    const unreadCount = notifications.filter(n => n.unread).length;

    // --- ACTION HANDLERS ---
    const toggleNotif = () => {
        setIsNotifOpen(!isNotifOpen);
        if (isProfileOpen) setIsProfileOpen(false);
    };

    const toggleProfile = () => {
        setIsProfileOpen(!isProfileOpen);
        if (isNotifOpen) setIsNotifOpen(false);
    };

    const markAllAsRead = () => {
        const readIds = JSON.parse(localStorage.getItem('readNotifs') || '[]');
        notifications.forEach(n => {
             if (!readIds.includes(n.id)) readIds.push(n.id);
        });
        localStorage.setItem('readNotifs', JSON.stringify(readIds));
        setNotifications(notifications.map(n => ({ ...n, unread: false })));
    };

    const markAsRead = (id) => {
        const readIds = JSON.parse(localStorage.getItem('readNotifs') || '[]');
        if (!readIds.includes(id)) {
            readIds.push(id);
            localStorage.setItem('readNotifs', JSON.stringify(readIds));
        }
        setNotifications(notifications.map(n => n.id === id ? { ...n, unread: false } : n));
    };

    const deleteNotification = async (id, e) => {
        e.stopPropagation(); 
        
        const deletedIds = JSON.parse(localStorage.getItem('deletedNotifs') || '[]');
        if (!deletedIds.includes(id)) {
            deletedIds.push(id);
            localStorage.setItem('deletedNotifs', JSON.stringify(deletedIds));
        }

        setNotifications(notifications.filter(n => n.id !== id));

        try {
            await fetchWithToken(instance, `/api/v1/students/me/notifications/${id}`, { method: 'DELETE' });
        } catch (error) {
            console.error("Failed to ping server");
        }
    };

    const handleLogout = () => {
        instance.logoutRedirect();
    };

    useEffect(() => {
        const handleClickOutside = (event) => {
            if (notifRef.current && !notifRef.current.contains(event.target)) setIsNotifOpen(false);
            if (profileRef.current && !profileRef.current.contains(event.target)) setIsProfileOpen(false);
        };
        document.addEventListener('mousedown', handleClickOutside);
        return () => document.removeEventListener('mousedown', handleClickOutside);
    }, []);

    const getNotifIcon = (type) => {
        switch(type) {
            case 'success': return <CheckCircle className="w-5 h-5 text-green-500" />;
            case 'warning': return <AlertCircle className="w-5 h-5 text-amber-500" />;
            default: return <Clock className="w-5 h-5 text-blue-500" />;
        }
    };

    return (
        <header className="bg-white/80 backdrop-blur-md sticky top-0 z-30 border-b border-gray-200 px-6 py-4 flex items-center justify-between">
            
            {/* Left side: Hamburger (Mobile) + Title */}
            <div className="flex items-center gap-4">
                <button onClick={onMenuClick} className="lg:hidden text-[#0A1B3F] hover:bg-gray-100 p-2 rounded-lg transition-colors">
                    <Menu className="w-6 h-6" />
                </button>
                <h1 className="text-sm md:text-base font-black text-[#0A1B3F] tracking-widest uppercase">
                    Student Portal
                </h1>
            </div>

            {/* Right side: Notifications & Profile */}
            <div className="flex items-center gap-5">
                
                {/* 🔔 NOTIFICATION BELL */}
                <div className="relative" ref={notifRef}>
                    <button onClick={toggleNotif} className={`relative transition-colors p-2 rounded-full ${isNotifOpen ? 'bg-indigo-50 text-indigo-600' : 'text-gray-500 hover:text-[#0A1B3F] hover:bg-gray-100'}`}>
                        <Bell className="w-6 h-6" />
                        {unreadCount > 0 && (
                            <span className="absolute 1 top-1 right-1 bg-red-600 text-white text-[10px] font-bold w-4 h-4 flex items-center justify-center rounded-full border-2 border-white animate-pulse">
                                {unreadCount > 9 ? '9+' : unreadCount}
                            </span>
                        )}
                    </button>

                    {/* Notification Pop-up Box */}
                    {isNotifOpen && (
                        <div className="absolute right-0 mt-3 w-80 sm:w-96 bg-white rounded-2xl shadow-xl border border-gray-100 overflow-hidden z-50 transform origin-top-right transition-all">
                            <div className="flex items-center justify-between px-5 py-4 border-b border-gray-100 bg-gray-50/50">
                                <h3 className="font-bold text-[#0A1B3F]">Notifications</h3>
                                {unreadCount > 0 && (
                                    <button onClick={markAllAsRead} className="text-xs font-semibold text-indigo-600 hover:text-indigo-800 transition-colors">
                                        Mark all read
                                    </button>
                                )}
                            </div>
                            
                            <div className="max-h-[400px] overflow-y-auto">
                                {notifications.length === 0 ? (
                                    <div className="p-6 text-center text-gray-500 flex flex-col items-center">
                                        <Bell className="w-8 h-8 text-gray-300 mb-2" />
                                        <p className="text-sm">You have no notifications.</p>
                                    </div>
                                ) : (
                                    <div className="divide-y divide-gray-50">
                                        {notifications.map((notif) => (
                                            <div 
                                                key={notif.id} 
                                                onClick={() => markAsRead(notif.id)}
                                                className={`p-4 flex gap-4 hover:bg-gray-50 cursor-pointer transition-colors group ${notif.unread ? 'bg-indigo-50/30' : ''}`}
                                            >
                                                <div className="shrink-0 mt-1">{getNotifIcon(notif.type)}</div>
                                                <div className="flex-1 min-w-0">
                                                    <p className={`text-sm font-semibold truncate ${notif.unread ? 'text-[#0A1B3F]' : 'text-gray-700'}`}>{notif.title}</p>
                                                    <p className="text-xs text-gray-500 mt-0.5 line-clamp-2 leading-relaxed">{notif.message}</p>
                                                    <p className="text-[10px] text-gray-400 mt-2 font-medium">{notif.time}</p>
                                                </div>
                                                <button onClick={(e) => deleteNotification(notif.id, e)} className="shrink-0 text-gray-300 hover:text-red-500 opacity-0 group-hover:opacity-100 transition-all p-1" title="Delete notification">
                                                    <Trash2 className="w-4 h-4" />
                                                </button>
                                            </div>
                                        ))}
                                    </div>
                                )}
                            </div>
                        </div>
                    )}
                </div>
                
                <div className="h-8 w-px bg-gray-200 hidden md:block"></div>
                
                {/* 👤 PROFILE DROPDOWN */}
                <div className="relative" ref={profileRef}>
                    <button onClick={toggleProfile} className="flex items-center gap-2 bg-gray-100 hover:bg-gray-200 px-3 py-1.5 rounded-full transition-colors focus:ring-2 focus:ring-indigo-500 focus:ring-offset-2">
                        <div className="bg-[#0A1B3F] text-[#F4C132] p-1 rounded-full flex items-center justify-center font-bold text-xs h-6 w-6">
                            {isLoadingProfile ? <Loader2 className="w-3 h-3 animate-spin text-[#F4C132]" /> : (studentProfile?.name?.charAt(0) || 'S')}
                        </div>
                    </button>

                    {/* Profile Pop-up Box */}
                    {isProfileOpen && studentProfile && (
                        <div className="absolute right-0 mt-3 w-72 bg-white rounded-2xl shadow-xl border border-gray-100 overflow-hidden z-50">
                            {/* Profile Header Block */}
                            <div className="bg-[#0A1B3F] p-5 text-center relative overflow-hidden">
                                <div className="absolute -right-4 -top-4 w-24 h-24 bg-white/5 rounded-full"></div>
                                <div className="absolute -left-4 -bottom-4 w-16 h-16 bg-[#F4C132]/10 rounded-full"></div>
                                
                                <div className="w-16 h-16 bg-[#F4C132] rounded-2xl mx-auto flex items-center justify-center text-2xl font-black text-[#0A1B3F] shadow-lg relative z-10 mb-3 border-2 border-[#0A1B3F]">
                                    {studentProfile.name.split(' ').map(n => n[0]).join('')}
                                </div>
                                <h2 className="text-white font-bold text-lg relative z-10">{studentProfile.name}</h2>
                                <p className="text-indigo-200 text-xs font-medium relative z-10">{studentProfile.studentId}</p>
                            </div>

                            {/* Info Block */}
                            <div className="px-5 py-4 bg-gray-50 border-b border-gray-100">
                                <p className="text-xs text-gray-500 font-medium flex items-center gap-2 mb-1.5">
                                    <BookOpen className="w-3.5 h-3.5 text-indigo-500" /> {studentProfile.degree}
                                </p>
                                <p className="text-[11px] font-bold text-gray-400 uppercase tracking-wider pl-5">
                                    {studentProfile.role}
                                </p>
                            </div>

                            {/* Action Menu */}
                            <div className="p-2">
                                <button 
                                    onClick={() => {
                                        navigate('/settings');
                                        setIsProfileOpen(false);
                                    }} 
                                    className="w-full text-left px-4 py-2.5 text-sm font-semibold text-gray-700 hover:bg-gray-50 hover:text-indigo-600 rounded-xl transition-colors flex items-center gap-3"
                                >
                                    <Settings className="w-4 h-4 text-gray-400" /> Account Settings
                                </button>
                                
                                <button 
                                    onClick={() => {
                                        navigate('/settings');
                                        setIsProfileOpen(false);
                                    }}
                                    className="w-full text-left px-4 py-2.5 text-sm font-semibold text-gray-700 hover:bg-gray-50 hover:text-green-600 rounded-xl transition-colors flex items-center justify-between group"
                                >
                                    <div className="flex items-center gap-3">
                                        <Shield className="w-4 h-4 text-gray-400 group-hover:text-green-500 transition-colors" /> Security & 2FA
                                    </div>
                                    <span className="bg-green-100 text-green-700 text-[10px] px-2 py-0.5 rounded-full font-bold">Enabled</span>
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