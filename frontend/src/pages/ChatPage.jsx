import React, { useState, useEffect, useRef } from 'react';
import { useLocation } from 'react-router-dom';
import api from '../services/api';
import useAuthStore from '../stores/useAuthStore';
import useSocket from '../hooks/useSocket';
import { Search, MoreVertical, Phone, Video, Info, User, Check, CheckCheck, Loader2 } from 'lucide-react';
import moment from 'moment';
import ChatInput from '../components/chat/ChatInput';

const ChatPage = () => {
  const { user } = useAuthStore();
  const { socket } = useSocket();
  const location = useLocation();
  const [conversations, setConversations] = useState([]);
  const [activeContact, setActiveContact] = useState(null);
  const [messages, setMessages] = useState([]);
  const [loading, setLoading] = useState({ conv: false, msg: false });
  const messagesEndRef = useRef(null);

  const queryParams = new URLSearchParams(location.search);
  const initialContactId = queryParams.get('userId');

  useEffect(() => {
    fetchConversations();
  }, []);

  useEffect(() => {
    if (initialContactId) {
       const existing = conversations.find(c => c.id === initialContactId);
       if (existing) {
         setActiveContact(existing);
       } else {
         fetchInitialUser(initialContactId);
       }
    }
  }, [initialContactId, conversations]);

  const fetchInitialUser = async (id) => {
    try {
      const res = await api.get(`/profiles/${id}`);
      const userData = res.data.user || res.data; 
      const newUser = {
        id: userData.id || id,
        fullName: userData.fullName || (userData.user?.fullName),
        avatar: userData.avatar || (userData.user?.avatar),
        isNew: true
      };
      setActiveContact(newUser);
    } catch (err) {
      console.error('Fetch Initial User Error:', err);
    }
  };

  useEffect(() => {
    if (activeContact) {
      fetchMessages(activeContact.id);
    }
  }, [activeContact]);

  useEffect(() => {
    if (socket) {
      socket.on('new_message', (msg) => {
        if (activeContact && (msg.senderId === activeContact.id || msg.receiverId === activeContact.id)) {
          setMessages((prev) => [...prev, msg]);
          scrollToBottom();
          // Mark as read via API
          api.post(`/messages/mark-read/${activeContact.id}`);
        }
        fetchConversations(); // Refresh sidebar
      });
    }
    return () => {
      if (socket) socket.off('new_message');
    };
  }, [socket, activeContact]);

  const scrollToBottom = () => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  };

  const fetchConversations = async () => {
    setLoading(prev => ({ ...prev, conv: true }));
    try {
      const res = await api.get('/messages/conversations');
      setConversations(res.data);
    } catch (err) {
      console.error('Fetch Conversations Error:', err);
    } finally {
      setLoading(prev => ({ ...prev, conv: false }));
    }
  };

  const fetchMessages = async (contactId) => {
    setLoading(prev => ({ ...prev, msg: true }));
    try {
      const res = await api.get(`/messages/${contactId}`);
      setMessages(res.data);
      setTimeout(scrollToBottom, 50);
    } catch (err) {
      console.error('Fetch Messages Error:', err);
    } finally {
      setLoading(prev => ({ ...prev, msg: false }));
    }
  };

  const handleSelectContact = (contact) => {
    setActiveContact(contact);
  };

  const handleSendMessage = async (content) => {
    if (!activeContact) return;
    try {
      const res = await api.post('/messages', {
        receiverId: activeContact.id,
        content
      });
      setMessages([...messages, res.data]);
      fetchConversations(); // Update last message in sidebar
      setTimeout(scrollToBottom, 50);
    } catch (err) {
      console.error('Send Message Error:', err);
    }
  };

  return (
    <div className="h-[calc(100vh-140px)] flex bg-white dark:bg-slate-900 rounded-[32px] overflow-hidden shadow-2xl border border-slate-100 dark:border-slate-800 animate-in fade-in slide-in-from-bottom-5 duration-700">
      {/* Sidebar */}
      <div className="w-full md:w-80 lg:w-96 border-r border-slate-100 dark:border-slate-800 flex flex-col h-full bg-slate-50/50 dark:bg-slate-950/20">
        <div className="p-6">
          <h2 className="text-2xl font-black text-slate-900 dark:text-white mb-6">Trò chuyện</h2>
          <div className="relative">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" size={18} />
            <input
              type="text"
              placeholder="Tìm kiếm hội thoại..."
              className="w-full pl-10 pr-4 py-3 bg-white dark:bg-slate-800 border-none rounded-2xl text-sm focus:ring-2 focus:ring-blue-500 shadow-sm"
            />
          </div>
        </div>

        <div className="flex-1 overflow-y-auto px-3 space-y-1">
          {conversations.map((conv) => (
            <button
              key={conv.id}
              onClick={() => handleSelectContact(conv)}
              className={`w-full flex items-center gap-4 p-4 rounded-3xl transition-all ${
                activeContact?.id === conv.id 
                ? 'bg-white dark:bg-slate-800 shadow-xl shadow-slate-200/50 dark:shadow-none translate-x-2' 
                : 'hover:bg-white/50 dark:hover:bg-slate-800/50'
              }`}
            >
              <div className="relative">
                <img 
                  src={conv.avatar ? (conv.avatar.startsWith('http') ? conv.avatar : `http://localhost:5000${conv.avatar}`) : `https://ui-avatars.com/api/?name=${conv.fullName}`} 
                  className="w-12 h-12 rounded-2xl object-cover" 
                  alt={conv.fullName} 
                />
                <div className="absolute -bottom-1 -right-1 w-4 h-4 bg-green-500 border-2 border-white dark:border-slate-900 rounded-full"></div>
              </div>
              <div className="flex-1 text-left min-w-0">
                <div className="flex justify-between items-baseline mb-0.5">
                  <span className="font-bold text-slate-900 dark:text-white truncate">{conv.fullName}</span>
                  <span className="text-[10px] text-slate-400 font-medium">{moment(conv.lastMessageTime).format('HH:mm')}</span>
                </div>
                <div className="flex justify-between items-center">
                  <p className={`text-xs truncate ${conv.unreadCount > 0 ? 'text-slate-900 dark:text-white font-bold' : 'text-slate-500'}`}>
                    {conv.lastMessage}
                  </p>
                  {conv.unreadCount > 0 && (
                    <span className="bg-blue-600 text-white text-[10px] font-black px-1.5 py-0.5 rounded-full min-w-[18px] text-center">
                      {conv.unreadCount}
                    </span>
                  )}
                </div>
              </div>
            </button>
          ))}
          {conversations.length === 0 && !loading.conv && (
            <div className="text-center py-12">
               <User className="mx-auto text-slate-300 mb-2" size={32} />
               <p className="text-xs text-slate-400 font-medium">Chưa có hội thoại nào</p>
            </div>
          )}
        </div>
      </div>

      {/* Main Chat Area */}
      <div className="flex-1 flex flex-col h-full bg-white dark:bg-slate-900">
        {activeContact ? (
          <>
            {/* Chat Header */}
            <div className="p-4 md:p-6 border-b border-slate-100 dark:border-slate-800 flex items-center justify-between bg-white/80 dark:bg-slate-900/80 backdrop-blur-md sticky top-0 z-10">
              <div className="flex items-center gap-4">
                 <img 
                    src={activeContact.avatar ? (activeContact.avatar.startsWith('http') ? activeContact.avatar : `http://localhost:5000${activeContact.avatar}`) : `https://ui-avatars.com/api/?name=${activeContact.fullName}`} 
                    className="w-10 h-10 rounded-xl" 
                    alt={activeContact.fullName} 
                 />
                 <div>
                    <h3 className="font-bold text-slate-900 dark:text-white leading-tight">{activeContact.fullName}</h3>
                    <p className="text-[11px] text-green-500 font-bold flex items-center gap-1">
                      <span className="w-1.5 h-1.5 bg-green-500 rounded-full animate-pulse"></span> {activeContact.isNew ? 'Bắt đầu hội thoại mới' : 'Đang trực tuyến'}
                    </p>
                 </div>
              </div>
              <div className="flex items-center gap-1">
                 <button className="p-2.5 text-slate-400 hover:text-blue-500 hover:bg-blue-50 dark:hover:bg-blue-500/10 rounded-xl transition-all"><Phone size={18}/></button>
                 <button className="p-2.5 text-slate-400 hover:text-blue-500 hover:bg-blue-50 dark:hover:bg-blue-500/10 rounded-xl transition-all"><Video size={18}/></button>
                 <button className="p-2.5 text-slate-400 hover:text-blue-500 hover:bg-blue-50 dark:hover:bg-blue-500/10 rounded-xl transition-all"><Info size={18}/></button>
              </div>
            </div>

            {/* Messages Area */}
            <div className="flex-1 overflow-y-auto p-6 space-y-6 scrollbar-hide">
              {messages.map((msg, idx) => {
                const isMe = msg.senderId === user.id;
                return (
                  <div key={msg.id} className={`flex ${isMe ? 'justify-end' : 'justify-start'} animate-in zoom-in-95 duration-300`}>
                    <div className={`max-w-[70%] group`}>
                      {!isMe && (
                        <p className="text-[10px] font-bold text-slate-400 mb-1 ml-1 uppercase tracking-widest">{activeContact.fullName}</p>
                      )}
                      <div className={`p-4 rounded-3xl text-sm relative ${
                        isMe 
                        ? 'bg-blue-600 text-white rounded-tr-none' 
                        : 'bg-slate-100 dark:bg-slate-800 text-slate-800 dark:text-slate-200 rounded-tl-none'
                      }`}>
                         <p className="leading-relaxed">{msg.content}</p>
                         <div className={`absolute bottom-[-18px] ${isMe ? 'right-0' : 'left-0'} opacity-0 group-hover:opacity-100 transition-opacity flex items-center gap-1 text-[9px] font-bold text-slate-400`}>
                            {moment(msg.createdAt).format('HH:mm')}
                            {isMe && (msg.isRead ? <CheckCheck size={10} className="text-blue-500" /> : <Check size={10}/>)}
                         </div>
                      </div>
                    </div>
                  </div>
                );
              })}
              <div ref={messagesEndRef} />
            </div>

            {/* Chat Input */}
            <ChatInput onSend={handleSendMessage} loading={loading.msg} />
          </>
        ) : (
          <div className="flex-1 flex flex-col items-center justify-center text-center p-10 bg-slate-50/20 dark:bg-slate-950/20">
            <div className="w-24 h-24 bg-white dark:bg-slate-800 rounded-[40px] flex items-center justify-center mb-8 shadow-2xl shadow-slate-200/50 dark:shadow-none border border-slate-100 dark:border-slate-800 transform hover:scale-110 transition-transform duration-500">
               <Video size={40} className="text-slate-300" />
            </div>
            <h3 className="text-2xl font-black text-slate-900 dark:text-white mb-2 tracking-tight">Trung tâm Tin nhắn</h3>
            <p className="text-slate-400 text-sm max-w-sm font-medium">
              Chọn một hội thoại phía bên trái hoặc bắt đầu trò chuyện mới từ hồ sơ của ứng viên/khách hàng.
            </p>
          </div>
        )}
      </div>
    </div>
  );
};

export default ChatPage;
