import { useState, useEffect, useRef } from 'react';
import { 
    Search, Send, Paperclip, MoreVertical, 
    CheckCheck, Info, ShieldAlert, Users, 
    MessageSquarePlus, ArrowLeft, Building
} from 'lucide-react';
import { toast } from 'react-toastify';
import { AdminSidebar } from '../../components/Layout/EmployeeSidebar/AdminSidebar'; 
import { AdminTopNav } from '../../components/Layout/EmployeeTopnav/AdminTopNav';
import * as signalR from "@microsoft/signalr";
import { useMsal } from "@azure/msal-react";


// --- MOCK DATABASE: ACTIVE INBOX ---
const initialConversations = [
    { id: 'group_supervisors', name: 'All Supervisors', role: 'Broadcast Group', unread: 0, isGroup: true, lastMessage: 'Please submit your capacity updates.' },
    { id: 'chat1', name: 'Zandile Mkhize', role: 'Student', unread: 2, isGroup: false, isOnline: true, lastMessage: 'Can you please unlock my proposal submission?' },
    { id: 'chat2', name: 'Prof. K. Jones', role: 'Supervisor', unread: 0, isGroup: false, isOnline: false, lastMessage: 'I have submitted the leave request forms.' },
];

const initialMessageHistory = {
    'group_supervisors': [
        { id: 1, text: 'ATTENTION: The new semester allocation begins next week. Please ensure your maximum capacity limits are updated in the system.', sender: 'me', time: 'Monday, 08:00 AM' },
        { id: 2, text: 'Please submit your capacity updates.', sender: 'me', time: 'Yesterday, 14:00' }
    ],
    'chat1': [
        { id: 1, text: 'Good morning Admin. I made a mistake on my proposal upload.', sender: 'them', time: '09:14 AM' },
        { id: 2, text: 'Hi Zandile. I can reject the current one so you can re-upload. Should I do that now?', sender: 'me', time: '09:20 AM' },
        { id: 3, text: 'Yes please!', sender: 'them', time: '09:25 AM' },
        { id: 4, text: 'Can you please unlock my proposal submission?', sender: 'them', time: '09:25 AM' },
    ],
    'chat2': [
        { id: 1, text: 'Please ensure my account is set to "On Leave" from next week.', sender: 'them', time: 'Yesterday, 14:30' },
        { id: 2, text: 'Noted Prof Jones. I have updated your workload capacity.', sender: 'me', time: 'Yesterday, 15:00' },
        { id: 3, text: 'I have submitted the leave request forms.', sender: 'them', time: 'Yesterday, 15:45' },
    ]
};

// --- MOCK DATABASE: SYSTEM DIRECTORY ---
const systemDirectory = {
    groups: [
        { id: 'group_all', name: 'Everyone (Global Broadcast)', role: 'Broadcast Group', icon: Building, color: 'bg-red-100 text-red-700' },
        { id: 'group_supervisors', name: 'All Supervisors', role: 'Broadcast Group', icon: Users, color: 'bg-purple-100 text-purple-700' },
        { id: 'group_students', name: 'All Active Students', role: 'Broadcast Group', icon: Users, color: 'bg-blue-100 text-blue-700' },
        { id: 'group_evaluators', name: 'External Evaluators', role: 'Broadcast Group', icon: ShieldAlert, color: 'bg-amber-100 text-amber-700' },
    ],
    individuals: [
        { id: 'chat1', name: 'Zandile Mkhize', role: 'Student' },
        { id: 'chat2', name: 'Prof. K. Jones', role: 'Supervisor' },
        { id: 'chat3', name: 'Dr. P. Naidoo', role: 'Evaluator' },
        { id: 'chat4', name: 'Liam van der Merwe', role: 'Student' },
        { id: 'chat5', name: 'Dr. A. Smith', role: 'Supervisor' }
    ]
};

export const MessageInbox = () => {
    const { instance, accounts } = useMsal(); 
    const [isSidebarOpen, setIsSidebarOpen] = useState(false);
    
    // Core Chat State
    const [conversations, setConversations] = useState(initialConversations);
    const [messageHistory, setMessageHistory] = useState(initialMessageHistory);
    const [activeChat, setActiveChat] = useState(null);
    const [newMessage, setNewMessage] = useState('');
    const [inboxSearch, setInboxSearch] = useState('');
    const [connection, setConnection] = useState(null);
    
    // Compose Mode State
    const [isComposing, setIsComposing] = useState(false);
    const [directorySearch, setDirectorySearch] = useState('');

    const messagesEndRef = useRef(null);

    // Auto-scroll to bottom
    useEffect(() => {
        messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
    }, [messageHistory, activeChat]);

   
    useEffect(() => {
        if (!accounts || accounts.length === 0) return;

        const newConnection = new signalR.HubConnectionBuilder()
            .withUrl("https://localhost:7219/chathub", {
                accessTokenFactory: async () => {
                    try {
                        const response = await instance.acquireTokenSilent({
                            account: accounts[0],
                            scopes: [] 
                        });
                        
                        
                        return response.idToken; 
                        
                    } catch (err) {
                        console.error("Failed to fetch token for SignalR:", err);
                        return ""; 
                    }
                }
            })
            .withAutomaticReconnect()
            .build();

        setConnection(newConnection);
    }, [instance, accounts]);

    
    useEffect(() => {
        if (connection) {
            connection.start()
                .then(() => {
                    console.log("Connected to SignalR!");
                    toast.success("Live chat connected.");
                    
                    // Listen for Direct Messages
                    connection.on("ReceiveMessage", (message) => {
                        console.log("New Direct Message:", message);
                        
                    });

                    // Listen for Broadcasts
                    connection.on("ReceiveBroadcast", (message) => {
                        console.log("New Broadcast:", message);
                       
                    });
                })
                .catch(e => {
                    console.log("Connection failed: ", e);
                    toast.error("Could not connect to live chat server.");
                });
        }
    }, [connection]);

    // Handle selecting a chat from the left inbox
    const handleChatSelect = (chat) => {
        setActiveChat(chat);
        setIsComposing(false);
        
        // Mark as read
        if (chat.unread > 0) {
            setConversations(prev => prev.map(c => c.id === chat.id ? { ...c, unread: 0 } : c));
        }
    };

    // Handle starting a new message from the directory
    const handleStartNewChat = (contact) => {
        let existingChat = conversations.find(c => c.id === contact.id);
        
        if (!existingChat) {
            existingChat = {
                id: contact.id,
                name: contact.name,
                role: contact.role,
                unread: 0,
                isGroup: contact.role === 'Broadcast Group',
                isOnline: false,
                lastMessage: 'Drafting new message...'
            };
            setConversations([existingChat, ...conversations]);
            setMessageHistory({ ...messageHistory, [contact.id]: [] });
        }
        
        setActiveChat(existingChat);
        setIsComposing(false);
        setDirectorySearch('');
    };

    // Send a message
    const handleSendMessage = async (e) => {
        e.preventDefault();
        if (!newMessage.trim() || !activeChat) return;

        try {
            if (activeChat.isGroup) {
                // Send to the C# SendBroadcast method
                await connection.invoke("SendBroadcast", activeChat.name, newMessage);
                toast.success(`Broadcast sent to ${activeChat.name}`);
            } else {
                // Send to the C# SendDirectMessage method
                await connection.invoke("SendDirectMessage", activeChat.id, newMessage);
            }
            
            // Locally update the UI for immediate feedback
            const newMsgObj = {
                id: Date.now(),
                text: newMessage,
                sender: 'me',
                time: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })
            };

            setMessageHistory(prev => ({
                ...prev,
                [activeChat.id]: [...(prev[activeChat.id] || []), newMsgObj]
            }));

            setConversations(prev => prev.map(c => 
                c.id === activeChat.id ? { ...c, lastMessage: newMessage } : c
            ));

            setNewMessage(''); // Clear the input box
        } catch (error) {
            console.error("Failed to send message:", error);
            toast.error("Failed to send message. Are you connected to the server?");
        }
    };

    // Filtering
    const filteredInbox = conversations.filter(chat => 
        chat.name.toLowerCase().includes(inboxSearch.toLowerCase()) ||
        chat.role.toLowerCase().includes(inboxSearch.toLowerCase())
    );

    const filteredDirGroups = systemDirectory.groups.filter(g => g.name.toLowerCase().includes(directorySearch.toLowerCase()));
    const filteredDirIndividuals = systemDirectory.individuals.filter(i => i.name.toLowerCase().includes(directorySearch.toLowerCase()));

    return (
        <div className="flex h-screen bg-[#F8FAFC] font-sans overflow-hidden">
            <AdminSidebar isOpen={isSidebarOpen} onClose={() => setIsSidebarOpen(false)} />

            <div className="flex-1 flex flex-col h-screen overflow-hidden relative">
                <AdminTopNav onMenuClick={() => setIsSidebarOpen(true)} />

                <main className="flex-1 overflow-hidden p-4 md:p-8 flex flex-col">
                    
                    <div className="max-w-[1400px] mx-auto w-full mb-6 flex justify-between items-end">
                        <div>
                            <h1 className="text-3xl font-black text-[#00000a] tracking-tight">System Inbox</h1>
                            <p className="text-gray-500 font-medium mt-1">Real-time communication and global broadcasts.</p>
                        </div>
                    </div>

                    <div className="max-w-[1400px] mx-auto w-full flex-1 flex flex-col lg:flex-row bg-white rounded-3xl shadow-[0_8px_30px_rgb(0,0,0,0.04)] border border-gray-100 overflow-hidden min-h-0">
                        
                        {/* --- LEFT COLUMN: INBOX --- */}
                        <div className="w-full lg:w-96 flex flex-col border-r border-gray-100 flex-shrink-0 bg-gray-50/30">
                            
                            <div className="p-6 border-b border-gray-100 bg-white">
                                <button 
                                    onClick={() => { setIsComposing(true); setActiveChat(null); }}
                                    className="w-full mb-4 bg-[#00000a] hover:bg-[#152542] text-white font-bold py-3 px-4 rounded-xl flex items-center justify-center transition-all shadow-md"
                                >
                                    <MessageSquarePlus className="w-5 h-5 mr-2 text-[#F4C132]" />
                                    New Message / Broadcast
                                </button>
                                <div className="relative">
                                    <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400 w-5 h-5" />
                                    <input 
                                        type="text" 
                                        placeholder="Search inbox..." 
                                        value={inboxSearch}
                                        onChange={(e) => setInboxSearch(e.target.value)}
                                        className="w-full pl-10 pr-4 py-2.5 bg-[#F8FAFC] border border-gray-200 rounded-xl text-sm font-medium focus:outline-none focus:ring-2 focus:ring-[#F4C132]"
                                    />
                                </div>
                            </div>

                            <div className="flex-1 overflow-y-auto custom-scrollbar">
                                {filteredInbox.map((chat) => (
                                    <div 
                                        key={chat.id}
                                        onClick={() => handleChatSelect(chat)}
                                        className={`p-4 border-b border-gray-100 cursor-pointer transition-colors relative flex items-start gap-4 ${
                                            activeChat?.id === chat.id ? 'bg-blue-50/50' : 'hover:bg-gray-50'
                                        }`}
                                    >
                                        {activeChat?.id === chat.id && (
                                            <div className="absolute left-0 top-0 bottom-0 w-1 bg-[#F4C132]" />
                                        )}
                                        
                                        <div className="relative flex-shrink-0">
                                            <div className={`w-12 h-12 rounded-2xl flex items-center justify-center font-bold text-lg shadow-sm ${chat.isGroup ? 'bg-indigo-100 text-indigo-700' : 'bg-[#00000a] text-white'}`}>
                                                {chat.isGroup ? <Users className="w-6 h-6" /> : chat.name.charAt(0)}
                                            </div>
                                            {chat.isOnline && !chat.isGroup && (
                                                <div className="absolute -bottom-1 -right-1 w-4 h-4 bg-green-500 border-2 border-white rounded-full"></div>
                                            )}
                                        </div>

                                        <div className="flex-1 min-w-0">
                                            <div className="flex justify-between items-center mb-1">
                                                <h3 className="font-bold text-[#00000a] truncate pr-2">{chat.name}</h3>
                                                {chat.unread > 0 && (
                                                    <span className="bg-[#F4C132] text-[#00000a] text-[10px] font-black px-2 py-0.5 rounded-full">
                                                        {chat.unread}
                                                    </span>
                                                )}
                                            </div>
                                            <p className={`text-[10px] font-bold uppercase tracking-wider mb-1.5 ${chat.isGroup ? 'text-indigo-600' : 'text-gray-500'}`}>
                                                {chat.role}
                                            </p>
                                            <p className={`text-sm truncate ${chat.unread > 0 ? 'font-bold text-[#00000a]' : 'text-gray-500 font-medium'}`}>
                                                {chat.lastMessage}
                                            </p>
                                        </div>
                                    </div>
                                ))}
                            </div>
                        </div>

                        {/* --- RIGHT COLUMN: DYNAMIC AREA --- */}
                        <div className="flex-1 flex flex-col bg-white h-full relative">
                            
                            {/* STATE 1: COMPOSE / DIRECTORY MODE */}
                            {isComposing ? (
                                <div className="flex-1 flex flex-col animate-in fade-in duration-300">
                                    <div className="p-6 border-b border-gray-100 bg-white shadow-sm flex items-center gap-4">
                                        <button onClick={() => setIsComposing(false)} className="p-2 bg-gray-100 hover:bg-gray-200 rounded-xl transition-colors">
                                            <ArrowLeft className="w-5 h-5 text-[#00000a]" />
                                        </button>
                                        <div>
                                            <h2 className="text-xl font-black text-[#00000a]">Select Recipient</h2>
                                            <p className="text-sm font-medium text-gray-500">Choose a user or broadcast group</p>
                                        </div>
                                    </div>

                                    <div className="p-6 border-b border-gray-50 bg-[#F8FAFC]">
                                        <div className="relative max-w-lg">
                                            <Search className="absolute left-4 top-1/2 transform -translate-y-1/2 text-gray-400 w-5 h-5" />
                                            <input 
                                                type="text" 
                                                placeholder="Search entire directory..." 
                                                value={directorySearch}
                                                onChange={(e) => setDirectorySearch(e.target.value)}
                                                className="w-full pl-11 pr-4 py-3 bg-white border border-gray-200 rounded-xl text-sm font-bold focus:outline-none focus:ring-2 focus:ring-[#F4C132] shadow-sm"
                                            />
                                        </div>
                                    </div>

                                    <div className="flex-1 overflow-y-auto p-6 space-y-8 custom-scrollbar">
                                        
                                        {/* Broadcast Groups */}
                                        {filteredDirGroups.length > 0 && (
                                            <div>
                                                <h3 className="text-xs font-black text-gray-400 uppercase tracking-widest mb-4">Broadcast Channels</h3>
                                                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                                                    {filteredDirGroups.map(group => {
                                                        const Icon = group.icon;
                                                        return (
                                                            <div 
                                                                key={group.id} 
                                                                onClick={() => handleStartNewChat(group)}
                                                                className="flex items-center gap-4 p-4 border border-gray-200 rounded-2xl hover:border-indigo-300 hover:bg-indigo-50/50 cursor-pointer transition-all shadow-sm group"
                                                            >
                                                                <div className={`w-12 h-12 rounded-xl flex items-center justify-center ${group.color} group-hover:scale-105 transition-transform`}>
                                                                    <Icon className="w-6 h-6" />
                                                                </div>
                                                                <div>
                                                                    <p className="font-bold text-[#00000a]">{group.name}</p>
                                                                    <p className="text-xs font-bold text-gray-500 uppercase mt-0.5">{group.role}</p>
                                                                </div>
                                                            </div>
                                                        );
                                                    })}
                                                </div>
                                            </div>
                                        )}

                                        {/* Individuals */}
                                        {filteredDirIndividuals.length > 0 && (
                                            <div>
                                                <h3 className="text-xs font-black text-gray-400 uppercase tracking-widest mb-4">Individual Contacts</h3>
                                                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-3">
                                                    {filteredDirIndividuals.map(person => (
                                                        <div 
                                                            key={person.id}
                                                            onClick={() => handleStartNewChat(person)} 
                                                            className="flex items-center gap-3 p-3 border border-gray-100 rounded-xl hover:border-gray-300 hover:shadow-sm cursor-pointer transition-all"
                                                        >
                                                            <div className="w-10 h-10 rounded-full bg-gray-100 text-[#00000a] flex items-center justify-center font-bold text-sm">
                                                                {person.name.charAt(0)}
                                                            </div>
                                                            <div>
                                                                <p className="font-bold text-[#00000a] text-sm truncate">{person.name}</p>
                                                                <p className="text-[10px] font-bold text-gray-500 uppercase mt-0.5">{person.role}</p>
                                                            </div>
                                                        </div>
                                                    ))}
                                                </div>
                                            </div>
                                        )}
                                    </div>
                                </div>
                            ) : 
                            
                            /* STATE 2: ACTIVE CHAT MODE */
                            activeChat ? (
                                <div className="flex-1 flex flex-col bg-white h-full relative animate-in fade-in duration-300">
                                    {/* Chat Header */}
                                    <div className="p-6 border-b border-gray-100 flex justify-between items-center bg-white shadow-sm z-10">
                                        <div className="flex items-center gap-4">
                                            <div className={`w-12 h-12 rounded-2xl flex items-center justify-center font-bold text-lg ${activeChat.isGroup ? 'bg-indigo-100 text-indigo-700' : 'bg-[#00000a] text-white'}`}>
                                                {activeChat.isGroup ? <Users className="w-6 h-6" /> : activeChat.name.charAt(0)}
                                            </div>
                                            <div>
                                                <div className="flex items-center gap-2">
                                                    <h2 className="text-xl font-black text-[#00000a]">{activeChat.name}</h2>
                                                    {activeChat.isGroup && <span className="bg-red-100 text-red-700 text-[10px] font-black uppercase tracking-wider px-2 py-0.5 rounded border border-red-200">Broadcast</span>}
                                                </div>
                                                <p className="text-sm font-medium text-gray-500 flex items-center mt-0.5">
                                                    {!activeChat.isGroup && (
                                                        <span className={`w-2 h-2 rounded-full mr-2 ${activeChat.isOnline ? 'bg-green-500' : 'bg-gray-300'}`}></span>
                                                    )}
                                                    {activeChat.isGroup ? 'Multiple Recipients' : activeChat.isOnline ? 'Online via Portal' : 'Offline'}
                                                </p>
                                            </div>
                                        </div>
                                        <div className="flex items-center gap-2">
                                            <button className="p-2 text-gray-400 hover:text-[#00000a] hover:bg-gray-100 rounded-xl transition-colors">
                                                <Info className="w-5 h-5" />
                                            </button>
                                        </div>
                                    </div>

                                    {/* Chat History */}
                                    <div className="flex-1 overflow-y-auto p-6 space-y-6 bg-[#F8FAFC]/50 custom-scrollbar">
                                        <div className="text-center">
                                            <span className="text-xs font-bold text-gray-400 bg-gray-100 px-3 py-1 rounded-full">
                                                {activeChat.isGroup ? 'Admin Broadcast Channel (Replies are private)' : 'End-to-End Encrypted Chat'}
                                            </span>
                                        </div>

                                        {(messageHistory[activeChat.id] || []).length === 0 ? (
                                            <div className="flex flex-col items-center justify-center h-full text-gray-400">
                                                {activeChat.isGroup ? <Users className="w-12 h-12 mb-3 text-gray-300" /> : <ShieldAlert className="w-12 h-12 mb-3 text-gray-300" />}
                                                <p className="font-medium">{activeChat.isGroup ? 'No broadcasts sent yet.' : 'No messages yet.'}</p>
                                                <p className="text-sm">Start typing below.</p>
                                            </div>
                                        ) : (
                                            (messageHistory[activeChat.id] || []).map((msg) => (
                                                <div key={msg.id} className={`flex flex-col ${msg.sender === 'me' ? 'items-end' : 'items-start'}`}>
                                                    <div className={`max-w-[85%] lg:max-w-[70%] px-5 py-3.5 rounded-2xl ${
                                                        msg.sender === 'me' 
                                                        ? 'bg-[#00000a] text-white rounded-br-sm shadow-md' 
                                                        : activeChat.isGroup 
                                                            ? 'bg-indigo-50 border border-indigo-100 text-indigo-900 rounded-bl-sm shadow-sm'
                                                            : 'bg-white border border-gray-100 text-[#00000a] rounded-bl-sm shadow-sm'
                                                    }`}>
                                                        <p className="text-sm font-medium leading-relaxed">{msg.text}</p>
                                                    </div>
                                                    <div className="flex items-center gap-1 mt-1.5 px-1">
                                                        <span className="text-[10px] font-bold text-gray-400">{msg.time}</span>
                                                        {msg.sender === 'me' && <CheckCheck className="w-3.5 h-3.5 text-blue-500" />}
                                                    </div>
                                                </div>
                                            ))
                                        )}
                                        <div ref={messagesEndRef} />
                                    </div>

                                    {/* Chat Input Area */}
                                    <div className="p-4 md:p-6 bg-white border-t border-gray-100">
                                        <form onSubmit={handleSendMessage} className="flex items-end gap-3">
                                            <button type="button" className="p-3.5 text-gray-400 hover:text-[#00000a] bg-[#F8FAFC] hover:bg-gray-100 rounded-xl transition-colors">
                                                <Paperclip className="w-5 h-5" />
                                            </button>
                                            <div className="flex-1 bg-[#F8FAFC] border border-gray-200 rounded-2xl overflow-hidden focus-within:ring-2 focus-within:ring-[#F4C132] focus-within:border-transparent transition-all relative">
                                                {activeChat.isGroup && (
                                                    <div className="absolute top-0 left-0 right-0 bg-red-100 text-red-700 text-[10px] font-black uppercase tracking-widest px-4 py-1 flex items-center z-10 border-b border-red-200">
                                                        <ShieldAlert className="w-3 h-3 mr-1" /> Broadcasting to multiple users
                                                    </div>
                                                )}
                                                <textarea 
                                                    value={newMessage}
                                                    onChange={(e) => setNewMessage(e.target.value)}
                                                    onKeyDown={(e) => {
                                                        if (e.key === 'Enter' && !e.shiftKey) {
                                                            e.preventDefault();
                                                            handleSendMessage(e);
                                                        }
                                                    }}
                                                    placeholder={activeChat.isGroup ? "Type broadcast message..." : `Reply to ${activeChat.name.split(' ')[0]}...`}
                                                    className={`w-full max-h-32 min-h-[52px] bg-transparent text-sm font-medium text-[#00000a] placeholder-gray-400 p-4 resize-none focus:outline-none custom-scrollbar ${activeChat.isGroup ? 'pt-8' : ''}`}
                                                    rows={1}
                                                />
                                            </div>
                                            <button 
                                                type="submit"
                                                disabled={!newMessage.trim()}
                                                className={`p-3.5 rounded-xl flex items-center justify-center transition-all shadow-md ${
                                                    newMessage.trim() ? 'bg-[#F4C132] hover:bg-[#d8a829] text-[#00000a] scale-100' : 'bg-gray-100 text-gray-400 scale-95 cursor-not-allowed'
                                                }`}
                                            >
                                                <Send className="w-5 h-5" />
                                            </button>
                                        </form>
                                    </div>
                                </div>
                            ) : 
                            
                            /* STATE 3: EMPTY STATE */
                            (
                                <div className="flex-1 flex flex-col items-center justify-center bg-gray-50/50">
                                    <div className="bg-white p-6 rounded-full shadow-sm border border-gray-100 mb-4">
                                        <Search className="w-8 h-8 text-gray-300" />
                                    </div>
                                    <h3 className="text-xl font-bold text-[#00000a]">No Conversation Selected</h3>
                                    <p className="text-sm text-gray-500 mt-1 max-w-xs text-center">Choose a contact from the left menu or click New Message to broadcast.</p>
                                </div>
                            )}
                        </div>
                    </div>
                </main>
            </div>
        </div>
    );
};