import { useState, useEffect } from 'react';
import { useMsal } from "@azure/msal-react";
import { fetchWithToken } from "../../services/apiClient"; 
import { useNavigate } from 'react-router-dom';
import { User, Mail, Hash, Phone, ChevronRight, ShieldCheck, Loader2, ShieldAlert } from 'lucide-react';
import { toast } from 'react-toastify';

export const ProfileWizard = () => {
    const { instance } = useMsal();
    const navigate = useNavigate();
    
    const [isLoading, setIsLoading] = useState(true);
    const [isSubmitting, setIsSubmitting] = useState(false);
    const [error, setError] = useState(null);
    const [profileData, setProfileData] = useState({
        studentNumber: '',
        fullNames: '',
        emailAddress: '',
        contactNumber: '',
        role: '', 
        faculty: '',             
        registeredProgram: ''    
    });

    useEffect(() => {
        const loadProfile = async () => {
            try {
                const response = await fetchWithToken(instance, '/api/v1/students/me/profile-sync');
                
                if (!response.ok) {
                    throw new Error("Failed to fetch profile from backend.");
                }
                
                const data = await response.json();
                
                setProfileData({
                    studentNumber: data.studentNumber || '',
                    fullNames: data.fullNames || '',
                    emailAddress: data.emailAddress || '',
                    contactNumber: data.contactNumber || '',
                    role: data.role || 'Student',
                    faculty: data.faculty || 'Unassigned',
                    registeredProgram: data.registeredProgram || 'Unassigned'
                });

                localStorage.setItem('userRole', data.role || 'Student');
                
            } catch (err) {
                console.error("Profile Sync Error:", err);
                setError("Could not securely connect to the university central database.");
            } finally {
                setIsLoading(false);
            }
        };

        loadProfile();
    }, [instance]);

    const handlePhoneChange = (e) => {
        setProfileData({
            ...profileData,
            contactNumber: e.target.value
        });
    };

    const handleSubmit = async (e) => {
        e.preventDefault();
        setIsSubmitting(true);
        setError(null); 
        
        try {
            const response = await fetchWithToken(instance, '/api/v1/students/me/contact', {
                method: 'PUT',
                headers: {
                    'Content-Type': 'application/json'
                },
                body: JSON.stringify({ 
                    contactNumber: profileData.contactNumber 
                })
            });
            
            if (!response.ok) {
                throw new Error("Failed to save profile updates.");
            }
            
           const result = await response.json();
            console.log("Server response:", result.message);

            // 🚀 THE FIX: Lock the shield in place so they never see this wizard again!
            localStorage.setItem('hasCompletedProfile', 'true');
            
            // 1. Trigger the beautiful custom toast!
            toast.success("Profile securely saved! Initializing workspace...", {
                style: {
                    backgroundColor: '#0A1B3F', // Your True Navy background
                    color: '#FFFFFF',           // Crisp white text
                    fontWeight: 'bold'
                },
                progressStyle: {
                    background: '#F4C132'       // The premium gold moving line!
                },
                icon: '🛡️'                      // Optional: Swaps the green checkmark for a shield
            
            });
            
            // 2. Wait 2.5 seconds for the toast's moving line to finish, then redirect
            setTimeout(() => {
                navigate('/dashboard'); 
            }, 2500);
            
        } catch (err) {
            console.error("Save Error:", err);
            setError("Could not save your updates. Please check your connection and try again.");
        } finally {
            setIsSubmitting(false);
        }
    };

    if (isLoading) {
        return (
            <div className="min-h-screen bg-[#F0F4F8] flex flex-col items-center justify-center font-sans">
                <Loader2 className="w-12 h-12 text-[#0A1B3F] animate-spin mb-4" />
                <p className="text-[#0A1B3F] font-medium tracking-wide">Syncing central records...</p>
            </div>
        );
    }

    return (
        <div className="min-h-screen bg-[#F0F4F8] flex flex-col items-center justify-center font-sans p-6">
            <div className="w-full max-w-2xl bg-white rounded-2xl shadow-[0_20px_50px_rgb(0,0,0,0.06)] overflow-hidden border border-gray-100">
                
                <div className="bg-[#0A1B3F] px-10 py-12 text-center relative overflow-hidden">
                    <div className="relative z-10 flex flex-col items-center">
                        <div className="bg-white/10 p-4 rounded-full mb-4 backdrop-blur-sm">
                            <ShieldCheck className="w-10 h-10 text-[#F4C132]" />
                        </div>

                        <div className="mb-4 inline-flex items-center space-x-2 bg-white/10 px-3 py-1 rounded-full border border-white/20">
                            <ShieldAlert className="w-4 h-4 text-[#F4C132]" />
                            <span className="text-xs font-bold text-white uppercase tracking-widest">
                                Assigned Role: {profileData.role}
                            </span>
                        </div>

                        <h2 className="text-3xl font-extrabold text-white tracking-tight mb-2">
                            Welcome to Research Analytics
                        </h2>
                        <p className="text-gray-400 text-base max-w-md mx-auto">
                            Please confirm your institutional registration details below to initialize your secure workspace.
                        </p>
                    </div>
                </div>

                <div className="p-10">
                    {error && (
                        <div className="bg-red-50 border-l-4 border-red-500 p-4 mb-8 rounded-r-md">
                            <p className="text-red-700 text-sm font-medium">{error}</p>
                        </div>
                    )}

                    <form onSubmit={handleSubmit} className="space-y-6">
                        
                        {/* 1. Identity Block */}
                        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                            <div className="space-y-2">
                                <label className="text-xs font-bold tracking-wider text-gray-500 uppercase">Student Number</label>
                                <div className="relative">
                                    <div className="absolute inset-y-0 left-0 pl-4 flex items-center pointer-events-none">
                                        <Hash className="h-5 w-5 text-gray-400" />
                                    </div>
                                    <input 
                                        type="text" 
                                        readOnly
                                        value={profileData.studentNumber}
                                        className="w-full pl-12 pr-4 py-3 bg-gray-50 border border-gray-200 text-gray-600 rounded-lg font-medium focus:outline-none cursor-not-allowed"
                                    />
                                </div>
                            </div>

                            <div className="space-y-2">
                                <label className="text-xs font-bold tracking-wider text-gray-500 uppercase">Full Names</label>
                                <div className="relative">
                                    <div className="absolute inset-y-0 left-0 pl-4 flex items-center pointer-events-none">
                                        <User className="h-5 w-5 text-gray-400" />
                                    </div>
                                    <input 
                                        type="text" 
                                        readOnly
                                        value={profileData.fullNames}
                                        className="w-full pl-12 pr-4 py-3 bg-gray-50 border border-gray-200 text-gray-600 rounded-lg font-medium focus:outline-none cursor-not-allowed"
                                    />
                                </div>
                            </div>
                        </div>

                        <div className="space-y-2">
                            <label className="text-xs font-bold tracking-wider text-gray-500 uppercase">University Email</label>
                            <div className="relative">
                                <div className="absolute inset-y-0 left-0 pl-4 flex items-center pointer-events-none">
                                    <Mail className="h-5 w-5 text-gray-400" />
                                </div>
                                <input 
                                    type="email" 
                                    readOnly
                                    value={profileData.emailAddress}
                                    className="w-full pl-12 pr-4 py-3 bg-gray-50 border border-gray-200 text-gray-600 rounded-lg font-medium focus:outline-none cursor-not-allowed"
                                />
                            </div>
                        </div>

                        {/* 2. Academic Profile Block */}
                        <div className="grid grid-cols-1 md:grid-cols-2 gap-6 border-t border-gray-100 pt-6 mt-2">
                            <div className="space-y-2">
                                <label className="text-xs font-bold tracking-wider text-gray-500 uppercase">Faculty</label>
                                <input 
                                    type="text" 
                                    readOnly
                                    value={profileData.faculty}
                                    className="w-full px-4 py-3 bg-gray-50 border border-gray-200 text-gray-600 rounded-lg font-medium focus:outline-none cursor-not-allowed"
                                />
                            </div>

                            <div className="space-y-2">
                                <label className="text-xs font-bold tracking-wider text-gray-500 uppercase">Registered Program</label>
                                <input 
                                    type="text" 
                                    readOnly
                                    value={profileData.registeredProgram}
                                    className="w-full px-4 py-3 bg-gray-50 border border-gray-200 text-gray-600 rounded-lg font-medium focus:outline-none cursor-not-allowed truncate"
                                    title={profileData.registeredProgram} 
                                />
                            </div>
                        </div>

                        {/* 3. Editable Contact Block */}
                        <div className="space-y-2 pt-4 border-t border-gray-100">
                            <div className="flex justify-between items-center">
                                <label className="text-xs font-bold tracking-wider text-[#0A1B3F] uppercase">Contact Number</label>
                                <span className="text-[10px] font-bold bg-[#F4C132]/20 text-[#8A6D1C] px-2 py-1 rounded tracking-wide uppercase">Editable</span>
                            </div>
                            <div className="relative">
                                <div className="absolute inset-y-0 left-0 pl-4 flex items-center pointer-events-none">
                                    <Phone className="h-5 w-5 text-[#0A1B3F]" />
                                </div>
                                <input 
                                    type="tel" 
                                    value={profileData.contactNumber}
                                    onChange={handlePhoneChange}
                                    required
                                    className="w-full pl-12 pr-4 py-3 bg-white border-2 border-gray-200 text-[#0A1B3F] rounded-lg font-bold transition-colors focus:border-[#0A1B3F] focus:outline-none hover:border-gray-300"
                                    placeholder="+27 00 000 0000"
                                />
                            </div>
                            <p className="text-xs text-gray-500 mt-1">Used for multi-factor authentication and urgent university notifications.</p>
                        </div>

                        {/* Submit Button */}
                        <div className="pt-8">
                            <button 
                                type="submit"
                                disabled={isSubmitting}
                                className={`w-full bg-[#0A1B3F] hover:bg-[#152542] text-white py-4 px-6 rounded-lg font-bold text-lg transition-all flex items-center justify-center space-x-3 shadow-lg hover:shadow-xl ${isSubmitting ? 'opacity-70 cursor-not-allowed' : ''}`}
                            >
                                {isSubmitting ? (
                                    <>
                                        <Loader2 className="w-6 h-6 animate-spin" />
                                        <span>Saving Profile...</span>
                                    </>
                                ) : (
                                    <>
                                        <span>Initialize Profile & Continue</span>
                                        <ChevronRight className="w-6 h-6" />
                                    </>
                                )}
                            </button>
                        </div>
                    </form>
                </div>
            </div>
        </div>
    );
};