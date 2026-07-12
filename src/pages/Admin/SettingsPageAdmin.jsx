import { useState } from 'react';
import { 
    Save, Bell, Shield, Database, LayoutDashboard, 
    ToggleLeft, ToggleRight, RefreshCw, Server, 
    CalendarDays, Mail, Lock, AlertTriangle, History, 
    Search, FileText
} from 'lucide-react';
import { toast } from 'react-toastify';
import { AdminSidebar } from '../../components/Layout/EmployeeSidebar/AdminSidebar'; 
import { AdminTopNav } from '../../components/Layout/EmployeeTopnav/AdminTopNav';

// --- MOCK AUDIT LOG DATABASE ---
const mockAuditLogs = [
    { id: 1, user: "admin_test (You)", role: "Admin", action: "Assigned Supervisor Dr. M. Patel to student s220115693", timestamp: "Today, 15:45", type: "System Update" },
    { id: 2, user: "Dr. A. Smith", role: "Supervisor", action: "Downloaded REC-H Ethics form for student s213456789", timestamp: "Today, 14:20", type: "Document Access" },
    { id: 3, user: "Zandile Mkhize", role: "Student", action: "Logged into system via Azure AD", timestamp: "Today, 09:15", type: "Authentication" },
    { id: 4, user: "admin_test (You)", role: "Admin", action: "Suspended account access for student s218847291", timestamp: "Yesterday, 16:30", type: "Security" },
    { id: 5, user: "Prof. K. Jones", role: "Supervisor", action: "Approved Proposal Stage for student s219004582", timestamp: "Yesterday, 11:10", type: "Stage Override" },
    { id: 6, user: "Liam van der Merwe", role: "Student", action: "Uploaded revised Final Defense presentation", timestamp: "Yesterday, 08:45", type: "Submission" },
];

export const SettingsPageAdmin = () => {
    // Layout State
    const [isSidebarOpen, setIsSidebarOpen] = useState(false);
    
    // Settings Navigation State
    const [activeTab, setActiveTab] = useState('general');
    const [logSearch, setLogSearch] = useState('');

    // Mock Form States
    const [academicYear, setAcademicYear] = useState('2026');
    const [registrationOpen, setRegistrationOpen] = useState(true);
    
    // 👇 NEW STATE: Archive / Read-Only Mode
    const [isArchived, setIsArchived] = useState(false);

    const [emailAlerts, setEmailAlerts] = useState({
        stageChange: true,
        overdueReviews: true,
        newRegistrations: false
    });
    const [isSyncing, setIsSyncing] = useState(false);

    // --- SAVE HANDLERS ---
    const handleSaveGeneral = () => {
        toast.success('General academic settings updated successfully.');
    };

    const handleSaveNotifications = () => {
        toast.success('Automated email preferences saved.');
    };

    const handleArchiveToggle = () => {
        const newState = !isArchived;
        setIsArchived(newState);
        if (newState) {
            toast.error('System Locked: Students are now in Read-Only Mode.');
        } else {
            toast.success('System Unlocked: Students can now submit documents.');
        }
    };

    const handleAzureSync = () => {
        setIsSyncing(true);
        setTimeout(() => {
            setIsSyncing(false);
            toast.success('Azure Active Directory roles synced successfully!');
        }, 1500);
    };

    // Filter Logs
    const filteredLogs = mockAuditLogs.filter(log => 
        log.user.toLowerCase().includes(logSearch.toLowerCase()) || 
        log.action.toLowerCase().includes(logSearch.toLowerCase())
    );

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
                    <div className="max-w-[1200px] mx-auto mb-8">
                        <h1 className="text-3xl font-black text-[#00000a] tracking-tight">System Configuration</h1>
                        <p className="text-gray-500 font-medium mt-1">Manage global application settings, security, and monitor system activity.</p>
                    </div>

                    {/* --- SETTINGS LAYOUT --- */}
                    <div className="max-w-[1200px] mx-auto flex flex-col lg:flex-row gap-8">
                        
                        {/* Left Column: Settings Navigation */}
                        <div className="w-full lg:w-64 flex-shrink-0 space-y-2">
                            <button 
                                onClick={() => setActiveTab('general')}
                                className={`w-full flex items-center px-4 py-3 rounded-xl font-bold text-sm transition-all ${
                                    activeTab === 'general' ? 'bg-[#00000a] text-white shadow-md' : 'text-gray-600 hover:bg-white hover:shadow-sm'
                                }`}
                            >
                                <LayoutDashboard className="w-5 h-5 mr-3" /> General Setup
                            </button>
                            <button 
                                onClick={() => setActiveTab('notifications')}
                                className={`w-full flex items-center px-4 py-3 rounded-xl font-bold text-sm transition-all ${
                                    activeTab === 'notifications' ? 'bg-[#00000a] text-white shadow-md' : 'text-gray-600 hover:bg-white hover:shadow-sm'
                                }`}
                            >
                                <Bell className="w-5 h-5 mr-3" /> Notifications
                            </button>
                            <button 
                                onClick={() => setActiveTab('security')}
                                className={`w-full flex items-center px-4 py-3 rounded-xl font-bold text-sm transition-all ${
                                    activeTab === 'security' ? 'bg-[#00000a] text-white shadow-md' : 'text-gray-600 hover:bg-white hover:shadow-sm'
                                }`}
                            >
                                <Shield className="w-5 h-5 mr-3" /> Security & Auth
                            </button>
                            <button 
                                onClick={() => setActiveTab('audit')}
                                className={`w-full flex items-center px-4 py-3 rounded-xl font-bold text-sm transition-all ${
                                    activeTab === 'audit' ? 'bg-[#00000a] text-white shadow-md' : 'text-gray-600 hover:bg-white hover:shadow-sm'
                                }`}
                            >
                                <History className="w-5 h-5 mr-3" /> Audit Logs
                            </button>
                            <button 
                                onClick={() => setActiveTab('database')}
                                className={`w-full flex items-center px-4 py-3 rounded-xl font-bold text-sm transition-all ${
                                    activeTab === 'database' ? 'bg-[#00000a] text-white shadow-md' : 'text-gray-600 hover:bg-white hover:shadow-sm'
                                }`}
                            >
                                <Database className="w-5 h-5 mr-3" /> Maintenance
                            </button>
                        </div>

                        {/* Right Column: Active Settings Panel */}
                        <div className="flex-1 bg-white rounded-3xl shadow-[0_8px_30px_rgb(0,0,0,0.04)] border border-gray-100 overflow-hidden min-h-[600px]">
                            
                            {/* TAB 1: GENERAL & ARCHIVE */}
                            {activeTab === 'general' && (
                                <div className="p-8 animate-in fade-in duration-300">
                                    <div className="flex items-center gap-3 mb-8 pb-4 border-b border-gray-100">
                                        <div className="p-2.5 bg-blue-50 text-blue-600 rounded-lg">
                                            <CalendarDays className="w-6 h-6" />
                                        </div>
                                        <div>
                                            <h2 className="text-xl font-black text-[#00000a]">Academic Configuration</h2>
                                            <p className="text-sm text-gray-500 font-medium">Set current cycle and system-wide behaviors.</p>
                                        </div>
                                    </div>

                                    <div className="space-y-6 max-w-2xl">
                                        <div>
                                            <label className="block text-sm font-bold text-gray-700 mb-2">Current Academic Year</label>
                                            <select 
                                                value={academicYear}
                                                onChange={(e) => setAcademicYear(e.target.value)}
                                                className="w-full bg-[#F8FAFC] border border-gray-200 text-[#00000a] text-sm font-bold rounded-xl px-4 py-3 focus:outline-none focus:ring-2 focus:ring-[#F4C132]"
                                            >
                                                <option value="2025">2025</option>
                                                <option value="2026">2026</option>
                                                <option value="2027">2027</option>
                                            </select>
                                        </div>

                                        <div className="bg-gray-50 p-5 rounded-2xl flex items-center justify-between border border-gray-100">
                                            <div>
                                                <p className="font-bold text-[#00000a]">Postgraduate Registrations</p>
                                                <p className="text-xs text-gray-500 mt-1">Allow new students to initiate profiles via the student portal.</p>
                                            </div>
                                            <button onClick={() => setRegistrationOpen(!registrationOpen)} className="text-[#00000a]">
                                                {registrationOpen ? <ToggleRight className="w-10 h-10 text-green-500" /> : <ToggleLeft className="w-10 h-10 text-gray-300" />}
                                            </button>
                                        </div>

                                        {/* 👇 NEW ARCHIVE TOGGLE SECTION 👇 */}
                                        <div className={`p-5 rounded-2xl flex flex-col sm:flex-row items-start sm:items-center justify-between border-2 transition-colors ${isArchived ? 'bg-orange-50 border-orange-200' : 'bg-white border-gray-200'}`}>
                                            <div className="pr-4">
                                                <p className={`font-black flex items-center ${isArchived ? 'text-orange-900' : 'text-[#00000a]'}`}>
                                                    {isArchived && <AlertTriangle className="w-4 h-4 mr-2" />} 
                                                    Archive Academic Year (Read-Only)
                                                </p>
                                                <p className={`text-xs mt-1 ${isArchived ? 'text-orange-800' : 'text-gray-500'}`}>
                                                    Lock the system for the year. This completely blocks students from submitting documents or making changes. They will only have read-only access to their history.
                                                </p>
                                            </div>
                                            <button onClick={handleArchiveToggle} className="mt-4 sm:mt-0">
                                                {isArchived ? <ToggleRight className="w-12 h-12 text-orange-600" /> : <ToggleLeft className="w-12 h-12 text-gray-300" />}
                                            </button>
                                        </div>

                                        <div className="pt-6">
                                            <button onClick={handleSaveGeneral} className="px-6 py-3 bg-[#F4C132] hover:bg-[#d8a829] text-[#00000a] text-sm font-bold rounded-xl flex items-center shadow-md transition-colors">
                                                <Save className="w-4 h-4 mr-2" /> Save Academic Settings
                                            </button>
                                        </div>
                                    </div>
                                </div>
                            )}

                            {/* TAB 2: NOTIFICATIONS (Remains Unchanged) */}
                            {activeTab === 'notifications' && (
                                <div className="p-8 animate-in fade-in duration-300">
                                    <div className="flex items-center gap-3 mb-8 pb-4 border-b border-gray-100">
                                        <div className="p-2.5 bg-yellow-50 text-yellow-600 rounded-lg">
                                            <Mail className="w-6 h-6" />
                                        </div>
                                        <div>
                                            <h2 className="text-xl font-black text-[#00000a]">Automated Triggers</h2>
                                            <p className="text-sm text-gray-500 font-medium">Control which system events send emails to students and staff.</p>
                                        </div>
                                    </div>

                                    <div className="space-y-4 max-w-2xl">
                                        <div className="p-5 rounded-2xl flex items-center justify-between border border-gray-100 hover:border-gray-200 transition-colors">
                                            <div>
                                                <p className="font-bold text-[#00000a]">Academic Stage Advancements</p>
                                                <p className="text-xs text-gray-500 mt-1">Email students and supervisors when a stage (e.g., Proposal to Ethics) is approved.</p>
                                            </div>
                                            <button onClick={() => setEmailAlerts({...emailAlerts, stageChange: !emailAlerts.stageChange})}>
                                                {emailAlerts.stageChange ? <ToggleRight className="w-10 h-10 text-green-500" /> : <ToggleLeft className="w-10 h-10 text-gray-300" />}
                                            </button>
                                        </div>

                                        <div className="p-5 rounded-2xl flex items-center justify-between border border-gray-100 hover:border-gray-200 transition-colors">
                                            <div>
                                                <p className="font-bold text-[#00000a]">Overdue Evaluator Nudges</p>
                                                <p className="text-xs text-gray-500 mt-1">Automatically email evaluators if a document review passes the 14-day SLA.</p>
                                            </div>
                                            <button onClick={() => setEmailAlerts({...emailAlerts, overdueReviews: !emailAlerts.overdueReviews})}>
                                                {emailAlerts.overdueReviews ? <ToggleRight className="w-10 h-10 text-green-500" /> : <ToggleLeft className="w-10 h-10 text-gray-300" />}
                                            </button>
                                        </div>

                                        <div className="pt-6">
                                            <button onClick={handleSaveNotifications} className="px-6 py-3 bg-[#00000a] hover:bg-black text-white text-sm font-bold rounded-xl flex items-center shadow-md transition-colors">
                                                <Save className="w-4 h-4 mr-2" /> Save Notification Rules
                                            </button>
                                        </div>
                                    </div>
                                </div>
                            )}

                            {/* TAB 3: SECURITY (Remains Unchanged) */}
                            {activeTab === 'security' && (
                                <div className="p-8 animate-in fade-in duration-300">
                                    <div className="flex items-center gap-3 mb-8 pb-4 border-b border-gray-100">
                                        <div className="p-2.5 bg-red-50 text-red-600 rounded-lg">
                                            <Lock className="w-6 h-6" />
                                        </div>
                                        <div>
                                            <h2 className="text-xl font-black text-[#00000a]">Security & Authentication</h2>
                                            <p className="text-sm text-gray-500 font-medium">Manage MSAL configurations and Role-Based Access Control (RBAC).</p>
                                        </div>
                                    </div>

                                    <div className="space-y-6 max-w-2xl">
                                        <div className="bg-blue-50/50 border border-blue-100 p-6 rounded-2xl">
                                            <div className="flex items-center gap-3 mb-2">
                                                <Shield className="w-5 h-5 text-blue-600" />
                                                <h3 className="font-bold text-blue-900">Azure AD Role Synchronization</h3>
                                            </div>
                                            <p className="text-sm text-blue-700/80 mb-4">
                                                If users (like <code className="bg-white px-1.5 py-0.5 rounded text-blue-800">admin_test</code>) are not receiving their correct UI permissions, force a token claim sync with the Microsoft Entra ID backend.
                                            </p>
                                            <button 
                                                onClick={handleAzureSync}
                                                disabled={isSyncing}
                                                className={`px-5 py-2.5 text-sm font-bold rounded-xl flex items-center shadow-sm transition-all ${
                                                    isSyncing ? 'bg-blue-200 text-blue-600 cursor-not-allowed' : 'bg-blue-600 hover:bg-blue-700 text-white'
                                                }`}
                                            >
                                                <RefreshCw className={`w-4 h-4 mr-2 ${isSyncing ? 'animate-spin' : ''}`} />
                                                {isSyncing ? 'Syncing with Azure...' : 'Force Role Sync'}
                                            </button>
                                        </div>

                                        <div className="border border-gray-200 p-6 rounded-2xl">
                                            <h3 className="font-bold text-[#00000a] mb-4">Session Management</h3>
                                            <div>
                                                <label className="block text-sm font-bold text-gray-700 mb-2">Inactivity Timeout (Minutes)</label>
                                                <input 
                                                    type="number" 
                                                    defaultValue={30}
                                                    className="w-32 bg-[#F8FAFC] border border-gray-200 text-[#00000a] text-sm font-bold rounded-xl px-4 py-3 focus:outline-none focus:ring-2 focus:ring-[#F4C132]"
                                                />
                                            </div>
                                            <p className="text-xs text-gray-500 mt-3">Users will be automatically logged out and returned to the MSAL login screen after this duration.</p>
                                        </div>
                                    </div>
                                </div>
                            )}

                            {/* 👇 NEW TAB 4: AUDIT LOGS 👇 */}
                            {activeTab === 'audit' && (
                                <div className="p-8 animate-in fade-in duration-300 flex flex-col h-full">
                                    <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 mb-6 pb-4 border-b border-gray-100">
                                        <div className="flex items-center gap-3">
                                            <div className="p-2.5 bg-gray-100 text-gray-600 rounded-lg">
                                                <History className="w-6 h-6" />
                                            </div>
                                            <div>
                                                <h2 className="text-xl font-black text-[#00000a]">System Activity Logs</h2>
                                                <p className="text-sm text-gray-500 font-medium">Traceable record of logins and data modifications.</p>
                                            </div>
                                        </div>
                                        <div className="relative w-full sm:w-64">
                                            <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400 w-4 h-4" />
                                            <input 
                                                type="text" 
                                                placeholder="Search logs..." 
                                                value={logSearch}
                                                onChange={(e) => setLogSearch(e.target.value)}
                                                className="w-full pl-9 pr-4 py-2 bg-[#F8FAFC] border border-gray-200 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-[#F4C132]"
                                            />
                                        </div>
                                    </div>

                                    <div className="flex-1 overflow-x-auto border border-gray-100 rounded-2xl">
                                        <table className="w-full text-left border-collapse min-w-[800px]">
                                            <thead>
                                                <tr className="bg-gray-50 border-b border-gray-100 text-xs uppercase tracking-widest text-gray-500">
                                                    <th className="px-6 py-4 font-bold">Timestamp</th>
                                                    <th className="px-6 py-4 font-bold">User & Role</th>
                                                    <th className="px-6 py-4 font-bold">Action Taken</th>
                                                    <th className="px-6 py-4 font-bold">Category</th>
                                                </tr>
                                            </thead>
                                            <tbody className="divide-y divide-gray-100">
                                                {filteredLogs.map((log) => (
                                                    <tr key={log.id} className="hover:bg-blue-50/50 transition-colors">
                                                        <td className="px-6 py-4 whitespace-nowrap">
                                                            <p className="text-sm font-bold text-gray-600">{log.timestamp}</p>
                                                        </td>
                                                        <td className="px-6 py-4">
                                                            <p className="text-sm font-bold text-[#00000a]">{log.user}</p>
                                                            <p className="text-xs text-gray-500 mt-0.5">{log.role}</p>
                                                        </td>
                                                        <td className="px-6 py-4 text-sm text-gray-700 font-medium">
                                                            {log.action}
                                                        </td>
                                                        <td className="px-6 py-4">
                                                            <span className="text-[10px] font-bold uppercase tracking-wider bg-gray-100 text-gray-600 px-2 py-1 rounded-md">
                                                                {log.type}
                                                            </span>
                                                        </td>
                                                    </tr>
                                                ))}
                                                {filteredLogs.length === 0 && (
                                                    <tr>
                                                        <td colSpan="4" className="px-6 py-12 text-center text-gray-400">
                                                            <FileText className="w-8 h-8 mx-auto mb-2 text-gray-300" />
                                                            <p>No log records found.</p>
                                                        </td>
                                                    </tr>
                                                )}
                                            </tbody>
                                        </table>
                                    </div>
                                </div>
                            )}

                            {/* TAB 5: MAINTENANCE (Remains Unchanged) */}
                            {activeTab === 'database' && (
                                <div className="p-8 animate-in fade-in duration-300">
                                    <div className="flex items-center gap-3 mb-8 pb-4 border-b border-gray-100">
                                        <div className="p-2.5 bg-gray-100 text-gray-600 rounded-lg">
                                            <Server className="w-6 h-6" />
                                        </div>
                                        <div>
                                            <h2 className="text-xl font-black text-[#00000a]">System Maintenance</h2>
                                            <p className="text-sm text-gray-500 font-medium">Database health, audit logs, and backups.</p>
                                        </div>
                                    </div>

                                    <div className="max-w-2xl">
                                        <div className="bg-red-50 border-2 border-red-100 p-6 rounded-2xl flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
                                            <div>
                                                <p className="font-bold text-red-900 flex items-center">
                                                    <AlertTriangle className="w-4 h-4 mr-2" /> Academic Year Database Rollover
                                                </p>
                                                <p className="text-xs text-red-700 mt-1 max-w-sm">Archive all completed student records and clear current active tables for the new semester. This cannot be undone.</p>
                                            </div>
                                            <button className="px-5 py-3 bg-red-600 hover:bg-red-700 text-white text-sm font-bold rounded-xl shadow-md transition-colors whitespace-nowrap">
                                                Initiate Rollover
                                            </button>
                                        </div>
                                    </div>
                                </div>
                            )}

                        </div>
                    </div>
                </main>
            </div>
        </div>
    );
};