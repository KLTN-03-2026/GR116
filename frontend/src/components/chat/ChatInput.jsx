import React, { useState } from 'react';
import { Send, Smile, Paperclip } from 'lucide-react';

const ChatInput = ({ onSend, loading }) => {
  const [text, setText] = useState('');

  const handleSubmit = (e) => {
    e.preventDefault();
    if (text.trim() && !loading) {
      onSend(text);
      setText('');
    }
  };

  const handleKeyPress = (e) => {
    if (e.key === 'Enter' && !e.shiftKey) {
      handleSubmit(e);
    }
  };

  return (
    <form onSubmit={handleSubmit} className="p-4 bg-white dark:bg-slate-900 border-t border-slate-100 dark:border-slate-800">
      <div className="flex items-end gap-2 bg-slate-50 dark:bg-slate-800 p-2 rounded-2xl border border-slate-200 dark:border-slate-700 focus-within:ring-2 focus-within:ring-blue-500/20 transition-all">
        <button 
          type="button" 
          className="p-2 text-slate-400 hover:text-blue-500 transition-colors"
        >
          <Paperclip size={20} />
        </button>
        
        <textarea
          rows="1"
          value={text}
          onChange={(e) => setText(e.target.value)}
          onKeyDown={handleKeyPress}
          placeholder="Viết tin nhắn..."
          className="flex-1 bg-transparent border-none focus:ring-0 text-sm py-2 max-h-32 resize-none dark:text-white"
        />

        <button 
          type="button" 
          className="p-2 text-slate-400 hover:text-yellow-500 transition-colors"
        >
          <Smile size={20} />
        </button>

        <button
          type="submit"
          disabled={!text.trim() || loading}
          className="p-2 bg-blue-600 text-white rounded-xl hover:bg-blue-700 disabled:opacity-50 disabled:grayscale transition-all shadow-lg shadow-blue-500/20"
        >
          <Send size={18} />
        </button>
      </div>
      <p className="text-[10px] text-slate-400 mt-2 ml-4">Nhấn Enter để gửi, Shift + Enter để xuống dòng</p>
    </form>
  );
};

export default ChatInput;
