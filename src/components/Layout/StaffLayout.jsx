// StaffLayout.jsx
import { useState } from 'react';
import { StaffSidebar } from './EmployeeSidebar/StaffSidebar';
import { StaffTopNav } from './EmployeeTopnav/StaffTopNav';
import { Outlet } from 'react-router-dom';

export const StaffLayout = () => {
    const [isSidebarOpen, setIsSidebarOpen] = useState(false);
    const [activeRole, setActiveRole] = useState('Supervisor');

    return (
        <div className="flex h-screen bg-[#F8FAFC] font-sans overflow-hidden">
            <StaffSidebar 
                isOpen={isSidebarOpen} 
                onClose={() => setIsSidebarOpen(false)} 
                activeRole={activeRole}
                setActiveRole={setActiveRole} 
            />
            <div className="flex-1 flex flex-col h-screen overflow-hidden relative">
                <StaffTopNav 
                    onMenuClick={() => setIsSidebarOpen(true)} 
                    activeRole={activeRole} 
                />
                
               
                <div className="flex-1 overflow-y-auto">
                     <Outlet context={{ activeRole }} />
                </div>
            </div>
        </div>
    );
};