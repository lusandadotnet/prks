import { ShieldCheck } from 'lucide-react';

export const Dashboard = () => {
    // Read the role we saved in local storage during the wizard!
    const userRole = localStorage.getItem('userRole') || 'Unknown';

    return (
        <div className="min-h-screen bg-[#F0F4F8] flex flex-col items-center justify-center font-sans">
            <div className="bg-white p-10 rounded-2xl shadow-xl text-center max-w-md w-full">
                <div className="bg-[#0A1B3F] w-16 h-16 rounded-full flex items-center justify-center mx-auto mb-6 shadow-lg">
                    <ShieldCheck className="w-8 h-8 text-[#F4C132]" />
                </div>
                <h1 className="text-3xl font-extrabold text-[#0A1B3F] mb-2">Success!</h1>
                <p className="text-gray-600 mb-6">You have officially made it to the secure dashboard.</p>
                
                <div className="bg-gray-50 border border-gray-200 rounded-lg p-4">
                    <p className="text-sm font-bold text-gray-500 uppercase tracking-wider mb-1">Detected Role</p>
                    <p className="text-xl font-black text-[#0A1B3F] uppercase">{userRole}</p>
                </div>
            </div>
        </div>
    );
};