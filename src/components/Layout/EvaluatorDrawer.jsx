import { useState, useEffect } from 'react';
import { 
    X, ShieldCheck, Mail, Building, FileText, 
    Send, AlertOctagon, Clock, CheckCircle, 
    AlertTriangle, UserMinus, FileClock 
} from 'lucide-react';
import { toast } from 'react-toastify';

// --- MOCK PENDING REVIEWS ---
// In a real app, you would fetch these based on the evaluatorId
const mockPendingReviews = [
    { id: 'rev1', studentName: 'Zandile Mkhize', documentType: 'PhD Proposal', dateAssigned: '2026-06-25', status: 'Overdue', daysPending: 12 },
    { id: 'rev2', studentName: 'Thabo Malatji', documentType: 'REC-H Ethics Form', dateAssigned: '2026-07-02', status: 'On Track', daysPending: 5 }
];

export const EvaluatorDrawer = ({ isOpen, onClose, evaluator }) => {
    const [activeTab, setActiveTab] = useState('overview');

    // Reset drawer state when opened with a new evaluator
    useEffect(() => {
        if (isOpen && evaluator) {
            setActiveTab('overview');
        }
    }, [isOpen, evaluator]);

    if (!isOpen || !evaluator) return null;

    // --- TOAST HANDLERS ---
    const handleMainSave = () => {
        toast.success(`Settings saved for ${evaluator.name}`);
        onClose();
    };

    const handleSendReminder = (studentName, documentType) => {
        toast.info(`Reminder email sent to ${evaluator.name} regarding ${studentName}'s ${documentType}.`);
    };

    const handleReassignReview = (studentName) => {
        toast.success(`${studentName}'s document has been unassigned from ${evaluator.name}.`);
    };

    const handleDeactivate = () => {
        toast.error(`${evaluator.name}'s evaluator account has been deactivated.`);
        onClose();
    };

    // Helper for Status Badge in Header
    const getStatusBadge = (status) => {
        switch (status) {
            case 'Available': return <span className="flex items-center text-sm font-bold text-gray-700 bg-gray-100 px-4 py-1.5 rounded-full"><CheckCircle className="w-4 h-4 mr-1.5" /> Available</span>;
            case 'On Track': return <span className="flex items-center text-sm font-bold text-green-700 bg-green-100 px-4 py-1.5 rounded-full"><Clock className="w-4 h-4 mr-1.5" /> On Track</span>;
            case 'Overdue': return <span className="flex items-center text-sm font-bold text-red-700 bg-red-100 px-4 py-1.5 rounded-full"><AlertTriangle className="w-4 h-4 mr-1.5" /> Overdue</span>;
            case 'Pending Acceptance': return <span className="flex items-center text-sm font-bold text-yellow-700 bg-yellow-100 px-4 py-1.5 rounded-full"><Clock className="w-4 h-4 mr-1.5" /> Pending</span>;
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
                        <div className="w-16 h-16 rounded-2xl bg-purple-100 text-purple-700 flex items-center justify-center font-black text-2xl shadow-sm flex-shrink-0 mt-1">
                            {evaluator.name.split(' ').pop().charAt(0)}
                        </div>
                        <div>
                            <div className="flex items-center gap-2 mb-1">
                                {evaluator.affiliation === 'Internal' ? (
                                    <span className="text-[10px] font-black uppercase tracking-wider bg-blue-50 text-blue-700 px-2 py-0.5 rounded-md border border-blue-100">Internal</span>
                                ) : (
                                    <span className="text-[10px] font-black uppercase tracking-wider bg-orange-50 text-orange-700 px-2 py-0.5 rounded-md border border-orange-100">External</span>
                                )}
                            </div>
                            <h2 className="text-2xl font-black text-[#00000a] tracking-tight pr-10">{evaluator.name}</h2>
                            <div className="mt-3">
                                {getStatusBadge(evaluator.status)}
                            </div>
                        </div>
                    </div>

                    {/* Navigation Tabs */}
                    <div className="flex space-x-6 mt-8 border-b border-gray-200">
                        {['overview', 'reviews', 'controls'].map((tab) => (
                            <button
                                key={tab}
                                onClick={() => setActiveTab(tab)}
                                className={`pb-4 text-sm font-bold uppercase tracking-wider transition-colors relative ${activeTab === tab ? 'text-[#00000a]' : 'text-gray-400 hover:text-gray-600'}`}
                            >
                                {tab === 'overview' && 'Overview'}
                                {tab === 'reviews' && `Pending Reviews (${evaluator.activeReviews})`}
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
                                <h3 className="text-xs font-black text-gray-400 uppercase tracking-widest mb-4">Identity & Contact</h3>
                                <div className="bg-white p-6 rounded-2xl border border-gray-100 shadow-sm space-y-4">
                                    <div>
                                        <p className="text-xs text-gray-500 font-medium mb-1">Professional Email</p>
                                        <p className="text-sm font-bold text-blue-600 flex items-center cursor-pointer hover:underline">
                                            <Mail className="w-4 h-4 mr-2" /> {evaluator.email}
                                        </p>
                                    </div>
                                    <div className="pt-4 border-t border-gray-50">
                                        <p className="text-xs text-gray-500 font-medium mb-1">Institution / Department</p>
                                        <p className="text-sm font-bold text-[#00000a] flex items-center">
                                            <Building className="w-4 h-4 mr-2 text-gray-400" /> {evaluator.department}
                                        </p>
                                    </div>
                                </div>
                            </div>

                            <div>
                                <h3 className="text-xs font-black text-gray-400 uppercase tracking-widest mb-4">Performance Metrics</h3>
                                <div className="grid grid-cols-2 gap-4">
                                    <div className="bg-white p-5 rounded-2xl border border-gray-100 shadow-sm text-center">
                                        <p className="text-3xl font-black text-[#00000a]">14</p>
                                        <p className="text-xs font-bold text-gray-500 uppercase tracking-wider mt-1">Avg. Days to Review</p>
                                    </div>
                                    <div className="bg-white p-5 rounded-2xl border border-gray-100 shadow-sm text-center">
                                        <p className="text-3xl font-black text-[#00000a]">28</p>
                                        <p className="text-xs font-bold text-gray-500 uppercase tracking-wider mt-1">Lifetime Reviews</p>
                                    </div>
                                </div>
                            </div>
                        </div>
                    )}

                    {/* TAB 2: PENDING REVIEWS */}
                    {activeTab === 'reviews' && (
                        <div className="space-y-4 animate-in fade-in duration-300">
                            
                            <div className="bg-blue-50 border border-blue-100 p-4 rounded-xl flex items-start gap-3 mb-6">
                                <FileClock className="w-5 h-5 text-blue-600 mt-0.5 flex-shrink-0" />
                                <div>
                                    <p className="text-sm font-bold text-blue-900">Review SLA Guidelines</p>
                                    <p className="text-xs text-blue-700 mt-1">Evaluators are expected to complete reviews within 14 days of assignment. Use the nudge button to send automated reminders for overdue items.</p>
                                </div>
                            </div>

                            {evaluator.activeReviews === 0 ? (
                                <div className="text-center py-12 bg-white rounded-2xl border border-gray-100 border-dashed">
                                    <ShieldCheck className="w-12 h-12 text-gray-300 mx-auto mb-3" />
                                    <p className="text-gray-500 font-medium">No active reviews assigned to this evaluator.</p>
                                </div>
                            ) : (
                                <div className="space-y-4">
                                    {mockPendingReviews.map((review) => (
                                        <div key={review.id} className={`bg-white border-2 p-5 rounded-2xl flex flex-col gap-4 shadow-sm transition-colors ${review.status === 'Overdue' ? 'border-red-100' : 'border-gray-100'}`}>
                                            <div className="flex justify-between items-start">
                                                <div className="flex items-center gap-3">
                                                    <div className="bg-gray-50 p-2.5 rounded-xl text-gray-600">
                                                        <FileText className="w-5 h-5" />
                                                    </div>
                                                    <div>
                                                        <p className="text-sm font-bold text-[#00000a]">{review.documentType}</p>
                                                        <p className="text-xs font-medium text-gray-500 mt-0.5">Student: <span className="font-bold text-gray-700">{review.studentName}</span></p>
                                                    </div>
                                                </div>
                                                {review.status === 'Overdue' ? (
                                                    <span className="text-[10px] font-bold uppercase tracking-wider bg-red-50 text-red-700 px-2 py-1 rounded-md border border-red-100">Overdue</span>
                                                ) : (
                                                    <span className="text-[10px] font-bold uppercase tracking-wider bg-green-50 text-green-700 px-2 py-1 rounded-md border border-green-100">On Track</span>
                                                )}
                                            </div>
                                            
                                            <div className="bg-gray-50 p-3 rounded-xl flex justify-between items-center text-xs">
                                                <span className="font-medium text-gray-500">Assigned: {review.dateAssigned}</span>
                                                <span className="font-bold text-[#00000a]">{review.daysPending} days pending</span>
                                            </div>

                                            <div className="flex gap-2">
                                                <button 
                                                    onClick={() => handleSendReminder(review.studentName, review.documentType)}
                                                    className="flex-1 px-4 py-2 bg-gray-900 hover:bg-black text-white text-xs font-bold rounded-xl flex items-center justify-center transition-colors shadow-sm"
                                                >
                                                    <Send className="w-3.5 h-3.5 mr-2" /> Nudge Reviewer
                                                </button>
                                                <button 
                                                    onClick={() => handleReassignReview(review.studentName)}
                                                    className="px-4 py-2 border border-gray-200 text-gray-600 hover:bg-gray-50 text-xs font-bold rounded-xl transition-colors"
                                                >
                                                    Reassign
                                                </button>
                                            </div>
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
                                <h3 className="text-xs font-black text-red-500 uppercase tracking-widest mb-4 flex items-center">
                                    <AlertOctagon className="w-4 h-4 mr-1.5" /> Danger Zone
                                </h3>
                                
                                <div className="bg-white border-2 border-red-100 p-5 rounded-2xl flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4 mb-4">
                                    <div>
                                        <p className="font-bold text-[#00000a]">Remove from Active Committee</p>
                                        <p className="text-xs text-gray-500 mt-1">Prevent this evaluator from being assigned new documents. Existing reviews will remain active.</p>
                                    </div>
                                    <button className="w-full sm:w-auto px-4 py-2.5 bg-red-50 text-red-700 hover:bg-red-600 hover:text-white font-bold text-sm rounded-xl transition-colors flex items-center justify-center whitespace-nowrap">
                                        <UserMinus className="w-4 h-4 mr-2" /> Deactivate Account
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