import { useState, useEffect } from 'react';
import { 
    X, Briefcase, Users, Mail, AlertOctagon, 
    CheckCircle, XCircle, Clock, GraduationCap, 
    Settings, UserMinus, ShieldAlert 
} from 'lucide-react';
import { toast } from 'react-toastify';

// --- MOCK ASSIGNED STUDENTS ---
// In a real app, you would fetch students filtered by supervisorId
const mockAssignedStudents = [
    { id: 1, name: "Nkosingiphile Mthabela", studentNumber: "s213456789", stage: "Ethics Review", qual: "DIP-IT01" },
    { id: 2, name: "Liam van der Merwe", studentNumber: "s218847291", stage: "Research", qual: "DIP-IT01" }
];

export const SupervisorDrawer = ({ isOpen, onClose, supervisor }) => {
    const [activeTab, setActiveTab] = useState('overview');
    const [newCapacity, setNewCapacity] = useState('');

    // Reset drawer state when opened with a new supervisor
    useEffect(() => {
        if (isOpen && supervisor) {
            setActiveTab('overview');
            setNewCapacity(supervisor.maxCapacity.toString());
        }
    }, [isOpen, supervisor]);

    if (!isOpen || !supervisor) return null;

    const capacityPercentage = Math.round((supervisor.currentStudents / supervisor.maxCapacity) * 100);
    const barColor = capacityPercentage >= 100 ? 'bg-red-500' : (capacityPercentage > 75 ? 'bg-yellow-400' : 'bg-green-500');

    // --- TOAST HANDLERS ---
    const handleMainSave = () => {
        toast.success(`Changes saved for ${supervisor.name}`);
        onClose();
    };

    const handleUpdateCapacity = () => {
        toast.success(`${supervisor.name}'s maximum student capacity updated to ${newCapacity}.`);
    };

    const handleUnassignStudent = (studentName) => {
        toast.info(`${studentName} has been unassigned from ${supervisor.name}.`);
    };

    const handleToggleLeave = () => {
        toast.warning(`${supervisor.name} has been marked as 'On Leave'. They will not appear in the assignment directory.`);
        onClose();
    };

    const getStatusBadge = (status) => {
        switch (status) {
            case 'Available': return <span className="flex items-center text-sm font-bold text-green-700 bg-green-100 px-4 py-1.5 rounded-full"><CheckCircle className="w-4 h-4 mr-1.5" /> Available</span>;
            case 'At Capacity': return <span className="flex items-center text-sm font-bold text-red-700 bg-red-100 px-4 py-1.5 rounded-full"><XCircle className="w-4 h-4 mr-1.5" /> At Capacity</span>;
            case 'On Leave': return <span className="flex items-center text-sm font-bold text-gray-600 bg-gray-100 px-4 py-1.5 rounded-full"><Clock className="w-4 h-4 mr-1.5" /> On Leave</span>;
            default: return null;
        }
    };

    return (
        <>
            {/* Dark Overlay */}
            <div 
                className={`fixed inset-0 bg-[#00000a]/40 backdrop-blur-sm z-[100] transition-opacity duration-300 ${isOpen ? 'opacity-100' : 'opacity-0 pointer-events-none'}`}
                onClick={onClose}
            />

            {/* Slide-Out Drawer Panel */}
            <div className={`fixed inset-y-0 right-0 w-full md:w-[600px] bg-[#F8FAFC] shadow-2xl z-[110] transform transition-transform duration-300 ease-out flex flex-col ${isOpen ? 'translate-x-0' : 'translate-x-full'}`}>
                
                {/* --- 1. STICKY HEADER --- */}
                <div className="bg-white border-b border-gray-100 p-8 flex-shrink-0 relative">
                    <button onClick={onClose} className="absolute top-6 right-6 p-2 text-gray-400 hover:text-[#00000a] hover:bg-gray-100 rounded-full transition-colors">
                        <X className="w-6 h-6" />
                    </button>

                    <div className="flex items-start gap-5">
                        <div className="w-16 h-16 rounded-2xl bg-blue-100 text-blue-700 flex items-center justify-center font-black text-2xl shadow-sm flex-shrink-0 mt-1">
                            {supervisor.name.split(' ').pop().charAt(0)}
                        </div>
                        <div>
                            <h2 className="text-2xl font-black text-[#00000a] tracking-tight pr-10">{supervisor.name}</h2>
                            <p className="text-gray-500 font-bold mt-1 text-sm">{supervisor.role} • {supervisor.department}</p>
                            <div className="mt-3">
                                {getStatusBadge(supervisor.status)}
                            </div>
                        </div>
                    </div>

                    <div className="flex space-x-6 mt-8 border-b border-gray-200">
                        {['overview', 'students', 'controls'].map((tab) => (
                            <button
                                key={tab}
                                onClick={() => setActiveTab(tab)}
                                className={`pb-4 text-sm font-bold uppercase tracking-wider transition-colors relative ${activeTab === tab ? 'text-[#00000a]' : 'text-gray-400 hover:text-gray-600'}`}
                            >
                                {tab === 'overview' && 'Overview'}
                                {tab === 'students' && `Students (${supervisor.currentStudents})`}
                                {tab === 'controls' && 'Controls'}
                                {activeTab === tab && <div className="absolute bottom-[-1px] left-0 right-0 h-0.5 bg-[#F4C132]" />}
                            </button>
                        ))}
                    </div>
                </div>

                {/* --- 2. SCROLLABLE CONTENT AREA --- */}
                <div className="flex-1 overflow-y-auto p-8">
                    
                    {/* TAB 1: OVERVIEW */}
                    {activeTab === 'overview' && (
                        <div className="space-y-8 animate-in fade-in duration-300">
                            <div>
                                <h3 className="text-xs font-black text-gray-400 uppercase tracking-widest mb-4">Contact & Identity</h3>
                                <div className="bg-white p-6 rounded-2xl border border-gray-100 shadow-sm space-y-4">
                                    <div>
                                        <p className="text-xs text-gray-500 font-medium mb-1">Staff Email Address</p>
                                        <p className="text-sm font-bold text-blue-600 flex items-center cursor-pointer hover:underline">
                                            <Mail className="w-4 h-4 mr-2" /> {supervisor.email}
                                        </p>
                                    </div>
                                    <div className="pt-4 border-t border-gray-50">
                                        <p className="text-xs text-gray-500 font-medium mb-1">Department</p>
                                        <p className="text-sm font-bold text-[#00000a] flex items-center">
                                            <Briefcase className="w-4 h-4 mr-2 text-gray-400" /> {supervisor.department}
                                        </p>
                                    </div>
                                </div>
                            </div>

                            <div>
                                <h3 className="text-xs font-black text-gray-400 uppercase tracking-widest mb-4">Workload Capacity</h3>
                                <div className="bg-white p-6 rounded-2xl border border-gray-100 shadow-sm">
                                    <div className="flex justify-between items-end mb-2">
                                        <span className="text-sm font-bold text-gray-800 flex items-center">
                                            <Users className="w-4 h-4 mr-2 text-gray-400" /> Current Load
                                        </span>
                                        <span className="text-sm font-black text-[#00000a]">{supervisor.currentStudents} / {supervisor.maxCapacity}</span>
                                    </div>
                                    <div className="w-full bg-gray-100 rounded-full h-3 overflow-hidden mb-3">
                                        <div 
                                            className={`${barColor} h-3 rounded-full transition-all duration-500 ease-out`} 
                                            style={{ width: `${Math.min(capacityPercentage, 100)}%` }}
                                        />
                                    </div>
                                    <p className="text-xs text-gray-500 font-medium text-right">{capacityPercentage}% of maximum capacity reached</p>
                                </div>
                            </div>
                        </div>
                    )}

                    {/* TAB 2: ASSIGNED STUDENTS */}
                    {activeTab === 'students' && (
                        <div className="space-y-4 animate-in fade-in duration-300">
                            <h3 className="text-xs font-black text-gray-400 uppercase tracking-widest mb-2 flex items-center justify-between">
                                Currently Supervising
                                <span className="bg-blue-50 text-blue-700 px-2 py-1 rounded-md">{supervisor.currentStudents} Total</span>
                            </h3>

                            {supervisor.currentStudents === 0 ? (
                                <div className="text-center py-12 bg-white rounded-2xl border border-gray-100 border-dashed">
                                    <GraduationCap className="w-12 h-12 text-gray-300 mx-auto mb-3" />
                                    <p className="text-gray-500 font-medium">No students currently assigned.</p>
                                </div>
                            ) : (
                                <div className="space-y-3">
                                    {mockAssignedStudents.map((student) => (
                                        <div key={student.id} className="bg-white border border-gray-100 p-4 rounded-2xl flex justify-between items-center shadow-sm hover:border-gray-200 transition-colors group">
                                            <div className="flex items-center gap-4">
                                                <div className="w-10 h-10 rounded-full bg-[#F4C132] text-[#00000a] flex items-center justify-center font-bold text-sm">
                                                    {student.name.charAt(0)}
                                                </div>
                                                <div>
                                                    <p className="text-sm font-bold text-[#00000a]">{student.name}</p>
                                                    <p className="text-xs text-gray-500 flex items-center gap-2 mt-0.5">
                                                        {student.studentNumber} <span className="w-1 h-1 bg-gray-300 rounded-full" /> {student.stage}
                                                    </p>
                                                </div>
                                            </div>
                                            <button 
                                                onClick={() => handleUnassignStudent(student.name)}
                                                className="text-xs font-bold text-red-600 hover:text-red-700 hover:bg-red-50 px-3 py-2 rounded-lg transition-colors opacity-0 group-hover:opacity-100 focus:opacity-100"
                                            >
                                                Unassign
                                            </button>
                                        </div>
                                    ))}
                                </div>
                            )}
                        </div>
                    )}

                    {/* TAB 3: CONTROLS (DANGER ZONE) */}
                    {activeTab === 'controls' && (
                        <div className="space-y-8 animate-in fade-in duration-300">
                            
                            <div>
                                <h3 className="text-xs font-black text-gray-400 uppercase tracking-widest mb-4 flex items-center">
                                    <Settings className="w-4 h-4 mr-1.5" /> Staff Settings
                                </h3>
                                
                                <div className="bg-white border border-gray-200 p-5 rounded-2xl mb-4">
                                    <div className="mb-4">
                                        <p className="font-bold text-[#00000a]">Adjust Maximum Capacity</p>
                                        <p className="text-xs text-gray-500 mt-1">Change the maximum number of students this supervisor can take on before being marked as "At Capacity".</p>
                                    </div>
                                    <div className="flex items-center gap-3">
                                        <input 
                                            type="number"
                                            min={supervisor.currentStudents}
                                            value={newCapacity}
                                            onChange={(e) => setNewCapacity(e.target.value)}
                                            className="w-24 pl-4 pr-3 py-2.5 bg-[#F8FAFC] border border-gray-200 rounded-xl text-sm font-bold focus:outline-none focus:ring-2 focus:ring-[#F4C132] transition-all"
                                        />
                                        <button 
                                            onClick={handleUpdateCapacity}
                                            className="px-5 py-2.5 bg-gray-900 hover:bg-black text-white font-bold text-sm rounded-xl transition-colors shadow-sm"
                                        >
                                            Update Limit
                                        </button>
                                    </div>
                                </div>
                            </div>

                            <div>
                                <h3 className="text-xs font-black text-red-500 uppercase tracking-widest mb-4 flex items-center">
                                    <AlertOctagon className="w-4 h-4 mr-1.5" /> Danger Zone
                                </h3>
                                
                                <div className="bg-white border-2 border-red-100 p-5 rounded-2xl flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4 mb-4">
                                    <div>
                                        <p className="font-bold text-[#00000a]">Mark as On Leave / Sabbatical</p>
                                        <p className="text-xs text-gray-500 mt-1">This will prevent any new students from being assigned to this supervisor while they are away.</p>
                                    </div>
                                    <button 
                                        onClick={handleToggleLeave}
                                        className="w-full sm:w-auto px-4 py-2.5 bg-red-50 text-red-700 hover:bg-red-600 hover:text-white font-bold text-sm rounded-xl transition-colors flex items-center justify-center whitespace-nowrap shadow-sm"
                                    >
                                        <UserMinus className="w-4 h-4 mr-2" /> Set On Leave
                                    </button>
                                </div>
                            </div>

                        </div>
                    )}
                </div>

                {/* --- 3. STICKY FOOTER --- */}
                <div className="bg-white border-t border-gray-100 p-6 flex justify-end gap-3 flex-shrink-0">
                    <button onClick={onClose} className="px-6 py-2.5 rounded-xl font-bold text-sm text-gray-600 hover:bg-gray-100 transition-colors">
                        Cancel
                    </button>
                    <button 
                        onClick={handleMainSave}
                        className="px-6 py-2.5 bg-[#00000a] hover:bg-[#152542] text-white rounded-xl font-bold text-sm shadow-md transition-colors"
                    >
                        Save Changes
                    </button>
                </div>
            </div>
        </>
    );
};