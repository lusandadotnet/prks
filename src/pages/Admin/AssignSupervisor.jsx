import { useState, useEffect } from 'react';
import { 
    Search, Users, Briefcase, ShieldAlert, UserPlus, 
    ChevronRight, ArrowRight, CheckCircle, GraduationCap, Link
} from 'lucide-react';
import { toast } from 'react-toastify';
import { AdminSidebar } from '../../components/Layout/EmployeeSidebar/AdminSidebar'; 
import { AdminTopNav } from '../../components/Layout/EmployeeTopnav/AdminTopNav';

// --- MOCK DATABASE: UNASSIGNED STUDENTS ---
const initialUnassignedStudents = [
    { id: 's1', studentNumber: "s220115693", name: "Zandile Mkhize", qual: "PHD-CS", stage: "Proposal" },
    { id: 's2', studentNumber: "s219984723", name: "Sarah Connor", qual: "MSC-DATA", stage: "Ethics Review" },
    { id: 's3', studentNumber: "s223441298", name: "David Miller", qual: "DIP-IT01", stage: "Proposal" },
    { id: 's4', studentNumber: "s218847291", name: "Liam van der Merwe", qual: "MENG-MECH", stage: "Proposal" },
];

// --- MOCK DATABASE: AVAILABLE SUPERVISORS ---
const initialSupervisors = [
    { id: 'emp1', name: 'Dr. A. Smith', department: 'Software Engineering', currentStudents: 3, maxCapacity: 5 },
    { id: 'emp2', name: 'Prof. K. Jones', department: 'Information Systems', currentStudents: 5, maxCapacity: 5 }, // At capacity!
    { id: 'emp3', name: 'Dr. M. Patel', department: 'Data Science', currentStudents: 1, maxCapacity: 4 },
    { id: 'emp4', name: 'Prof. L. Van Wyk', department: 'Cybersecurity', currentStudents: 4, maxCapacity: 6 },
];

export const AssignSupervisor = () => {
    // Layout State
    const [isSidebarOpen, setIsSidebarOpen] = useState(false);
    
    // Data State (So we can remove students from the list after assigning them)
    const [unassignedStudents, setUnassignedStudents] = useState(initialUnassignedStudents);
    const [supervisors, setSupervisors] = useState(initialSupervisors);

    // Selection State
    const [selectedStudentId, setSelectedStudentId] = useState(null);
    const [selectedSupervisorId, setSelectedSupervisorId] = useState(null);

    // Search State
    const [studentSearch, setStudentSearch] = useState('');
    const [staffSearch, setStaffSearch] = useState('');

    // --- FILTERING LOGIC ---
    const filteredStudents = unassignedStudents.filter(s => 
        s.name.toLowerCase().includes(studentSearch.toLowerCase()) || 
        s.studentNumber.toLowerCase().includes(studentSearch.toLowerCase())
    );

    const filteredSupervisors = supervisors.filter(s => 
        s.name.toLowerCase().includes(staffSearch.toLowerCase()) ||
        s.department.toLowerCase().includes(staffSearch.toLowerCase())
    );

    // --- ASSIGNMENT HANDLER ---
    const handleAssign = () => {
        if (!selectedStudentId || !selectedSupervisorId) return;

        const student = unassignedStudents.find(s => s.id === selectedStudentId);
        const supervisor = supervisors.find(s => s.id === selectedSupervisorId);

        if (supervisor.currentStudents >= supervisor.maxCapacity) {
            toast.error(`${supervisor.name} is already at maximum capacity!`);
            return;
        }

        // 1. Show Success Message
        toast.success(`${student.name} successfully assigned to ${supervisor.name}!`);

        // 2. Remove student from the unassigned list
        setUnassignedStudents(prev => prev.filter(s => s.id !== selectedStudentId));

        // 3. Increment supervisor's student count
        setSupervisors(prev => prev.map(s => 
            s.id === selectedSupervisorId 
            ? { ...s, currentStudents: s.currentStudents + 1 } 
            : s
        ));

        // 4. Reset selections
        setSelectedStudentId(null);
        setSelectedSupervisorId(null);
    };

    return (
        <div className="flex h-screen bg-[#F8FAFC] font-sans">
            
            {/* Sidebar Component */}
            <AdminSidebar isOpen={isSidebarOpen} onClose={() => setIsSidebarOpen(false)} />

            {/* Main Content Column */}
            <div className="flex-1 flex flex-col overflow-hidden relative">
                
                {/* Top Navigation Component */}
                <AdminTopNav onMenuClick={() => setIsSidebarOpen(true)} />

                {/* Scrollable Page Content */}
                <main className="flex-1 overflow-y-auto p-4 md:p-8 flex flex-col">
                    
                    {/* Header Section */}
                    <div className="max-w-[1400px] mx-auto w-full mb-6">
                        <h1 className="text-3xl font-black text-[#00000a] tracking-tight">Assignment Matchmaker</h1>
                        <p className="text-gray-500 font-medium mt-1">Rapidly link pending students to available academic staff.</p>
                    </div>

                    {/* --- SPLIT SCREEN DASHBOARD --- */}
                    <div className="max-w-[1400px] mx-auto w-full flex-1 grid grid-cols-1 lg:grid-cols-2 gap-8 min-h-0 pb-20">
                        
                        {/* LEFT COLUMN: Unassigned Students */}
                        <div className="bg-white rounded-3xl shadow-[0_8px_30px_rgb(0,0,0,0.04)] border border-gray-100 flex flex-col overflow-hidden">
                            <div className="p-6 border-b border-gray-100 bg-gray-50/50">
                                <h2 className="text-lg font-black text-[#00000a] flex items-center mb-4">
                                    <ShieldAlert className="w-5 h-5 text-red-500 mr-2" /> 
                                    Pending Students ({unassignedStudents.length})
                                </h2>
                                <div className="relative">
                                    <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400 w-5 h-5" />
                                    <input 
                                        type="text" 
                                        placeholder="Search pending students..." 
                                        value={studentSearch}
                                        onChange={(e) => setStudentSearch(e.target.value)}
                                        className="w-full pl-10 pr-4 py-2.5 bg-white border border-gray-200 rounded-xl text-sm font-medium focus:outline-none focus:ring-2 focus:ring-[#F4C132]"
                                    />
                                </div>
                            </div>

                            <div className="flex-1 overflow-y-auto p-4 space-y-3 custom-scrollbar">
                                {filteredStudents.length === 0 ? (
                                    <div className="text-center py-12 text-gray-400">
                                        <CheckCircle className="w-12 h-12 mx-auto mb-3 text-green-200" />
                                        <p className="font-medium text-gray-500">All caught up!</p>
                                        <p className="text-sm">No pending students require assignment.</p>
                                    </div>
                                ) : (
                                    filteredStudents.map(student => (
                                        <div 
                                            key={student.id}
                                            onClick={() => setSelectedStudentId(student.id)}
                                            className={`p-4 rounded-2xl border-2 cursor-pointer transition-all ${
                                                selectedStudentId === student.id 
                                                ? 'border-[#00000a] bg-[#00000a]/5 shadow-md' 
                                                : 'border-gray-100 hover:border-gray-300 hover:shadow-sm'
                                            }`}
                                        >
                                            <div className="flex items-center gap-4">
                                                <div className={`w-10 h-10 rounded-full flex items-center justify-center font-bold text-sm ${selectedStudentId === student.id ? 'bg-[#00000a] text-[#F4C132]' : 'bg-[#F4C132] text-[#00000a]'}`}>
                                                    {student.name.charAt(0)}
                                                </div>
                                                <div className="flex-1">
                                                    <p className="font-bold text-[#00000a]">{student.name}</p>
                                                    <p className="text-xs text-gray-500 mt-0.5">{student.studentNumber} • {student.qual}</p>
                                                </div>
                                                {selectedStudentId === student.id && (
                                                    <CheckCircle className="w-5 h-5 text-[#00000a]" />
                                                )}
                                            </div>
                                        </div>
                                    ))
                                )}
                            </div>
                        </div>

                        {/* RIGHT COLUMN: Available Supervisors */}
                        <div className="bg-white rounded-3xl shadow-[0_8px_30px_rgb(0,0,0,0.04)] border border-gray-100 flex flex-col overflow-hidden relative">
                            
                            {/* Disabled Overlay if no student is selected */}
                            {!selectedStudentId && (
                                <div className="absolute inset-0 bg-white/60 backdrop-blur-[1px] z-10 flex flex-col items-center justify-center text-center p-6">
                                    <div className="bg-white p-4 rounded-full shadow-lg mb-4">
                                        <UserPlus className="w-8 h-8 text-gray-300" />
                                    </div>
                                    <h3 className="text-lg font-bold text-[#00000a]">Select a Student First</h3>
                                    <p className="text-sm text-gray-500 mt-2 max-w-xs">Click on a pending student from the left panel to browse available supervisors for them.</p>
                                </div>
                            )}

                            <div className="p-6 border-b border-gray-100 bg-gray-50/50">
                                <h2 className="text-lg font-black text-[#00000a] flex items-center mb-4">
                                    <Briefcase className="w-5 h-5 text-blue-600 mr-2" /> 
                                    Staff Directory
                                </h2>
                                <div className="relative">
                                    <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400 w-5 h-5" />
                                    <input 
                                        type="text" 
                                        placeholder="Search by name or department..." 
                                        value={staffSearch}
                                        onChange={(e) => setStaffSearch(e.target.value)}
                                        className="w-full pl-10 pr-4 py-2.5 bg-white border border-gray-200 rounded-xl text-sm font-medium focus:outline-none focus:ring-2 focus:ring-[#F4C132]"
                                        disabled={!selectedStudentId}
                                    />
                                </div>
                            </div>

                            <div className="flex-1 overflow-y-auto p-4 space-y-3 custom-scrollbar">
                                {filteredSupervisors.map(staff => {
                                    const isAtCapacity = staff.currentStudents >= staff.maxCapacity;
                                    const isSelected = selectedSupervisorId === staff.id;
                                    const capacityPercentage = Math.round((staff.currentStudents / staff.maxCapacity) * 100);
                                    
                                    return (
                                        <div 
                                            key={staff.id}
                                            onClick={() => !isAtCapacity && setSelectedSupervisorId(staff.id)}
                                            className={`p-4 rounded-2xl border-2 transition-all ${
                                                isAtCapacity 
                                                ? 'border-gray-100 bg-gray-50 opacity-60 cursor-not-allowed' 
                                                : isSelected
                                                    ? 'border-[#F4C132] bg-[#F4C132]/10 cursor-pointer shadow-md'
                                                    : 'border-gray-100 cursor-pointer hover:border-[#F4C132]/50 hover:shadow-sm'
                                            }`}
                                        >
                                            <div className="flex justify-between items-start mb-3">
                                                <div>
                                                    <p className="font-bold text-[#00000a]">{staff.name}</p>
                                                    <p className="text-xs text-gray-500 mt-0.5">{staff.department}</p>
                                                </div>
                                                {isAtCapacity ? (
                                                    <span className="text-[10px] font-bold uppercase tracking-wider bg-red-100 text-red-700 px-2 py-1 rounded-md">Full</span>
                                                ) : isSelected ? (
                                                    <CheckCircle className="w-5 h-5 text-[#d8a829]" />
                                                ) : null}
                                            </div>
                                            
                                            {/* Mini Capacity Bar */}
                                            <div>
                                                <div className="flex justify-between items-end mb-1">
                                                    <span className="text-[10px] font-bold text-gray-500 uppercase">Workload</span>
                                                    <span className="text-xs font-bold text-[#00000a]">{staff.currentStudents} / {staff.maxCapacity}</span>
                                                </div>
                                                <div className="w-full bg-gray-200 rounded-full h-1.5 overflow-hidden">
                                                    <div 
                                                        className={`h-1.5 rounded-full ${isAtCapacity ? 'bg-red-500' : capacityPercentage > 75 ? 'bg-yellow-400' : 'bg-green-500'}`} 
                                                        style={{ width: `${capacityPercentage}%` }}
                                                    />
                                                </div>
                                            </div>
                                        </div>
                                    )
                                })}
                            </div>
                        </div>

                    </div>
                </main>

                {/* --- STICKY ASSIGNMENT ACTION BAR --- */}
                {/* This floats at the bottom of the screen, sliding up when both are selected */}
                <div className={`absolute bottom-0 left-0 right-0 bg-white border-t border-gray-200 p-4 md:p-6 shadow-[0_-10px_40px_rgba(0,0,0,0.1)] transform transition-transform duration-500 ease-in-out ${
                    (selectedStudentId && selectedSupervisorId) ? 'translate-y-0' : 'translate-y-full'
                }`}>
                    <div className="max-w-[1400px] mx-auto flex flex-col md:flex-row items-center justify-between gap-4">
                        
                        <div className="flex items-center gap-4 flex-1">
                            <div className="text-right flex-1">
                                <p className="text-xs text-gray-500 font-bold uppercase tracking-wider">Student</p>
                                <p className="font-black text-[#00000a] truncate">
                                    {selectedStudentId ? unassignedStudents.find(s => s.id === selectedStudentId)?.name : ''}
                                </p>
                            </div>
                            
                            <div className="w-10 h-10 rounded-full bg-gray-100 flex items-center justify-center flex-shrink-0">
                                <Link className="w-5 h-5 text-gray-400" />
                            </div>
                            
                            <div className="flex-1">
                                <p className="text-xs text-gray-500 font-bold uppercase tracking-wider">Supervisor</p>
                                <p className="font-black text-[#00000a] truncate">
                                    {selectedSupervisorId ? supervisors.find(s => s.id === selectedSupervisorId)?.name : ''}
                                </p>
                            </div>
                        </div>

                        <button 
                            onClick={handleAssign}
                            className="w-full md:w-auto px-8 py-3.5 bg-[#F4C132] hover:bg-[#d8a829] text-[#00000a] text-sm font-black uppercase tracking-wider rounded-xl flex items-center justify-center shadow-lg transition-all hover:scale-105"
                        >
                            Confirm Assignment <ArrowRight className="w-4 h-4 ml-2" />
                        </button>

                    </div>
                </div>

            </div>
        </div>
    );
};