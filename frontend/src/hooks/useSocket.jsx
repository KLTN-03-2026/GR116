import { useEffect, useRef } from 'react';
import { io } from 'socket.io-client';
import { toast } from 'react-hot-toast';
import useAuthStore from '../stores/useAuthStore';

const useSocket = () => {
  const { user, token } = useAuthStore();
  const socketRef = useRef(null);

  useEffect(() => {
    if (user && token) {
      const socket = io('http://localhost:5000', {
        auth: { token }
      });

      socketRef.current = socket;

      socket.on('connect', () => {
        console.log('connected to socket');
        socket.emit('join', user.id);
      });

      socket.on('notification', (data) => {
        console.log('New Notification:', data);
        const { type, message } = data;
        
        let icon = '🔔';
        let label = 'Thông báo';
        
        if (type === 'invitation') {
          icon = '✉️';
          label = 'Lời mời mới';
        } else if (type === 'match') {
          icon = '🤖';
          label = 'AI Match';
        } else if (type === 'payment') {
          icon = '💰';
          label = 'Thanh toán';
        } else if (type === 'contract') {
          icon = '📄';
          label = 'Hợp đồng';
        }

        toast.custom((t) => (
          <div className={`${t.visible ? 'animate-enter' : 'animate-leave'} max-w-md w-full bg-white dark:bg-slate-900 shadow-2xl rounded-3xl pointer-events-auto flex ring-1 ring-black ring-opacity-5 overflow-hidden border border-slate-100 dark:border-slate-800 translate-y-[-10px]`}>
            <div className="flex-1 w-0 p-5">
              <div className="flex items-start">
                <div className="flex-shrink-0 pt-0.5 text-2xl">
                  {icon}
                </div>
                <div className="ml-4 flex-1">
                  <p className="text-sm font-black text-slate-900 dark:text-white uppercase tracking-wider">
                    {label}
                  </p>
                  <p className="mt-1 text-sm font-medium text-slate-500 dark:text-slate-400">
                    {message}
                  </p>
                </div>
              </div>
            </div>
            <div className="flex border-l border-slate-100 dark:border-slate-800">
              <button
                onClick={() => toast.dismiss(t.id)}
                className="w-full border border-transparent rounded-none rounded-r-3xl p-4 flex items-center justify-center text-sm font-bold text-blue-600 hover:text-blue-500 focus:outline-none"
              >
                Đóng
              </button>
            </div>
          </div>
        ), { duration: 6000 });
      });

      return () => {
        socket.disconnect();
        socketRef.current = null;
      };
    }
  }, [user, token]);

  return { socket: socketRef.current };
};

export default useSocket;
