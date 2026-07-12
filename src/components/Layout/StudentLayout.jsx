import { useState } from 'react';
import { Sidebar } from './Sidebar';
import { TopNav } from './TopNav';
import { ErrorBoundary } from './ErrorBoundary'; // 🚀 1. Imported the Error Boundary

export const StudentLayout = ({ children }) => {
    const [isSidebarOpen, setIsSidebarOpen] = useState(false);

    return (
        <div className="min-h-screen bg-[#F0F4F8] flex font-sans overflow-hidden">
            {/* 1. Global Sidebar */}
            <Sidebar 
                isOpen={isSidebarOpen} 
                onClose={() => setIsSidebarOpen(false)} 
            />

            {/* 2. Main Content Column */}
            <div className="flex-1 flex flex-col h-screen overflow-hidden">
                
                {/* Global Top Navigation */}
                <TopNav onMenuClick={() => setIsSidebarOpen(true)} />
                
                {/* Page-Specific Content goes here */}
                <main className="flex-1 overflow-y-auto p-4 md:p-8">
                    <div className="max-w-7xl mx-auto w-full">
                        {/* 🚀 2. Wrapped children in the Quarantine Zone */}
                        <ErrorBoundary>
                            {children}
                        </ErrorBoundary>
                    </div>
                </main>
                
            </div>
        </div>
    );
};