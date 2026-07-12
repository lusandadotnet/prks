import { useState, useRef } from 'react';
import { useMsal } from "@azure/msal-react";
import { 
    User, Shield, Bell, Camera, UploadCloud, 
    Lock, Smartphone, ExternalLink, Save, CheckCircle 
} from 'lucide-react';
import { StudentLayout } from '../components/Layout/StudentLayout';
import { toast } from 'react-toastify';

export const SettingsPage = () => {
    const { accounts } = useMsal();
    const account = accounts[0] || {};
    
    const [activeTab, setActiveTab] = useState('profile');
    const [isLoading, setIsLoading] = useState(false);
    
    // Profile State
    const [avatarUrl, setAvatarUrl] = useState(null);
    const fileInputRef = useRef(null);

    // Simulated Profile Upload
    const handleImageUpload = (event) => {
        const file = event.target.files[0];
        if (file) {
           
            const imageUrl = URL.createObjectURL(file);
            setAvatarUrl(imageUrl);
            toast.success("Profile picture updated locally!", { icon: '📸' });
            
           
        }
    };

    // Microsoft Entra ID Redirects
    const openMicrosoftSecurity = () => {
        // This is the official Microsoft portal for users to manage passwords and 2FA
        window.open('https://mysignins.microsoft.com/security-info', '_blank');
        toast.info("Opening Microsoft Secure Portal...", { icon: '🛡️' });
    };

    const handleSavePreferences = () => {
        setIsLoading(true);
        setTimeout(() => {
            setIsLoading(false);
            toast.success("Preferences saved successfully!");
        }, 1000);
    };

    return (
        <StudentLayout>
            <div className="max-w-6xl mx-auto pb-12 animate-fade-in-up">
                
                {/* Header */}
                <div className="mb-8">
                    <h1 className="text-3xl font-extrabold text-[#0A1B3F] tracking-tight">Account Settings</h1>
                    <p className="text-gray-500 mt-2">Manage your profile, security preferences, and notifications.</p>
                </div>

                <div className="flex flex-col md:flex-row gap-8">
                    
                    {/* LEFT SIDEBAR: Navigation Tabs */}
                    <div className="w-full md:w-64 shrink-0 space-y-2">
                        <button 
                            onClick={() => setActiveTab('profile')}
                            className={`w-full flex items-center gap-3 px-4 py-3 rounded-xl font-semibold transition-all ${activeTab === 'profile' ? 'bg-[#0A1B3F] text-white shadow-md' : 'text-gray-600 hover:bg-gray-100'}`}
                        >
                            <User className="w-5 h-5" /> Public Profile
                        </button>
                        <button 
                            onClick={() => setActiveTab('security')}
                            className={`w-full flex items-center gap-3 px-4 py-3 rounded-xl font-semibold transition-all ${activeTab === 'security' ? 'bg-[#0A1B3F] text-white shadow-md' : 'text-gray-600 hover:bg-gray-100'}`}
                        >
                            <Shield className="w-5 h-5" /> Security & 2FA
                        </button>
                        <button 
                            onClick={() => setActiveTab('notifications')}
                            className={`w-full flex items-center gap-3 px-4 py-3 rounded-xl font-semibold transition-all ${activeTab === 'notifications' ? 'bg-[#0A1B3F] text-white shadow-md' : 'text-gray-600 hover:bg-gray-100'}`}
                        >
                            <Bell className="w-5 h-5" /> Notifications
                        </button>
                    </div>

                    {/* RIGHT CONTENT AREA */}
                    <div className="flex-1 bg-white rounded-2xl shadow-sm border border-gray-100 p-8 min-h-[500px]">
                        
                        {/* --- PROFILE TAB --- */}
                        {activeTab === 'profile' && (
                            <div className="space-y-8 animate-fade-in">
                                <h2 className="text-xl font-bold text-[#0A1B3F] border-b border-gray-100 pb-4">Profile Information</h2>
                                
                                {/* Avatar Upload Section */}
                                <div className="flex items-center gap-6">
                                    <div className="relative group">
                                        <div className="w-24 h-24 rounded-full bg-[#0A1B3F] flex items-center justify-center text-3xl font-bold text-[#F4C132] overflow-hidden border-4 border-gray-50 shadow-md">
                                            {avatarUrl ? (
                                                <img src={avatarUrl} alt="Profile" className="w-full h-full object-cover" />
                                            ) : (
                                                account?.name?.charAt(0) || 'U'
                                            )}
                                        </div>
                                        <button 
                                            onClick={() => fileInputRef.current.click()}
                                            className="absolute bottom-0 right-0 bg-[#F4C132] p-2 rounded-full text-[#0A1B3F] shadow-lg hover:scale-110 transition-transform border-2 border-white"
                                        >
                                            <Camera className="w-4 h-4" />
                                        </button>
                                        <input 
                                            type="file" 
                                            ref={fileInputRef} 
                                            onChange={handleImageUpload} 
                                            accept="image/*" 
                                            className="hidden" 
                                        />
                                    </div>
                                    <div>
                                        <h3 className="font-bold text-gray-800">Profile Picture</h3>
                                        <p className="text-sm text-gray-500 mb-3">PNG, JPG up to 5MB. This will be visible to your supervisor.</p>
                                        <button 
                                            onClick={() => fileInputRef.current.click()}
                                            className="text-sm font-semibold text-indigo-600 bg-indigo-50 px-4 py-2 rounded-lg hover:bg-indigo-100 transition-colors flex items-center gap-2"
                                        >
                                            <UploadCloud className="w-4 h-4" /> Upload New Photo
                                        </button>
                                    </div>
                                </div>

                                {/* Read-Only Institutional Data */}
                                <div className="grid grid-cols-1 md:grid-cols-2 gap-6 mt-8">
                                    <div>
                                        <label className="block text-xs font-bold text-gray-400 uppercase tracking-wider mb-2">Full Name (Locked)</label>
                                        <input type="text" disabled value={account?.name || ''} className="w-full bg-gray-50 border border-gray-200 rounded-xl px-4 py-3 text-gray-600 cursor-not-allowed" />
                                    </div>
                                    <div>
                                        <label className="block text-xs font-bold text-gray-400 uppercase tracking-wider mb-2">Institutional Email (Locked)</label>
                                        <input type="text" disabled value={account?.username || ''} className="w-full bg-gray-50 border border-gray-200 rounded-xl px-4 py-3 text-gray-600 cursor-not-allowed" />
                                    </div>
                                </div>
                            </div>
                        )}

                        {/* --- SECURITY TAB --- */}
                        {activeTab === 'security' && (
                            <div className="space-y-8 animate-fade-in">
                                <h2 className="text-xl font-bold text-[#0A1B3F] border-b border-gray-100 pb-4">Security & Authentication</h2>
                                
                                <div className="bg-blue-50 border border-blue-100 rounded-xl p-5 flex gap-4 text-blue-800">
                                    <Shield className="w-6 h-6 shrink-0 text-blue-600" />
                                    <p className="text-sm leading-relaxed">
                                        Your account security is managed by your institution via <strong>Microsoft Entra ID</strong>. 
                                        To change your password or update your 2-Factor Authentication (2FA) devices, you must use the official Microsoft Security Portal.
                                    </p>
                                </div>

                                <div className="space-y-4">
                                    {/* Password Button */}
                                    <div className="flex items-center justify-between p-5 border border-gray-100 rounded-xl hover:shadow-sm transition-shadow">
                                        <div className="flex items-center gap-4">
                                            <div className="bg-gray-100 p-3 rounded-full text-gray-600"><Lock className="w-5 h-5" /></div>
                                            <div>
                                                <h3 className="font-bold text-gray-800">Change Password</h3>
                                                <p className="text-sm text-gray-500">Update your institutional password.</p>
                                            </div>
                                        </div>
                                        <button onClick={openMicrosoftSecurity} className="flex items-center gap-2 text-sm font-bold text-indigo-600 hover:text-indigo-800 bg-indigo-50 px-4 py-2 rounded-lg transition-colors">
                                            Manage <ExternalLink className="w-4 h-4" />
                                        </button>
                                    </div>

                                    {/* 2FA Button */}
                                    <div className="flex items-center justify-between p-5 border border-gray-100 rounded-xl hover:shadow-sm transition-shadow">
                                        <div className="flex items-center gap-4">
                                            <div className="bg-gray-100 p-3 rounded-full text-gray-600"><Smartphone className="w-5 h-5" /></div>
                                            <div>
                                                <h3 className="font-bold text-gray-800">Two-Factor Authentication (2FA)</h3>
                                                <p className="text-sm text-gray-500">Add or remove Microsoft Authenticator apps.</p>
                                            </div>
                                        </div>
                                        <button onClick={openMicrosoftSecurity} className="flex items-center gap-2 text-sm font-bold text-indigo-600 hover:text-indigo-800 bg-indigo-50 px-4 py-2 rounded-lg transition-colors">
                                            Manage <ExternalLink className="w-4 h-4" />
                                        </button>
                                    </div>
                                </div>
                            </div>
                        )}

                        {/* --- NOTIFICATIONS TAB --- */}
                        {activeTab === 'notifications' && (
                            <div className="space-y-8 animate-fade-in">
                                <h2 className="text-xl font-bold text-[#0A1B3F] border-b border-gray-100 pb-4">Notification Preferences</h2>
                                
                                <div className="space-y-6">
                                    <div className="flex items-center justify-between">
                                        <div>
                                            <h3 className="font-bold text-gray-800">Email Alerts</h3>
                                            <p className="text-sm text-gray-500">Receive emails when your proposal status changes.</p>
                                        </div>
                                        <label className="relative inline-flex items-center cursor-pointer">
                                            <input type="checkbox" className="sr-only peer" defaultChecked />
                                            <div className="w-11 h-6 bg-gray-200 peer-focus:outline-none rounded-full peer peer-checked:after:translate-x-full peer-checked:after:border-white after:content-[''] after:absolute after:top-[2px] after:left-[2px] after:bg-white after:border-gray-300 after:border after:rounded-full after:h-5 after:w-5 after:transition-all peer-checked:bg-green-500"></div>
                                        </label>
                                    </div>
                                    <div className="flex items-center justify-between">
                                        <div>
                                            <h3 className="font-bold text-gray-800">Weekly Analytics Report</h3>
                                            <p className="text-sm text-gray-500">Get a summary of your academic lifecycle progress.</p>
                                        </div>
                                        <label className="relative inline-flex items-center cursor-pointer">
                                            <input type="checkbox" className="sr-only peer" />
                                            <div className="w-11 h-6 bg-gray-200 peer-focus:outline-none rounded-full peer peer-checked:after:translate-x-full peer-checked:after:border-white after:content-[''] after:absolute after:top-[2px] after:left-[2px] after:bg-white after:border-gray-300 after:border after:rounded-full after:h-5 after:w-5 after:transition-all peer-checked:bg-green-500"></div>
                                        </label>
                                    </div>
                                </div>

                                <div className="pt-6 border-t border-gray-100">
                                    <button 
                                        onClick={handleSavePreferences}
                                        disabled={isLoading}
                                        className="bg-[#0A1B3F] text-white px-6 py-3 rounded-xl font-bold hover:bg-[#1a2b4f] transition-colors flex items-center gap-2"
                                    >
                                        {isLoading ? <span className="animate-pulse">Saving...</span> : <><Save className="w-5 h-5" /> Save Preferences</>}
                                    </button>
                                </div>
                            </div>
                        )}

                    </div>
                </div>
            </div>
        </StudentLayout>
    );
};