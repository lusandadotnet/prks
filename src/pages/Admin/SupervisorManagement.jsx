import { useState } from 'react';
import { Search, Filter, Mail, Download, Briefcase, ChevronRight, CheckCircle, XCircle, Clock, UserPlus, Users } from 'lucide-react';
import { AdminSidebar } from '../../components/Layout/EmployeeSidebar/AdminSidebar'; 
import { AdminTopNav } from '../../components/Layout/EmployeeTopnav/AdminTopNav';
import { SupervisorDrawer } from '../../components/Layout/SupervisorDrawer';
// --- MOCK SUPERVISOR DATABASE ---
const mockSupervisors = [
    { id: 'emp1', name: 'Dr. A. Smith', email: 'a.smith@mandela.ac.za', department: 'Software Engineering', role: 'Senior Lecturer', currentStudents: 3, maxCapacity: 5, status: 'Available' },
    { id: 'emp2', name: 'Prof. K. Jones', email: 'k.jones@mandela.ac.za', department: 'Information Systems', role: 'Professor', currentStudents: 5, maxCapacity: 5, status: 'At Capacity' },
    { id: 'emp3', name: 'Dr. M. Patel', email: 'm.patel@mandela.ac.za', department: 'Data Science', role: 'Lecturer', currentStudents: 1, maxCapacity: 4, status: 'Available' },
    { id: 'emp4', name: 'Dr. S. Ndlovu', email: 's.ndlovu@mandela.ac.za', department: 'Computer Science', role: 'Senior Lecturer', currentStudents: 0, maxCapacity: 3, status: 'On Leave' },
    { id: 'emp5', name: 'Prof. L. Van Wyk', email: 'l.vanwyk@mandela.ac.za', department: 'Cybersecurity', role: 'Associate Professor', currentStudents: 4, maxCapacity: 6, status: 'Available' },
];

export const SupervisorManagement = () => {
    // Layout State
    const [isSidebarOpen, setIsSidebarOpen] = useState(false);
    
    // Table State
    const [searchQuery, setSearchQuery] = useState("");
    const [statusFilter, setStatusFilter] = useState("All");

    //supervisor drawer
    const [selectedSupervisor, setSelectedSupervisor] = useState(null);
    const [isDrawerOpen, setIsDrawerOpen] = useState(false);

    const handleManageClick = (supervisor) => {
        setSelectedSupervisor(supervisor);
        setIsDrawerOpen(true);
    };
    // --- FILTERING LOGIC ---
    const filteredSupervisors = mockSupervisors.filter(supervisor => {
        const matchesSearch = 
            supervisor.name.toLowerCase().includes(searchQuery.toLowerCase()) || 
            supervisor.department.toLowerCase().includes(searchQuery.toLowerCase());
        const matchesStatus = statusFilter === "All" || supervisor.status === statusFilter;
        return matchesSearch && matchesStatus;
    });

    // Helper for Status Badge
    const getStatusBadge = (status) => {
        switch (status) {
            case 'Available': return <span className="flex items-center text-xs font-bold text-green-700 bg-green-100 px-3 py-1 rounded-full"><CheckCircle className="w-3 h-3 mr-1" /> Available</span>;
            case 'At Capacity': return <span className="flex items-center text-xs font-bold text-red-700 bg-red-100 px-3 py-1 rounded-full"><XCircle className="w-3 h-3 mr-1" /> Full</span>;
            case 'On Leave': return <span className="flex items-center text-xs font-bold text-gray-600 bg-gray-100 px-3 py-1 rounded-full"><Clock className="w-3 h-3 mr-1" /> On Leave</span>;
            default: return null;
        }
    };

    return (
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
                            <h1 className="text-3xl font-black text-[#00000a] tracking-tight">Academic Supervisors</h1>
                            <p className="text-gray-500 font-medium mt-1">Manage staff workload, capacities, and availability.</p>
                        </div>
                        <div className="flex space-x-3">
                            <button className="bg-white border border-gray-200 text-[#00000a] px-4 py-2.5 rounded-xl font-bold text-sm flex items-center shadow-sm hover:bg-gray-50 transition-colors">
                                <Download className="w-4 h-4 mr-2" />
                                Export Directory
                            </button>
                            <button className="bg-[#00000a] text-white px-5 py-2.5 rounded-xl font-bold text-sm shadow-md hover:bg-[#152542] transition-colors flex items-center">
                                <UserPlus className="w-4 h-4 mr-2" />
                                Add Staff Member
                            </button>
                        </div>
                    </div>

                    {/* Controls Section (Search & Filter) */}
                    <div className="max-w-[1400px] mx-auto bg-white p-4 rounded-2xl shadow-sm border border-gray-100 mb-6 flex flex-col md:flex-row gap-4 justify-between items-center">
                        <div className="relative w-full md:w-96">
                            <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400 w-5 h-5" />
                            <input 
                                type="text" 
                                placeholder="Search by name or department..." 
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
                                <option value="All">All Availabilities</option>
                                <option value="Available">Available</option>
                                <option value="At Capacity">At Capacity</option>
                                <option value="On Leave">On Leave</option>
                            </select>
                        </div>
                    </div>

                    {/* Data Table */}
                    <div className="max-w-[1400px] mx-auto bg-white rounded-3xl shadow-[0_8px_30px_rgb(0,0,0,0.04)] border border-gray-100 overflow-hidden">
                        <div className="overflow-x-auto">
                            <table className="w-full text-left border-collapse">
                                <thead>
                                    <tr className="bg-[#00000a] text-white text-xs uppercase tracking-widest">
                                        <th className="px-6 py-5 font-bold rounded-tl-3xl">Supervisor Info</th>
                                        <th className="px-6 py-5 font-bold">Department</th>
                                        <th className="px-6 py-5 font-bold w-48">Workload Capacity</th>
                                        <th className="px-6 py-5 font-bold">Status</th>
                                        <th className="px-6 py-5 font-bold text-right rounded-tr-3xl">Actions</th>
                                    </tr>
                                </thead>
                                <tbody className="divide-y divide-gray-100">
                                    {filteredSupervisors.length > 0 ? (
                                        filteredSupervisors.map((staff) => {
                                            
                                            // Calculate progress bar percentage
                                            const capacityPercentage = Math.round((staff.currentStudents / staff.maxCapacity) * 100);
                                            // Determine progress bar color based on how full they are
                                            const barColor = capacityPercentage >= 100 ? 'bg-red-500' : (capacityPercentage > 75 ? 'bg-yellow-400' : 'bg-green-500');

                                            return (
                                                <tr key={staff.id} className="hover:bg-blue-50/50 transition-colors group">
                                                    
                                                    {/* Column 1: Identity */}
                                                    <td className="px-6 py-4">
                                                        <div className="flex items-center">
                                                            <div className="w-10 h-10 rounded-full bg-blue-100 text-blue-700 flex items-center justify-center font-bold text-sm shadow-sm mr-4 flex-shrink-0">
                                                                <Briefcase className="w-4 h-4" />
                                                            </div>
                                                            <div>
                                                                <p className="text-sm font-extrabold text-[#00000a]">{staff.name}</p>
                                                                <p className="text-xs text-blue-600 font-medium mt-0.5">{staff.email}</p>
                                                            </div>
                                                        </div>
                                                    </td>

                                                    {/* Column 2: Department */}
                                                    <td className="px-6 py-4">
                                                        <p className="text-sm font-bold text-gray-700">{staff.department}</p>
                                                        <p className="text-xs text-gray-500 font-medium mt-0.5">{staff.role}</p>
                                                    </td>

                                                    {/* Column 3: Workload Capacity Bar */}
                                                    <td className="px-6 py-4 pr-10">
                                                        <div className="flex justify-between items-end mb-1.5">
                                                            <span className="text-xs font-bold text-gray-600 flex items-center">
                                                                <Users className="w-3 h-3 mr-1" /> {staff.currentStudents} / {staff.maxCapacity} Students
                                                            </span>
                                                            <span className="text-[10px] font-bold text-gray-400">{capacityPercentage}%</span>
                                                        </div>
                                                        <div className="w-full bg-gray-100 rounded-full h-2 overflow-hidden">
                                                            <div 
                                                                className={`${barColor} h-2 rounded-full transition-all duration-500 ease-out`} 
                                                                style={{ width: `${capacityPercentage}%` }}
                                                            />
                                                        </div>
                                                    </td>

                                                    {/* Column 4: Status */}
                                                    <td className="px-6 py-4">
                                                        {getStatusBadge(staff.status)}
                                                    </td>

                                                    {/* Column 5: Actions */}
                                                    <td className="px-6 py-4 text-right">
                                                        <div className="flex items-center justify-end space-x-2">
                                                            <button className="p-2 text-gray-400 hover:text-blue-600 bg-white border border-gray-200 rounded-lg hover:shadow-sm transition-all" title="Email Supervisor">
                                                                <Mail className="w-4 h-4" />
                                                            </button>
                                                            <button 
                                                            onClick={() => handleManageClick(staff)} // <--- Add this onClick
                                                            className="px-4 py-2 bg-white border border-gray-200 hover:border-[#F4C132] hover:bg-[#F4C132]/10 text-[#00000a] text-xs font-bold rounded-lg flex items-center shadow-sm transition-colors"
                                                        >
                                                            Manage <ChevronRight className="w-4 h-4 ml-1 -mr-1" />
                                                        </button>
                                                        </div>
                                                    </td>
                                                </tr>
                                            )
                                        })
                                    ) : (
                                        <tr>
                                            <td colSpan="5" className="px-6 py-12 text-center text-gray-400 font-medium">
                                                No staff members found matching your criteria.
                                            </td>
                                        </tr>
                                    )}
                                </tbody>
                            </table>
                        </div>
                    </div>
                </main>
            </div>
            <SupervisorDrawer 
            isOpen={isDrawerOpen} 
            onClose={() => setIsDrawerOpen(false)} 
            supervisor={selectedSupervisor} 
        />
        </div>
    );
};