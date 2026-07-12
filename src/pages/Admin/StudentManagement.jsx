import { useState } from 'react';
import { Search, Filter, Mail, Download, ShieldAlert, GraduationCap, ChevronRight, CheckCircle, Clock, XCircle } from 'lucide-react';
import { AdminSidebar } from '../../components/Layout/EmployeeSidebar/AdminSidebar'; 
import { AdminTopNav } from '../../components/Layout/EmployeeTopnav/AdminTopNav';
import { StudentDrawer } from '../../components/Layout/StudentDrawer';
// --- MOCK DATABASE ---
const mockStudents = [
    { id: 1, studentNumber: "s213456789", name: "Nkosingiphile Mthabela", email: "nkosiemthabela8@gmail.com", qual: "DIP-IT01", stage: "Ethics Review", supervisor: "Dr. A. Smith", status: "Active" },
    { id: 2, studentNumber: "s219004582", name: "Thabo Malatji", email: "thabo.malatji@mandela.ac.za", qual: "MENG-MECH", stage: "Proposal", supervisor: "Prof. K. Jones", status: "Pending" },
    { id: 3, studentNumber: "s220115693", name: "Zandile Mkhize", email: "zandile.m@mandela.ac.za", qual: "PHD-CS", stage: "Final Defense", supervisor: "Unassigned", status: "Active" },
    { id: 4, studentNumber: "s218847291", name: "Liam van der Merwe", email: "liam.v@mandela.ac.za", qual: "DIP-IT01", stage: "Research", supervisor: "Dr. A. Smith", status: "Suspended" },
    { id: 5, studentNumber: "s221998342", name: "Sarah Connor", email: "sarah.c@mandela.ac.za", qual: "MSC-DATA", stage: "Graduated", supervisor: "Dr. M. Patel", status: "Completed" },
];

export const StudentManagement = () => {
    // Layout State
    const [isSidebarOpen, setIsSidebarOpen] = useState(false);
    
    // Table State
    const [searchQuery, setSearchQuery] = useState("");
    const [statusFilter, setStatusFilter] = useState("All");

    // student drawer
    const [selectedStudent, setSelectedStudent] = useState(null);
    const [isDrawerOpen, setIsDrawerOpen] = useState(false);

    // --- FILTERING LOGIC ---
    const filteredStudents = mockStudents.filter(student => {
        const matchesSearch = 
            student.name.toLowerCase().includes(searchQuery.toLowerCase()) || 
            student.studentNumber.toLowerCase().includes(searchQuery.toLowerCase());
        const matchesStatus = statusFilter === "All" || student.status === statusFilter;
        return matchesSearch && matchesStatus;
    });

    const handleManageClick = (student) => {
    setSelectedStudent(student);
    setIsDrawerOpen(true);
    };

    const getStatusBadge = (status) => {
        switch (status) {
            case 'Active': return <span className="flex items-center text-xs font-bold text-green-700 bg-green-100 px-3 py-1 rounded-full"><CheckCircle className="w-3 h-3 mr-1" /> Active</span>;
            case 'Pending': return <span className="flex items-center text-xs font-bold text-yellow-700 bg-yellow-100 px-3 py-1 rounded-full"><Clock className="w-3 h-3 mr-1" /> Pending</span>;
            case 'Suspended': return <span className="flex items-center text-xs font-bold text-red-700 bg-red-100 px-3 py-1 rounded-full"><XCircle className="w-3 h-3 mr-1" /> Suspended</span>;
            case 'Completed': return <span className="flex items-center text-xs font-bold text-blue-700 bg-blue-100 px-3 py-1 rounded-full"><GraduationCap className="w-3 h-3 mr-1" /> Completed</span>;
            default: return null;
        }
    };

    return (
        // MAIN LAYOUT WRAPPER 
        <div className="flex h-screen bg-[#F8FAFC] font-sans">
            
            {/* Sidebar Component */}
            <AdminSidebar isOpen={isSidebarOpen} onClose={() => setIsSidebarOpen(false)} />

            {/* Main Content Column */}
            <div className="flex-1 flex flex-col overflow-hidden">
                
                {/* Top Navigation Component */}
                <AdminTopNav onMenuClick={() => setIsSidebarOpen(true)} />

                {/* Scrollable Page Content */}
                <main className="flex-1 overflow-y-auto p-4 md:p-8">
                    
                    {/* Header Section */}
                    <div className="max-w-[1400px] mx-auto mb-8 flex flex-col md:flex-row justify-between items-start md:items-center gap-4">
                        <div>
                            <h1 className="text-3xl font-black text-[#00000a] tracking-tight">Student Records</h1>
                            <p className="text-gray-500 font-medium mt-1">Manage postgraduate profiles, supervisors, and academic stages.</p>
                        </div>
                        <div className="flex space-x-3">
                            <button className="bg-white border border-gray-200 text-[#00000a] px-4 py-2.5 rounded-xl font-bold text-sm flex items-center shadow-sm hover:bg-gray-50 transition-colors">
                                <Download className="w-4 h-4 mr-2" />
                                Export Roster
                            </button>
                            <button className="bg-[#00000a] text-white px-5 py-2.5 rounded-xl font-bold text-sm shadow-md hover:bg-[#152542] transition-colors">
                                + Add Student Manually
                            </button>
                        </div>
                    </div>

                    {/* Controls Section (Search & Filter) */}
                    <div className="max-w-[1400px] mx-auto bg-white p-4 rounded-2xl shadow-sm border border-gray-100 mb-6 flex flex-col md:flex-row gap-4 justify-between items-center">
                        <div className="relative w-full md:w-96">
                            <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400 w-5 h-5" />
                            <input 
                                type="text" 
                                placeholder="Search by name or student number..." 
                                value={searchQuery}
                                onChange={(e) => setSearchQuery(e.target.value)}
                                className="w-full pl-10 pr-4 py-2.5 bg-[#F8FAFC] border border-gray-200 rounded-xl text-sm font-medium focus:outline-none focus:ring-2 focus:ring-[#F4C132] focus:border-transparent transition-all"
                            />
                        </div>
                        
                        <div className="flex items-center space-x-3 w-full md:w-auto">
                            <Filter className="text-gray-400 w-5 h-5" />
                            <select 
                                value={statusFilter}
                                onChange={(e) => setStatusFilter(e.target.value)}
                                className="bg-[#F8FAFC] border border-gray-200 text-[#00000a] text-sm font-bold rounded-xl px-4 py-2.5 focus:outline-none focus:ring-2 focus:ring-[#F4C132] cursor-pointer"
                            >
                                <option value="All">All Statuses</option>
                                <option value="Active">Active</option>
                                <option value="Pending">Pending</option>
                                <option value="Suspended">Suspended</option>
                                <option value="Completed">Completed</option>
                            </select>
                        </div>
                    </div>

                    {/* Data Table */}
                    <div className="max-w-[1400px] mx-auto bg-white rounded-3xl shadow-[0_8px_30px_rgb(0,0,0,0.04)] border border-gray-100 overflow-hidden">
                        <div className="overflow-x-auto">
                            <table className="w-full text-left border-collapse">
                                <thead>
                                    <tr className="bg-[#00000a] text-white text-xs uppercase tracking-widest">
                                        <th className="px-6 py-5 font-bold rounded-tl-3xl">Student Info</th>
                                        <th className="px-6 py-5 font-bold">Qualification</th>
                                        <th className="px-6 py-5 font-bold">Current Stage</th>
                                        <th className="px-6 py-5 font-bold">Supervisor</th>
                                        <th className="px-6 py-5 font-bold">Status</th>
                                        <th className="px-6 py-5 font-bold text-right rounded-tr-3xl">Actions</th>
                                    </tr>
                                </thead>
                                <tbody className="divide-y divide-gray-100">
                                    {filteredStudents.length > 0 ? (
                                        filteredStudents.map((student) => (
                                            <tr key={student.id} className="hover:bg-blue-50/50 transition-colors group">
                                                <td className="px-6 py-4">
                                                    <div className="flex items-center">
                                                        <div className="w-10 h-10 rounded-full bg-[#F4C132] text-[#00000a] flex items-center justify-center font-black text-sm shadow-sm mr-4 flex-shrink-0">
                                                            {student.name.charAt(0)}
                                                        </div>
                                                        <div>
                                                            <p className="text-sm font-extrabold text-[#00000a]">{student.name}</p>
                                                            <p className="text-xs text-gray-500 font-medium">{student.studentNumber}</p>
                                                        </div>
                                                    </div>
                                                </td>
                                                <td className="px-6 py-4">
                                                    <span className="text-xs font-bold text-gray-700 bg-gray-100 px-3 py-1.5 rounded-lg border border-gray-200">
                                                        {student.qual}
                                                    </span>
                                                </td>
                                                <td className="px-6 py-4">
                                                    <p className="text-sm font-bold text-[#00000a]">{student.stage}</p>
                                                </td>
                                                <td className="px-6 py-4">
                                                    {student.supervisor === "Unassigned" ? (
                                                        <span className="flex items-center text-xs font-bold text-red-600">
                                                            <ShieldAlert className="w-3 h-3 mr-1" /> Needs Assignment
                                                        </span>
                                                    ) : (
                                                        <p className="text-sm font-semibold text-gray-600">{student.supervisor}</p>
                                                    )}
                                                </td>
                                                <td className="px-6 py-4">
                                                    {getStatusBadge(student.status)}
                                                </td>
                                                <td className="px-6 py-4 text-right">
                                                   
                                                    <div className="flex items-center justify-end space-x-2">
                                                        <button className="p-2 text-gray-400 hover:text-blue-600 bg-white border border-gray-200 rounded-lg hover:shadow-sm transition-all" title="Email Student">
                                                            <Mail className="w-4 h-4" />
                                                        </button>
                                                        <button 
                                                        onClick={() => handleManageClick(student)}
                                                        className="px-4 py-2 bg-[#F4C132] hover:bg-[#d8a829] text-[#00000a] text-xs font-bold rounded-lg flex items-center shadow-sm transition-colors"
                                                    >
                                                        Manage <ChevronRight className="w-4 h-4 ml-1 -mr-1" />
                                                        </button>
                                                    </div>
                                                </td>
                                            </tr>
                                        ))
                                    ) : (
                                        <tr>
                                            <td colSpan="6" className="px-6 py-12 text-center text-gray-400 font-medium">
                                                No students found matching your criteria.
                                            </td>
                                        </tr>
                                    )}
                                </tbody>
                            </table>
                        </div>
                    </div>
                </main>
            </div>
            <StudentDrawer 
                isOpen={isDrawerOpen} 
                onClose={() => setIsDrawerOpen(false)} 
                student={selectedStudent} 
            />
        </div>
    );
};