import React, { useState, useEffect, useRef } from 'react';
import api from '../../services/api';
import useAuthStore from '../../stores/useAuthStore';
import { Send, User, MoreHorizontal, Smile, Paperclip } from 'lucide-react';
import moment from 'moment';

const ChatBox = ({ receiverId, receiverName }) => {
  const [messages, setMessages] = useState([]);
  const [text, setText] = useState('');
  const { user: currentUser } = useAuthStore();
  const scrollRef = useRef();

  useEffect(() => {
    const fetchMessages = async () => {
      try {
        const res = await api.get(`/messages/${receiverId}`);
        setMessages(res.data);
      } catch (err) {
        console.error('Failed to fetch messages');
      }
    };
    if (receiverId) fetchMessages();
  }, [receiverId]);

  useEffect(() => {
    scrollRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages]);

  const handleSend = async (e) => {
    e.preventDefault();
    if (!text.trim()) return;
    try {
      const res = await api.post('/messages', { receiverId, content: text });
      setMessages((prev) => [...prev, res.data]);
      setText('');
    } catch (err) {
      console.error('Send error');
    }
  };

  return (
    <div className="card-premium h-[600px] flex flex-col bg-white dark:bg-slate-900 border-none overflow-hidden">
      {/* Chat Header */}
      <div className="p-4 border-b border-slate-100 dark:border-slate-800 flex items-center justify-between bg-white/50 dark:bg-slate-900/50 backdrop-blur-md">
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 rounded-full bg-blue-100 dark:bg-blue-900/30 flex items-center justify-center text-blue-600">
            <User size={20} />
          </div>
          <div>
            <h3 className="font-bold text-slate-900 dark:text-white leading-none">{receiverName}</h3>
            <span className="text-[10px] text-green-500 font-bold uppercase tracking-widest flex items-center gap-1 mt-1">
              <span className="w-1.5 h-1.5 bg-green-500 rounded-full animate-pulse"></span> Trực tuyến
            </span>
          </div>
        </div>
        <button className="p-2 text-slate-400 hover:text-slate-600 dark:hover:text-slate-200 transition-colors">
          <MoreHorizontal size={20} />
        </button>
      </div>

      {/* Messages Area */}
      <div className="flex-1 overflow-y-auto p-6 space-y-6 bg-slate-50/30 dark:bg-slate-950/20">
        {messages.map((msg, idx) => {
          const isMe = msg.senderId === currentUser.id;
          return (
            <div key={idx} className={`flex ${isMe ? 'justify-end' : 'justify-start'} animate-in slide-in-from-${isMe ? 'right' : 'left'} duration-300`}>
              <div className={`max-w-[75%] space-y-1 ${isMe ? 'items-end' : 'items-start'} flex flex-col`}>
                <div className={`p-4 rounded-2xl text-sm font-medium leading-relaxed ${
                  isMe 
                    ? 'bg-blue-600 text-white rounded-tr-none' 
                    : 'bg-white dark:bg-slate-800 text-slate-700 dark:text-slate-200 rounded-tl-none border border-slate-100 dark:border-slate-800'
                }`}>
                  {msg.content}
                </div>
                <span className="text-[10px] text-slate-400 font-bold px-1 uppercase tracking-tight">
                  {moment(msg.createdAt).format('HH:mm')}
                </span>
              </div>
            </div>
          );
        })}
        <div ref={scrollRef} />
      </div>

      {/* Input Area */}
      <form onSubmit={handleSend} className="p-4 bg-white dark:bg-slate-900 border-t border-slate-100 dark:border-slate-800">
        <div className="relative flex items-center gap-2">
          <button type="button" className="p-2 text-slate-400 hover:text-blue-600 transition-colors">
            <Paperclip size={20} />
          </button>
          <input
            type="text"
            className="flex-1 bg-slate-50 dark:bg-slate-800 border-none rounded-xl px-4 py-3 text-sm text-slate-900 dark:text-white placeholder-slate-400 focus:ring-2 focus:ring-blue-600 outline-none transition-all"
            placeholder="Viết tin nhắn của bạn..."
            value={text}
            onChange={(e) => setText(e.target.value)}
          />
          <button type="button" className="p-2 text-slate-400 hover:text-blue-600 transition-colors">
            <Smile size={20} />
          </button>
          <button 
            type="submit"
            className="p-3 bg-blue-600 text-white rounded-xl hover:bg-blue-700 active:scale-95 transition-all"
          >
            <Send size={18} />
          </button>
        </div>
      </form>
    </div>
  );
};

export default ChatBox;
