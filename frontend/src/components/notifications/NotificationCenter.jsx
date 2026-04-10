import React, { useState, useEffect } from 'react';
import { Bell, CheckCircle2, Info, AlertTriangle, Clock } from 'lucide-react';
import useSocket from '../../hooks/useSocket';
import moment from 'moment';
import { useNavigate } from 'react-router-dom';

const NotificationCenter = () => {
  const [notifications, setNotifications] = useState([]);
  const [isOpen, setIsOpen] = useState(false);
  const { socket } = useSocket();
  const navigate = useNavigate();

  useEffect(() => {
    if (!socket) return;
    
    socket.on('notification', (notif) => {
      setNotifications(prev => [notif, ...prev]);
    });

    return () => socket.off('notification');
  }, [socket]);

  const handleNotificationClick = (notif) => {
    setIsOpen(false);
    if (notif.type === 'new_proposal' && notif.jobId) {
      navigate(`/jobs/${notif.jobId}`);
    } else if (notif.type === 'match' && notif.jobId) {
      navigate(`/match/${notif.jobId}`);
    } else if (notif.contractId) {
      navigate('/contracts');
    }
  };

  const getIcon = (type) => {
    switch (type) {
      case 'success': return <CheckCircle2 size={16} className="text-green-500" />;
      case 'warning': return <AlertTriangle size={16} className="text-yellow-500" />;
      default: return <Info size={16} className="text-blue-500" />;
    }
  };

  return (
    <div className="relative">
      <button 
        onClick={() => setIsOpen(!isOpen)}
        className="relative p-2 text-slate-500 hover:text-blue-600 transition-colors"
      >
        <Bell size={20} />
        {notifications.length > 0 && (
          <span className="absolute top-0.5 right-0.5 w-4 h-4 bg-red-500 text-white text-[10px] font-black rounded-full flex items-center justify-center border-2 border-white dark:border-slate-900">
            {notifications.length}
          </span>
        )}
      </button>

      {isOpen && (
        <>
          <div className="fixed inset-0 z-40" onClick={() => setIsOpen(false)}></div>
          <div className="absolute right-0 mt-4 w-80 glass dark:bg-slate-900 rounded-2xl border border-slate-100 dark:border-slate-800 z-50 overflow-hidden animate-in slide-in-from-top-4 duration-300">
            <div className="p-4 border-b border-slate-100 dark:border-slate-800 flex justify-between items-center bg-white/50 dark:bg-slate-900/50">
              <h4 className="font-black text-slate-900 dark:text-white flex items-center gap-2">
                Thông báo <span className="text-[10px] bg-blue-600 text-white px-2 py-0.5 rounded-full">{notifications.length}</span>
              </h4>
              <button className="text-[10px] font-bold text-blue-600 uppercase tracking-widest hover:underline">Xóa tất cả</button>
            </div>

            <div className="max-h-96 overflow-y-auto">
              {notifications.map((n, i) => (
                <div 
                  key={i} 
                  onClick={() => handleNotificationClick(n)}
                  className="p-4 border-b border-slate-50 dark:border-slate-800/50 hover:bg-slate-50 dark:hover:bg-slate-800/40 transition-colors cursor-pointer group"
                >
                  <div className="flex gap-3">
                    <div className="mt-1">{getIcon(n.type)}</div>
                    <div className="space-y-1">
                      <p className="text-sm font-bold text-slate-800 dark:text-slate-200 group-hover:text-blue-600 transition-colors">{n.message}</p>
                      <div className="flex items-center gap-1 text-[10px] text-slate-400 font-bold uppercase tracking-tight">
                        <Clock size={10} /> {moment(n.createdAt).fromNow()}
                      </div>
                    </div>
                  </div>
                </div>
              ))}

              {notifications.length === 0 && (
                <div className="py-12 text-center text-slate-400">
                  <Bell size={32} className="mx-auto mb-3 opacity-20" />
                  <p className="text-sm font-bold">Không có thông báo mới</p>
                </div>
              )}
            </div>

            <div className="p-3 text-center bg-slate-50/50 dark:bg-slate-800/30">
              <button className="text-xs font-black text-slate-500 hover:text-slate-700 transition-colors uppercase tracking-widest">
                Xem tất cả thông báo
              </button>
            </div>
          </div>
        </>
      )}
    </div>
  );
};

export default NotificationCenter;
