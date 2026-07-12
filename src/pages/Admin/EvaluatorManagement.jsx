import { useState } from 'react';
import { Search, Filter, Mail, Download, ChevronRight, CheckCircle, Clock, AlertTriangle, ShieldCheck, Building, UserPlus } from 'lucide-react';
import { AdminSidebar } from '../../components/Layout/EmployeeSidebar/AdminSidebar'; 
import { AdminTopNav } from '../../components/Layout/EmployeeTopnav/AdminTopNav';
import { EvaluatorDrawer } from '../../components/Layout/EvaluatorDrawer';

// --- MOCK EVALUATOR DATABASE ---
const mockEvaluators = [
    { id: 'ev1', name: 'Dr. P. Naidoo', email: 'p.naidoo@mandela.ac.za', affiliation: 'Internal', department: 'Computer Science', activeReviews: 2, status: 'On Track' },
    { id: 'ev2', name: 'Prof. T. Baker', email: 'tbaker@uct.ac.za', affiliation: 'External', department: 'University of Cape Town', activeReviews: 1, status: 'Overdue' },
    { id: 'ev3', name: 'Dr. H. Venter', email: 'h.venter@mandela.ac.za', affiliation: 'Internal', department: 'Information Systems', activeReviews: 0, status: 'Available' },
    { id: 'ev4', name: 'Mr. S. Dlamini', email: 'sdlamini@aws.com', affiliation: 'External', department: 'AWS (Industry Expert)', activeReviews: 3, status: 'On Track' },
    { id: 'ev5', name: 'Prof. C. Miller', email: 'c.miller@mandela.ac.za', affiliation: 'Internal', department: 'Software Engineering', activeReviews: 1, status: 'Pending Acceptance' },
];

export const EvaluatorManagement = () => {
    // Layout State
    const [isSidebarOpen, setIsSidebarOpen] = useState(false);
    
    // Table State
    const [searchQuery, setSearchQuery] = useState("");
    const [affiliationFilter, setAffiliationFilter] = useState("All");

    const [selectedEvaluator, setSelectedEvaluator] = useState(null);
    const [isDrawerOpen, setIsDrawerOpen] = useState(false);

    const handleManageClick = (evaluator) => {
        setSelectedEvaluator(evaluator);
        setIsDrawerOpen(true);
    };

    // --- FILTERING LOGIC ---
    const filteredEvaluators = mockEvaluators.filter(evaluator => {
        const matchesSearch = 
            evaluator.name.toLowerCase().includes(searchQuery.toLowerCase()) || 
            evaluator.department.toLowerCase().includes(searchQuery.toLowerCase());
        const matchesAffiliation = affiliationFilter === "All" || evaluator.affiliation === affiliationFilter;
        return matchesSearch && matchesAffiliation;
    });

    // Helper for Status Badge
    const getStatusBadge = (status) => {
        switch (status) {
            case 'Available': return <span className="flex items-center text-xs font-bold text-gray-700 bg-gray-100 px-3 py-1 rounded-full"><CheckCircle className="w-3 h-3 mr-1" /> Available</span>;
            case 'On Track': return <span className="flex items-center text-xs font-bold text-green-700 bg-green-100 px-3 py-1 rounded-full"><Clock className="w-3 h-3 mr-1" /> On Track</span>;
            case 'Overdue': return <span className="flex items-center text-xs font-bold text-red-700 bg-red-100 px-3 py-1 rounded-full"><AlertTriangle className="w-3 h-3 mr-1" /> Overdue</span>;
            case 'Pending Acceptance': return <span className="flex items-center text-xs font-bold text-yellow-700 bg-yellow-100 px-3 py-1 rounded-full"><Clock className="w-3 h-3 mr-1" /> Pending</span>;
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
                            <h1 className="text-3xl font-black text-[#00000a] tracking-tight">Committee Evaluators</h1>
                            <p className="text-gray-500 font-medium mt-1">Manage internal and external reviewers for proposals and defenses.</p>
                        </div>
                        <div className="flex space-x-3">
                            <button className="bg-white border border-gray-200 text-[#00000a] px-4 py-2.5 rounded-xl font-bold text-sm flex items-center shadow-sm hover:bg-gray-50 transition-colors">
                                <Download className="w-4 h-4 mr-2" />
                                Export Directory
                            </button>
                            <button className="bg-[#00000a] text-white px-5 py-2.5 rounded-xl font-bold text-sm shadow-md hover:bg-[#152542] transition-colors flex items-center">
                                <UserPlus className="w-4 h-4 mr-2" />
                                Register External Evaluator
                            </button>
                        </div>
                    </div>

                    {/* Controls Section (Search & Filter) */}
                    <div className="max-w-[1400px] mx-auto bg-white p-4 rounded-2xl shadow-sm border border-gray-100 mb-6 flex flex-col md:flex-row gap-4 justify-between items-center">
                        <div className="relative w-full md:w-96">
                            <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400 w-5 h-5" />
                            <input 
                                type="text" 
                                placeholder="Search by name, university, or company..." 
                                value={searchQuery}
                                onChange={(e) => setSearchQuery(e.target.value)}
                                className="w-full pl-10 pr-4 py-2.5 bg-[#F8FAFC] border border-gray-200 rounded-xl text-sm font-medium focus:outline-none focus:ring-2 focus:ring-[#F4C132] focus:border-transparent transition-all"
                            />
                        </div>
                        
                        <div className="flex items-center space-x-3 w-full md:w-auto">
                            <Filter className="text-gray-400 w-5 h-5" />
                            <select 
                                value={affiliationFilter}
                                onChange={(e) => setAffiliationFilter(e.target.value)}
                                className="bg-[#F8FAFC] border border-gray-200 text-[#00000a] text-sm font-bold rounded-xl px-4 py-2.5 focus:outline-none focus:ring-2 focus:ring-[#F4C132] cursor-pointer"
                            >
                                <option value="All">All Affiliations</option>
                                <option value="Internal">Internal (NMU Staff)</option>
                                <option value="External">External (Industry/Other Uni)</option>
                            </select>
                        </div>
                    </div>

                    {/* Data Table */}
                    <div className="max-w-[1400px] mx-auto bg-white rounded-3xl shadow-[0_8px_30px_rgb(0,0,0,0.04)] border border-gray-100 overflow-hidden">
                        <div className="overflow-x-auto">
                            <table className="w-full text-left border-collapse">
                                <thead>
                                    <tr className="bg-[#00000a] text-white text-xs uppercase tracking-widest">
                                        <th className="px-6 py-5 font-bold rounded-tl-3xl">Evaluator Info</th>
                                        <th className="px-6 py-5 font-bold">Affiliation</th>
                                        <th className="px-6 py-5 font-bold">Active Reviews</th>
                                        <th className="px-6 py-5 font-bold">Status</th>
                                        <th className="px-6 py-5 font-bold text-right rounded-tr-3xl">Actions</th>
                                    </tr>
                                </thead>
                                <tbody className="divide-y divide-gray-100">
                                    {filteredEvaluators.length > 0 ? (
                                        filteredEvaluators.map((evaluator) => (
                                            <tr key={evaluator.id} className="hover:bg-blue-50/50 transition-colors group">
                                                
                                                {/* Column 1: Identity */}
                                                <td className="px-6 py-4">
                                                    <div className="flex items-center">
                                                        <div className="w-10 h-10 rounded-full bg-purple-100 text-purple-700 flex items-center justify-center font-bold text-sm shadow-sm mr-4 flex-shrink-0">
                                                            <ShieldCheck className="w-4 h-4" />
                                                        </div>
                                                        <div>
                                                            <p className="text-sm font-extrabold text-[#00000a]">{evaluator.name}</p>
                                                            <p className="text-xs text-purple-600 font-medium mt-0.5">{evaluator.email}</p>
                                                        </div>
                                                    </div>
                                                </td>

                                                {/* Column 2: Affiliation & Department */}
                                                <td className="px-6 py-4">
                                                    <div className="flex items-center gap-2 mb-1">
                                                        {evaluator.affiliation === 'Internal' ? (
                                                            <span className="text-[10px] font-black uppercase tracking-wider bg-blue-50 text-blue-700 px-2 py-0.5 rounded-md border border-blue-100">Internal</span>
                                                        ) : (
                                                            <span className="text-[10px] font-black uppercase tracking-wider bg-orange-50 text-orange-700 px-2 py-0.5 rounded-md border border-orange-100">External</span>
                                                        )}
                                                    </div>
                                                    <p className="text-xs text-gray-600 font-bold flex items-center mt-1">
                                                        <Building className="w-3 h-3 mr-1 text-gray-400" /> {evaluator.department}
                                                    </p>
                                                </td>

                                                {/* Column 3: Active Reviews */}
                                                <td className="px-6 py-4">
                                                    <div className="flex items-center gap-2">
                                                        <span className="text-sm font-black text-[#00000a]">{evaluator.activeReviews}</span>
                                                        <span className="text-xs text-gray-500 font-medium">pending documents</span>
                                                    </div>
                                                </td>

                                                {/* Column 4: Status */}
                                                <td className="px-6 py-4">
                                                    {getStatusBadge(evaluator.status)}
                                                </td>

                                                {/* Column 5: Actions */}
                                                <td className="px-6 py-4 text-right">
                                                    <div className="flex items-center justify-end space-x-2">
                                                        <button className="p-2 text-gray-400 hover:text-purple-600 bg-white border border-gray-200 rounded-lg hover:shadow-sm transition-all" title="Email Evaluator">
                                                            <Mail className="w-4 h-4" />
                                                        </button>
                                                        <button 
                                                        onClick={() => handleManageClick(evaluator)} // <--- Add this onClick
                                                        className="px-4 py-2 bg-white border border-gray-200 hover:border-[#F4C132] hover:bg-[#F4C132]/10 text-[#00000a] text-xs font-bold rounded-lg flex items-center shadow-sm transition-colors"
                                                    >
                                                        Manage <ChevronRight className="w-4 h-4 ml-1 -mr-1" />
                                                    </button>
                                                    </div>
                                                </td>
                                            </tr>
                                        ))
                                    ) : (
                                        <tr>
                                            <td colSpan="5" className="px-6 py-12 text-center text-gray-400 font-medium">
                                                No evaluators found matching your criteria.
                                            </td>
                                        </tr>
                                    )}
                                </tbody>
                            </table>
                        </div>
                    </div>
                </main>
            </div>
            <EvaluatorDrawer 
            isOpen={isDrawerOpen} 
            onClose={() => setIsDrawerOpen(false)} 
            evaluator={selectedEvaluator} 
        />
        </div>
    );
};