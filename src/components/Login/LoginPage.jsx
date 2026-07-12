import { useEffect } from 'react';
import { Shield, ShieldCheck, BarChart, Info, Lock, GraduationCap } from 'lucide-react';
import { useMsal } from "@azure/msal-react";
import { loginRequest } from "../../auth/msalConfig";
import { useNavigate } from 'react-router-dom';

export const LoginPage = () => {
    const { instance, inProgress, accounts } = useMsal();
    const navigate = useNavigate();

  
   useEffect(() => {
    if (accounts.length > 0) {
        const activeAccount = accounts[0];
        instance.setActiveAccount(activeAccount);
        
        // Extract roles from the token, or default to an empty array
        const roles = activeAccount.idTokenClaims?.roles || [];
        const email = activeAccount.username?.toLowerCase() || "";
        
        console.log("Logged in email:", email);
        console.log("Roles found in token:", roles);

        // Define our logic
        const isStudentEmail = email.startsWith('s') && /\d/.test(email); 
        const isTestStudent = email === "nkosiemthabela8@gmail.com" || email.includes("teammate");

        
        const isAdmin = roles.includes("Admin") || email.includes("admin_test");

       if (roles.includes("Admin")) {
          navigate("/admin/dashboard");
        } 
        
        else if (roles.includes("Supervisor") || roles.includes("Evaluator")) {
            navigate("/staff/dashboard"); 
        } 
       
        else {
            navigate("/dashboard"); 
        }
    }
}, [accounts, instance, navigate]);

    const handleLogin = () => {
        if (inProgress === "none") {
            instance.loginRedirect(loginRequest).catch(e => {
                console.error("Redirect login failed:", e);
            });
        }
    };

    const isLoggingIn = inProgress !== "none";

    return (
        <div className="min-h-screen bg-[#F8FAFC] flex flex-col font-sans">
            
           
            <header className="w-full bg-white border-b border-gray-100 shadow-sm">
                <div className="max-w-[1400px] mx-auto flex justify-between items-center px-6 md:px-8 py-5">
                    <div className="flex items-center space-x-4">
                        <div className="bg-[#00000a] p-2.5 rounded-xl shadow-md">
                            <GraduationCap className="w-6 h-6 text-[#F4C132]" />
                        </div>
                        <div>
                            <h1 className="text-lg md:text-xl font-extrabold text-[#00000a] leading-tight tracking-wide">Postgraduate Portal</h1>
                            <p className="text-xs text-gray-500 font-medium tracking-wide mt-0.5">Nelson Mandela University</p>
                        </div>
                    </div>
                    <div className="hidden md:flex space-x-8 text-sm font-bold text-[#00000a]">
                        <a href="#" className="hover:text-blue-700 transition-colors">Portal Support</a>
                        <a href="#" className="hover:text-blue-700 transition-colors">University Home</a>
                    </div>
                </div>
            </header>

           
            <main className="flex-grow w-full max-w-[1400px] mx-auto px-4 md:px-8 flex flex-col justify-center py-12 relative">
                
                <div className="w-full flex flex-col lg:flex-row items-center justify-between gap-12 lg:gap-24 relative z-10">
                    
                 
                    <div className="w-full lg:w-[55%] space-y-8 animate-fade-in-up">
                        <div>
                            <span className="inline-block bg-[#F4C132] text-[#00000a] text-xs font-extrabold px-4 py-2 rounded-md mb-6 uppercase tracking-widest shadow-sm">
                                Secure Access
                            </span>
                            <h2 className="text-4xl lg:text-5xl font-black text-[#00000a] mb-6 leading-[1.15] tracking-tight">
                                Advanced Research & Record Management
                            </h2>
                            <p className="text-gray-600 text-base lg:text-lg leading-relaxed pr-4 font-medium">
                                Welcome to the centralized hub for postgraduate excellence at Nelson Mandela University. Access your research milestones, supervisor evaluations, and academic records through our unified secure portal.
                            </p>
                        </div>

                       
                        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 md:gap-6 pr-4">
                            <div className="bg-white border border-gray-100 p-6 rounded-2xl shadow-[0_8px_30px_rgb(0,0,0,0.04)] hover:-translate-y-1 transition-transform">
                                <div className="bg-blue-50 w-12 h-12 rounded-full flex items-center justify-center mb-4">
                                    <ShieldCheck className="w-6 h-6 text-blue-600" />
                                </div>
                                <h3 className="text-base font-extrabold text-[#00000a] mb-2">Identity Protection</h3>
                                <p className="text-sm text-gray-500 leading-relaxed font-medium">Multi-factor authentication via Microsoft Entra ID.</p>
                            </div>
                            <div className="bg-white border border-gray-100 p-6 rounded-2xl shadow-[0_8px_30px_rgb(0,0,0,0.04)] hover:-translate-y-1 transition-transform">
                                <div className="bg-[#F4C132]/10 w-12 h-12 rounded-full flex items-center justify-center mb-4">
                                    <BarChart className="w-6 h-6 text-[#8A6D1C]" />
                                </div>
                                <h3 className="text-base font-extrabold text-[#00000a] mb-2">Progress Tracking</h3>
                                <p className="text-sm text-gray-500 leading-relaxed font-medium">Real-time doctoral and master's analytics.</p>
                            </div>
                        </div>

                        
                        <div className="flex items-center space-x-4 border-t border-gray-200 pt-8 pr-4">
                            <div className="flex -space-x-3">
                                <img className="w-10 h-10 rounded-full border-2 border-[#F8FAFC]" src="https://i.pravatar.cc/100?img=1" alt="User" />
                                <img className="w-10 h-10 rounded-full border-2 border-[#F8FAFC]" src="https://i.pravatar.cc/100?img=2" alt="User" />
                                <img className="w-10 h-10 rounded-full border-2 border-[#F8FAFC]" src="https://i.pravatar.cc/100?img=3" alt="User" />
                            </div>
                            <p className="text-sm text-gray-500 font-medium">
                                Trusted by over <strong className="text-[#00000a]">4,500</strong> research candidates and supervisors.
                            </p>
                        </div>
                    </div>

              
                    <div className="w-full lg:w-[45%] flex justify-center lg:justify-end animate-fade-in-up" style={{ animationDelay: '100ms' }}>
                        <div className="bg-white w-full max-w-[480px] rounded-3xl shadow-[0_20px_50px_rgb(0,0,0,0.08)] overflow-hidden border border-gray-100 flex flex-col">
                            
                            <div className="p-8 md:p-12 flex-grow flex flex-col items-center text-center">
                                {/* Navy & Yellow Shield Icon */}
                                <div className="bg-[#00000a] p-4 rounded-2xl mb-6 shadow-md border border-gray-100">
                                    <Shield className="w-8 h-8 text-[#F4C132]" />
                                </div>
                                
                                <h3 className="text-2xl font-black text-[#00000a] mb-3 tracking-tight">Institutional Login</h3>
                                <p className="text-sm text-gray-500 mb-10 px-4 font-medium">
                                    Please sign in with your Nelson Mandela University credentials to continue.
                                </p>

                               
                                <button 
                                    onClick={handleLogin}
                                    disabled={isLoggingIn}
                                    className={`w-full py-4 px-6 rounded-xl transition-all flex items-center justify-center space-x-4 shadow-lg 
                                        ${isLoggingIn 
                                            ? 'bg-gray-400 cursor-not-allowed' 
                                            : 'bg-[#00000a] hover:bg-[#152542] hover:-translate-y-0.5 hover:shadow-xl text-white'}`}
                                >
                                    {!isLoggingIn && (
                                        <svg className="w-5 h-5 bg-white rounded-sm p-[1px]" viewBox="0 0 21 21" xmlns="http://www.w3.org/2000/svg">
                                            <rect x="1" y="1" width="9" height="9" fill="#f25022"/>
                                            <rect x="1" y="11" width="9" height="9" fill="#00a4ef"/>
                                            <rect x="11" y="1" width="9" height="9" fill="#7fba00"/>
                                            <rect x="11" y="11" width="9" height="9" fill="#ffb900"/>
                                        </svg>
                                    )}
                                    <span className="text-sm md:text-base font-bold tracking-wide">
                                        {isLoggingIn ? "Redirecting Securely..." : "Sign in with Microsoft Account"}
                                    </span>
                                </button>
                                
                                <div className="w-full flex items-center my-8">
                                    <div className="flex-grow border-t border-gray-200"></div>
                                    <span className="flex-shrink-0 px-4 text-[10px] md:text-xs tracking-widest text-gray-400 font-bold uppercase">Portal Security</span>
                                    <div className="flex-grow border-t border-gray-200"></div>
                                </div>

                                {/* Security Box matching prototype */}
                                <div className="bg-[#F8FAFC] p-5 rounded-xl flex items-start space-x-4 text-left w-full mb-8 border border-gray-100">
                                    <Info className="w-5 h-5 text-[#00000a] flex-shrink-0 mt-0.5" />
                                    <p className="text-xs text-gray-600 leading-relaxed font-medium">
                                        This system is for authorized use only. By logging in, you agree to NMU's Information Security Policy and Data Privacy regulations.
                                    </p>
                                </div>

                                <div className="flex flex-col space-y-3 text-xs md:text-sm mt-auto w-full">
                                    <a href="#" className="font-bold text-[#00000a] hover:underline transition-colors">Forgotten password?</a>
                                    <a href="#" className="text-gray-500 hover:text-[#00000a] transition-colors font-medium">Need help signing in?</a>
                                </div>
                            </div>
                            
                            {/* Card Footer */}
                            <div className="bg-[#00000a] p-5 text-center">
                                <p className="text-[10px] md:text-xs text-gray-400 font-semibold tracking-widest uppercase">
                                    © 2026 Nelson Mandela University • ICT Services
                                </p>
                            </div>

                        </div>
                    </div>

                </div>
            </main>

            {/* Bottom Footer - Clean White */}
            <footer className="w-full bg-white border-t border-gray-200 mt-auto">
                <div className="max-w-[1400px] mx-auto px-6 md:px-8 py-8 flex flex-col md:flex-row justify-between items-start md:items-center gap-6 md:gap-0">
                    <div className="flex items-start space-x-4 text-gray-500">
                        <Lock className="w-5 h-5 text-[#F4C132] flex-shrink-0 mt-0.5" />
                        <p className="text-xs md:text-sm max-w-xl leading-relaxed font-medium">
                            Secure Session Encryption (AES-256) is active. Your session will automatically expire after 20 minutes of inactivity to protect your research data.
                        </p>
                    </div>
                    <div className="flex space-x-8 md:space-x-16 text-xs md:text-sm font-bold text-[#00000a] uppercase tracking-wider">
                        <div>
                            <span className="block text-gray-400 mb-1 text-[10px] md:text-xs">Availability</span>
                            99.9% Uptime
                        </div>
                        <div>
                            <span className="block text-gray-400 mb-1 text-[10px] md:text-xs">Support</span>
                            24/7 Monitoring
                        </div>
                    </div>
                </div>
            </footer>
        </div>
    );
};