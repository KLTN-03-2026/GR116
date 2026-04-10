import React, { useState, useEffect } from 'react';
import { Bell, CheckCircle2, Info, AlertTriangle, Clock, X, Trash2 } from 'lucide-react';
import useSocket from '../../hooks/useSocket';
import moment from 'moment';

const AdminNotificationDropdown = () => {
  const [notifications, setNotifications] = useState([]);
  const [isOpen, setIsOpen] = useState(false);
  const { socket } = useSocket();

  useEffect(() => {
    if (!socket) return;
    
    const handleNotification = (notif) => {
      setNotifications(prev => [
        { ...notif, id: Date.now(), isRead: false, createdAt: new Date() },
        ...prev
      ]);
    };

    socket.on('notification', handleNotification);
    return () => socket.off('notification', handleNotification);
  }, [socket]);

  const unreadCount = notifications.filter(n => !n.isRead).length;

  const markAllAsRead = () => {
    setNotifications(prev => prev.map(n => ({ ...n, isRead: true })));
  };

  const clearAll = () => {
    setNotifications([]);
    setIsOpen(false);
  };

  const getIcon = (type) => {
    switch (type) {
      case 'success': return <div className="p-1.5 bg-green-500/10 rounded-lg text-green-500"><CheckCircle2 size={14} /></div>;
      case 'warning': return <div className="p-1.5 bg-yellow-500/10 rounded-lg text-yellow-500"><AlertTriangle size={14} /></div>;
      case 'error':   return <div className="p-1.5 bg-red-500/10 rounded-lg text-red-500"><X size={14} /></div>;
      default:        return <div className="p-1.5 bg-blue-500/10 rounded-lg text-blue-500"><Info size={14} /></div>;
    }
  };

  return (
    <div className="relative">
      <button 
        onClick={() => setIsOpen(!isOpen)}
        className={`relative p-2 rounded-xl transition-all duration-300 ${
          isOpen ? 'bg-blue-600 text-white' : 'text-slate-400 hover:text-white hover:bg-slate-900'
        }`}
      >
        <Bell size={18} />
        {unreadCount > 0 && (
          <span className="absolute top-2 right-2 w-2 h-2 bg-blue-500 rounded-full ring-2 ring-slate-950 animate-pulse" />
        )}
      </button>

      {isOpen && (
        <>
          <div className="fixed inset-0 z-40" onClick={() => setIsOpen(false)}></div>
          <div className="absolute right-0 mt-4 w-80 lg:w-96 bg-slate-900 border border-slate-800 rounded-2xl shadow-2xl z-50 overflow-hidden animate-in slide-in-from-top-4 duration-300 origin-top-right">
            {/* Header */}
            <div className="p-4 border-b border-slate-800 flex justify-between items-center bg-slate-900/50 backdrop-blur-md">
              <div>
                <h4 className="font-bold text-white text-sm flex items-center gap-2">
                  Thông báo
                  {unreadCount > 0 && (
                    <span className="text-[10px] bg-blue-600 text-white px-2 py-0.5 rounded-full font-black uppercase tracking-tighter">
                      {unreadCount} Mới
                    </span>
                  )}
                </h4>
              </div>
              <div className="flex gap-2">
                {notifications.length > 0 && (
                  <button 
                    onClick={markAllAsRead}
                    className="text-[10px] font-bold text-slate-500 hover:text-blue-500 uppercase tracking-widest transition-colors"
                  >
                    Đọc hết
                  </button>
                )}
                <button 
                  onClick={clearAll}
                  className="text-[10px] font-bold text-slate-500 hover:text-red-500 uppercase tracking-widest transition-colors"
                >
                  Xóa
                </button>
              </div>
            </div>

            {/* List */}
            <div className="max-h-[400px] overflow-y-auto custom-scrollbar">
              {notifications.map((n) => (
                <div 
                  key={n.id} 
                  className={`p-4 border-b border-slate-800/50 transition-all cursor-pointer group hover:bg-slate-800/40 ${
                    !n.isRead ? 'bg-blue-600/[0.03]' : ''
                  }`}
                  onClick={() => {
                    setNotifications(prev => prev.map(item => item.id === n.id ? { ...item, isRead: true } : item));
                  }}
                >
                  <div className="flex gap-4">
                    <div className="flex-shrink-0 mt-0.5">{getIcon(n.type)}</div>
                    <div className="flex-1 min-w-0">
                      <p className={`text-sm leading-tight transition-colors ${
                        !n.isRead ? 'text-slate-100 font-bold' : 'text-slate-400 font-medium'
                      } group-hover:text-white`}>
                        {n.message}
                      </p>
                      <div className="flex items-center gap-2 mt-2">
                        <span className="flex items-center gap-1 text-[10px] text-slate-500 font-bold uppercase tracking-tight">
                          <Clock size={10} /> {moment(n.createdAt).fromNow()}
                        </span>
                        {!n.isRead && (
                          <span className="w-1.5 h-1.5 bg-blue-500 rounded-full" />
                        )}
                      </div>
                    </div>
                  </div>
                </div>
              ))}

              {notifications.length === 0 && (
                <div className="py-16 text-center">
                  <div className="inline-flex items-center justify-center w-12 h-12 rounded-2xl bg-slate-800 text-slate-600 mb-4 opacity-50">
                    <Bell size={24} />
                  </div>
                  <p className="text-sm font-bold text-slate-500">Chưa có thông báo nào</p>
                  <p className="text-[10px] text-slate-600 uppercase tracking-widest mt-1">Hệ thống của bạn đang yên tĩnh</p>
                </div>
              )}
            </div>

            {/* Footer */}
            {notifications.length > 0 && (
              <div className="p-3 text-center bg-slate-900/50 border-t border-slate-800">
                <button 
                  onClick={() => setIsOpen(false)}
                  className="text-[10px] font-black text-slate-500 hover:text-slate-200 transition-colors uppercase tracking-widest w-full"
                >
                  Đóng
                </button>
              </div>
            )}
          </div>
        </>
      )}
    </div>
  );
};

export default AdminNotificationDropdown;
