import { useState, useEffect } from 'react';
import { 
    X, GraduationCap, Clock, ShieldAlert, CheckCircle, XCircle, 
    Search, UserCheck, Briefcase, FileText, ArrowRight, 
    AlertOctagon, Ban, Key, CalendarClock 
} from 'lucide-react';
import { toast } from 'react-toastify';

// --- DEFINITIVE STUDENT STAGES ---
// Used consistently in the stepper and dropdown to avoid confusion
const postgraduateLifecycle = [
    'Proposal Development',
    'Ethics Review',
    'Active Research',
    'Final Defense',
    'Graduation'
];

// --- MOCK STAFF DATABASE ---
const mockStaff = [
    { id: 'emp1', name: 'Dr. A. Smith', department: 'Software Engineering', role: 'Senior Lecturer', currentStudents: 3 },
    { id: 'emp2', name: 'Prof. K. Jones', department: 'Information Systems', role: 'Professor', currentStudents: 5 },
    { id: 'emp3', name: 'Dr. M. Patel', department: 'Data Science', role: 'Lecturer', currentStudents: 2 },
    { id: 'emp4', name: 'Dr. S. Ndlovu', department: 'Computer Science', role: 'Senior Lecturer', currentStudents: 4 },
    { id: 'emp5', name: 'Prof. L. Van Wyk', department: 'Cybersecurity', role: 'Associate Professor', currentStudents: 1 },
];

export const StudentDrawer = ({ isOpen, onClose, student }) => {
    const [activeTab, setActiveTab] = useState('profile');
    
    // State for Supervisor Tab
    const [staffSearch, setStaffSearch] = useState('');
    const [selectedStaffId, setSelectedStaffId] = useState(null);

    //  State for Suspension Duration Input 
    const [suspensionDays, setSuspensionDays] = useState('');

    // Reset drawer state when opened with a new student
    useEffect(() => {
        if (isOpen) {
            setActiveTab('profile');
            setStaffSearch('');
            setSelectedStaffId(null);
            setSuspensionDays(''); // Clear input
        }
    }, [isOpen, student]);

    if (!isOpen || !student) return null;

    const filteredStaff = mockStaff.filter(staff => 
        staff.name.toLowerCase().includes(staffSearch.toLowerCase()) ||
        staff.department.toLowerCase().includes(staffSearch.toLowerCase())
    );

    // ---  Helper Function: Calculate Remaining Suspension Days  ---
    const getRemainingDays = (expiryDate) => {
        if (!expiryDate) return 0;
        const diffInMs = new Date(expiryDate) - new Date();
        const diffInDays = diffInMs / (1000 * 60 * 60 * 24);
        return Math.max(0, Math.ceil(diffInDays));
    };

    // ---  Updated Toast Handler Functions ---
    
    const handleMainSave = () => {
        if (activeTab === 'profile') {
            toast.success('Student profile updated successfully!');
            onClose();
        } else if (activeTab === 'supervisor') {
            if (selectedStaffId) {
                toast.success(`Supervisor assigned to ${student.name}!`);
                onClose();
            } else {
                toast.warning('Please select a staff member from the directory first.');
            }
        } else {
            toast.success('Changes saved successfully!');
            onClose();
        }
    };

    const handleStageOverride = () => {
        toast.success(`Academic stage for ${student.name} has been manually updated.`);
        onClose();
    };

    // Updated Suspend Action with Days
    const handleSuspendWithDays = () => {
        if (suspensionDays && parseInt(suspensionDays, 10) > 0) {
            toast.error(`Account Suspended for ${suspensionDays} days: ${student.name} can no longer access the system.`);
            onClose();
        } else {
            toast.warning('Please specify a valid number of days for suspension.');
        }
    };

    // New Restore Action (Revoke Suspension)
    const handleRestoreAccess = () => {
        toast.success(`Access restored: ${student.name} can now log in to the system.`);
        onClose();
    };

    const handlePasswordReset = () => {
        toast.info(`Password reset link sent to ${student.email}`);
    };

    const getStatusBadge = (status) => {
        switch (status) {
            case 'Active': return <span className="flex items-center text-sm font-bold text-green-700 bg-green-100 px-4 py-1.5 rounded-full"><CheckCircle className="w-4 h-4 mr-1.5" /> Active</span>;
            case 'Pending': return <span className="flex items-center text-sm font-bold text-yellow-700 bg-yellow-100 px-4 py-1.5 rounded-full"><Clock className="w-4 h-4 mr-1.5" /> Pending</span>;
            case 'Suspended': return <span className="flex items-center text-sm font-bold text-red-700 bg-red-100 px-4 py-1.5 rounded-full"><XCircle className="w-4 h-4 mr-1.5" /> Suspended</span>;
            case 'Completed': return <span className="flex items-center text-sm font-bold text-blue-700 bg-blue-100 px-4 py-1.5 rounded-full"><GraduationCap className="w-4 h-4 mr-1.5" /> Graduation</span>;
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
                
                {/* --- STICKY HEADER --- */}
                <div className="bg-white border-b border-gray-100 p-8 flex-shrink-0 relative">
                    <button onClick={onClose} className="absolute top-6 right-6 p-2 text-gray-400 hover:text-[#00000a] hover:bg-gray-100 rounded-full transition-colors">
                        <X className="w-6 h-6" />
                    </button>

                    <div className="flex items-start gap-5">
                        <div className="w-16 h-16 rounded-2xl bg-[#F4C132] text-[#00000a] flex items-center justify-center font-black text-2xl shadow-sm flex-shrink-0 mt-1">
                            {student.name.charAt(0)}
                        </div>
                        <div>
                            <h2 className="text-2xl font-black text-[#00000a] tracking-tight pr-10">{student.name}</h2>
                            <p className="text-gray-500 font-bold mt-1 text-lg">{student.studentNumber}</p>
                            <div className="mt-3">
                                {getStatusBadge(student.status)}
                            </div>
                        </div>
                    </div>

                    <div className="flex space-x-6 mt-8 border-b border-gray-200">
                        {['profile', 'progress', 'supervisor', 'controls'].map((tab) => (
                            <button
                                key={tab}
                                onClick={() => setActiveTab(tab)}
                                className={`pb-4 text-sm font-bold uppercase tracking-wider transition-colors relative ${activeTab === tab ? 'text-[#00000a]' : 'text-gray-400 hover:text-gray-600'}`}
                            >
                                {tab === 'profile' && 'Profile'}
                                {tab === 'progress' && 'Progress'}
                                {tab === 'supervisor' && 'Supervisor'}
                                {tab === 'controls' && 'Controls'}
                                {activeTab === tab && <div className="absolute bottom-[-1px] left-0 right-0 h-0.5 bg-[#F4C132]" />}
                            </button>
                        ))}
                    </div>
                </div>

                {/* --- SCROLLABLE CONTENT AREA --- */}
                <div className="flex-1 overflow-y-auto p-8">
                    
                    {/* TAB 1: ACADEMIC PROFILE */}
                    {activeTab === 'profile' && (
                        <div className="space-y-8 animate-in fade-in duration-300">
                            <div>
                                <h3 className="text-xs font-black text-gray-400 uppercase tracking-widest mb-4">Academic Details</h3>
                                <div className="bg-white p-6 rounded-2xl border border-gray-100 shadow-sm space-y-4">
                                    <div className="grid grid-cols-2 gap-4">
                                        <div>
                                            <p className="text-xs text-gray-500 font-medium mb-1">Qualification Code</p>
                                            <p className="text-sm font-bold text-[#00000a]">{student.qual}</p>
                                        </div>
                                        <div>
                                            <p className="text-xs text-gray-500 font-medium mb-1">Registration Year</p>
                                            <p className="text-sm font-bold text-[#00000a]">2026</p>
                                        </div>
                                    </div>
                                    <div className="pt-4 border-t border-gray-50">
                                        <p className="text-xs text-gray-500 font-medium mb-1">Current Research Stage</p>
                                        <p className="text-sm font-bold text-[#00000a]">{student.stage}</p>
                                    </div>
                                </div>
                            </div>
                        </div>
                    )}

                    {/*  TAB 2: PROGRESS & ETHICS - Updated with definitive stages  */}
                    {activeTab === 'progress' && (
                        <div className="space-y-8 animate-in fade-in duration-300">
                            
                            {/* Visual Stage Tracker using definitive list */}
                            <div>
                                <div className="flex justify-between items-end mb-4">
                                    <h3 className="text-xs font-black text-gray-400 uppercase tracking-widest">Academic Journey</h3>
                                    <span className="text-xs font-bold text-blue-600 bg-blue-50 px-3 py-1 rounded-lg">Current: {student.stage}</span>
                                </div>
                                
                                <div className="bg-white p-6 rounded-2xl border border-gray-100 shadow-sm relative overflow-hidden">
                                    <div className="absolute left-11 top-10 bottom-10 w-0.5 bg-gray-100 z-0" />
                                    
                                    <div className="space-y-6 relative z-10">
                                        {postgraduateLifecycle.map((stageName, index) => {
                                            const currentStageIndex = postgraduateLifecycle.indexOf(student.stage);
                                            const isPast = index < currentStageIndex;
                                            const isCurrent = index === currentStageIndex;
                                            const isFuture = index > currentStageIndex;

                                            return (
                                                <div key={index} className="flex items-center gap-4">
                                                    <div className={`w-10 h-10 rounded-full flex items-center justify-center font-bold text-sm shadow-sm transition-colors ${
                                                        isPast ? 'bg-green-100 text-green-700' : 
                                                        isCurrent ? 'bg-[#F4C132] text-[#00000a] ring-4 ring-[#F4C132]/20' : 
                                                        'bg-gray-50 text-gray-400 border-2 border-gray-100'
                                                    }`}>
                                                        {isPast ? <CheckCircle className="w-5 h-5" /> : (index + 1)}
                                                    </div>
                                                    <div>
                                                        <p className={`font-bold ${isFuture ? 'text-gray-400' : 'text-[#00000a]'}`}>{stageName}</p>
                                                        {isCurrent && <p className="text-xs text-gray-500 font-medium">In Progress</p>}
                                                    </div>
                                                </div>
                                            );
                                        })}
                                    </div>
                                </div>
                            </div>

                            {/* Manual Override Controls using definitive list */}
                            <div>
                                <h3 className="text-xs font-black text-gray-400 uppercase tracking-widest mb-4">Stage Override</h3>
                                <div className="bg-white p-5 rounded-2xl border border-gray-100 shadow-sm flex flex-col gap-4">
                                    <p className="text-sm text-gray-600 font-medium">
                                        Manually advance this student to the next academic stage. This will trigger email notifications.
                                    </p>
                                    <div className="flex flex-col sm:flex-row items-center gap-3">
                                        <select className="w-full sm:flex-1 bg-[#F8FAFC] border border-gray-200 text-[#00000a] text-sm font-bold rounded-xl px-4 py-3 focus:outline-none focus:ring-2 focus:ring-[#F4C132]">
                                            <option value="">Select new stage...</option>
                                            {postgraduateLifecycle.map((stageName, index) => (
                                                <option key={index} value={stageName}>
                                                    {index + 1}. {stageName}
                                                </option>
                                            ))}
                                        </select>
                                        <button 
                                            onClick={handleStageOverride}
                                            className="w-full sm:w-auto px-5 py-3 bg-gray-900 hover:bg-black text-white text-sm font-bold rounded-xl flex items-center justify-center shadow-md transition-colors"
                                        >
                                            Update <ArrowRight className="w-4 h-4 ml-2" />
                                        </button>
                                    </div>
                                </div>
                            </div>

                            {/* Ethics Documents Quick View - Conditional logic updated to definitive stages */}
                            {postgraduateLifecycle.indexOf(student.stage) >= postgraduateLifecycle.indexOf('Ethics Review') && (
                                <div>
                                    <h3 className="text-xs font-black text-gray-400 uppercase tracking-widest mb-4">Ethics Submission</h3>
                                    <div className="bg-blue-50 border border-blue-100 p-4 rounded-2xl flex items-center justify-between hover:bg-blue-100/50 transition-colors cursor-pointer group">
                                        <div className="flex items-center gap-3">
                                            <div className="bg-white p-2.5 rounded-xl shadow-sm text-blue-600 group-hover:scale-110 transition-transform">
                                                <FileText className="w-5 h-5" />
                                            </div>
                                            <div>
                                                <p className="text-sm font-bold text-blue-900">REC-H Application Form</p>
                                                <p className="text-xs text-blue-700 mt-0.5">Submitted via MEOS Tracking</p>
                                            </div>
                                        </div>
                                        <button className="text-sm font-bold text-blue-600 bg-white px-4 py-2 rounded-lg shadow-sm border border-blue-100 group-hover:bg-blue-600 group-hover:text-white transition-colors">
                                            View PDF
                                        </button>
                                    </div>
                                </div>
                            )}
                        </div>
                    )}

                    {/* TAB 3: SUPERVISOR ASSIGNMENT */}
                    {activeTab === 'supervisor' && (
                        <div className="space-y-8 animate-in fade-in duration-300">
                            <div>
                                <h3 className="text-xs font-black text-gray-400 uppercase tracking-widest mb-4">Current Status</h3>
                                {student.supervisor === "Unassigned" ? (
                                    <div className="bg-red-50 border border-red-100 p-5 rounded-2xl flex items-start gap-3">
                                        <ShieldAlert className="w-5 h-5 text-red-600 mt-0.5 flex-shrink-0" />
                                        <div>
                                            <p className="text-sm font-bold text-red-900">No Supervisor Assigned</p>
                                            <p className="text-xs text-red-700 mt-1">Please select an academic staff member from the directory below to assign them to this student.</p>
                                        </div>
                                    </div>
                                ) : (
                                    <div className="bg-white border border-gray-100 shadow-sm p-5 rounded-2xl flex items-center justify-between">
                                        <div className="flex items-center gap-4">
                                            <div className="w-12 h-12 rounded-full bg-blue-100 text-blue-700 flex items-center justify-center font-bold">
                                                <UserCheck className="w-5 h-5" />
                                            </div>
                                            <div>
                                                <p className="text-xs text-gray-500 font-medium mb-0.5">Currently Assigned To</p>
                                                <p className="text-base font-bold text-[#00000a]">{student.supervisor}</p>
                                            </div>
                                        </div>
                                        <button className="text-xs font-bold text-red-600 hover:text-red-700 hover:bg-red-50 px-3 py-1.5 rounded-lg transition-colors">
                                            Remove
                                        </button>
                                    </div>
                                )}
                            </div>

                            <div>
                                <h3 className="text-xs font-black text-gray-400 uppercase tracking-widest mb-4">Staff Directory</h3>
                                <div className="relative mb-4">
                                    <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400 w-5 h-5" />
                                    <input 
                                        type="text" 
                                        placeholder="Search by name or department..." 
                                        value={staffSearch}
                                        onChange={(e) => setStaffSearch(e.target.value)}
                                        className="w-full pl-10 pr-4 py-3 bg-white border border-gray-200 rounded-xl text-sm font-medium focus:outline-none focus:ring-2 focus:ring-[#F4C132] focus:border-transparent transition-all shadow-sm"
                                    />
                                </div>

                                <div className="space-y-3 max-h-[300px] overflow-y-auto pr-2 custom-scrollbar">
                                    {filteredStaff.map((staff) => (
                                        <div 
                                            key={staff.id}
                                            onClick={() => setSelectedStaffId(staff.id)}
                                            className={`p-4 rounded-xl border-2 cursor-pointer transition-all ${
                                                selectedStaffId === staff.id 
                                                ? 'border-[#F4C132] bg-[#F4C132]/10' 
                                                : 'border-gray-100 bg-white hover:border-gray-200 hover:shadow-sm'
                                            }`}
                                        >
                                            <div className="flex justify-between items-start">
                                                <div>
                                                    <p className="font-bold text-[#00000a]">{staff.name}</p>
                                                    <p className="text-xs text-gray-500 mt-1 flex items-center">
                                                        <Briefcase className="w-3 h-3 mr-1" /> {staff.role}, {staff.department}
                                                    </p>
                                                </div>
                                                <div className="text-right">
                                                    <span className={`text-[10px] font-bold px-2 py-1 rounded-full uppercase tracking-wider ${
                                                        staff.currentStudents >= 5 ? 'bg-red-100 text-red-700' : 'bg-green-100 text-green-700'
                                                    }`}>
                                                        {staff.currentStudents} Students
                                                    </span>
                                                </div>
                                            </div>
                                        </div>
                                    ))}
                                    {filteredStaff.length === 0 && (
                                        <p className="text-center text-sm text-gray-400 py-4">No staff members found.</p>
                                    )}
                                </div>
                            </div>
                        </div>
                    )}

                    {/*  TAB 4: CONTROLS (DANGER ZONE) - Updated with Suspend/Restore logic  */}
                    {activeTab === 'controls' && (
                        <div className="space-y-8 animate-in fade-in duration-300">
                            <div>
                                <h3 className="text-xs font-black text-red-500 uppercase tracking-widest mb-4 flex items-center">
                                    <AlertOctagon className="w-4 h-4 mr-1.5" /> Manage Account Status
                                </h3>
                                
                                {student.status !== 'Suspended' ? (
                                    //  FORM A: Suspend account, collect days 
                                    <div className="bg-white border-2 border-red-100 p-5 rounded-2xl flex flex-col gap-4 mb-4">
                                        <div>
                                            <p className="font-bold text-[#00000a]">Suspend Student Account</p>
                                            <p className="text-xs text-gray-500 mt-1">Temporarily revoke system access. The student will not be able to log in or submit documents.</p>
                                        </div>
                                        <div className="flex flex-col sm:flex-row sm:items-end gap-3">
                                            <div className="w-full sm:w-48">
                                                <label className="text-xs text-gray-500 font-medium mb-1.5 block">Suspension Duration (Days)</label>
                                                <input 
                                                    type="number"
                                                    min="1"
                                                    value={suspensionDays}
                                                    onChange={(e) => setSuspensionDays(e.target.value)}
                                                    placeholder="e.g. 7"
                                                    className="w-full pl-4 pr-3 py-3 bg-[#F8FAFC] border border-gray-200 rounded-xl text-sm font-bold focus:outline-none focus:ring-2 focus:ring-red-300 transition-all shadow-sm"
                                                />
                                            </div>
                                            <button 
                                                onClick={handleSuspendWithDays}
                                                className="w-full sm:w-auto px-5 py-3 bg-red-50 text-red-700 hover:bg-red-600 hover:text-white font-bold text-sm rounded-xl transition-colors flex items-center justify-center whitespace-nowrap shadow-sm"
                                            >
                                                <Ban className="w-4 h-4 mr-2" /> Confirm Suspension
                                            </button>
                                        </div>
                                    </div>
                                ) : (
                                    //  FORM B: Current suspension details & Revoke access 
                                    <div className="bg-white border-2 border-red-100 p-5 rounded-2xl mb-4">
                                        <div className="flex items-start gap-4 mb-5 border-b border-gray-100 pb-5">
                                            <div className="w-16 h-16 rounded-2xl bg-red-50 text-red-700 flex items-center justify-center font-bold">
                                                <AlertOctagon className="w-8 h-8" />
                                            </div>
                                            <div>
                                                <p className="text-xs text-red-700 font-medium uppercase tracking-wider mb-0.5">Account Suspended</p>
                                                <p className="text-base font-bold text-[#00000a]">This student is temporarily locked out.</p>
                                                <div className="flex items-center gap-3 text-red-700 bg-red-100/50 px-3 py-1.5 rounded-lg mt-3 w-fit text-sm font-bold border border-red-100">
                                                    <CalendarClock className="w-4 h-4" />
                                                    Suspension remains active. Remains: <span className="text-red-900 mx-1">{getRemainingDays(student.suspensionExpires)}</span> days
                                                </div>
                                            </div>
                                        </div>
                                        <div>
                                            <p className="font-bold text-[#00000a]">Restore Account Access</p>
                                            <p className="text-xs text-gray-500 mt-1 mb-4">Immediately revoke the current suspension and allow the student to log back into the system.</p>
                                            <button 
                                                onClick={handleRestoreAccess} //  Attaches the revoke/allow access handler
                                                className="w-full px-5 py-3 bg-[#00000a] hover:bg-black text-white font-bold text-sm rounded-xl transition-colors flex items-center justify-center whitespace-nowrap shadow-md"
                                            >
                                                Allow Access Now
                                            </button>
                                        </div>
                                    </div>
                                )}

                                <div className="bg-white border border-gray-200 p-5 rounded-2xl flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4 mb-4">
                                    <div>
                                        <p className="font-bold text-[#00000a]">Force Password Reset</p>
                                        <p className="text-xs text-gray-500 mt-1">Send an email with a secure link to reset their university AAD credentials.</p>
                                    </div>
                                    <button 
                                        onClick={handlePasswordReset}
                                        className="w-full sm:w-auto px-4 py-2.5 border border-gray-200 text-gray-700 hover:bg-gray-50 font-bold text-sm rounded-xl transition-colors flex items-center justify-center whitespace-nowrap"
                                    >
                                        <Key className="w-4 h-4 mr-2" /> Send Reset Link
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
                        className={`px-6 py-2.5 rounded-xl font-bold text-sm shadow-md transition-colors ${
                            selectedStaffId && activeTab === 'supervisor'
                            ? 'bg-[#F4C132] hover:bg-[#d8a829] text-[#00000a]' 
                            : 'bg-[#00000a] hover:bg-[#152542] text-white'
                        }`}
                    >
                        {selectedStaffId && activeTab === 'supervisor' ? 'Confirm Assignment' : 'Save Changes'}
                    </button>
                </div>
            </div>
        </>
    );
};