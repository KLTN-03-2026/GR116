import React from 'react';
import { useNavigate, Link } from 'react-router-dom';
import { Home, ArrowLeft } from 'lucide-react';

const NotFound = () => {
  const navigate = useNavigate();

  return (
    <div className="min-h-screen flex items-center justify-center p-6 transition-colors duration-300 bg-slate-50 dark:bg-slate-950">
      <div className="max-w-md w-full text-center scale-in-center">
        <div className="mb-12 relative">
          <h1 className="text-9xl font-black text-slate-200 dark:text-slate-800 tracking-tighter opacity-50">
            404
          </h1>
          <div className="absolute inset-0 flex items-center justify-center">
             <div className="h-1 w-20 bg-blue-600 rounded-full blur-sm animate-pulse"></div>
          </div>
        </div>

        <h2 className="text-3xl font-black text-slate-900 dark:text-white mb-4 tracking-tight">
          Oops! Page not found
        </h2>
        <p className="text-slate-500 dark:text-slate-400 font-medium mb-12 leading-relaxed">
          Dường như trang bạn đang tìm kiếm không tồn tại hoặc đã được di chuyển sang một địa chỉ khác.
        </p>

        <div className="flex flex-col sm:flex-row items-center justify-center gap-4">
          <button
            onClick={() => navigate(-1)}
            className="w-full sm:w-auto px-10 py-4 bg-white dark:bg-slate-800 border border-slate-200 dark:border-slate-700 text-slate-900 dark:text-white font-black rounded-2xl flex items-center justify-center gap-3 hover:bg-slate-50 dark:hover:bg-slate-700 transition-all shadow-xl shadow-slate-900/5 active:scale-95"
          >
            <ArrowLeft size={20} /> Quay lại
          </button>
          
          <Link
            to="/"
            className="w-full sm:w-auto px-10 py-4 bg-blue-600 text-white font-black rounded-2xl flex items-center justify-center gap-3 hover:bg-blue-700 transition-all shadow-xl shadow-blue-600/20 active:scale-95"
          >
            <Home size={20} /> Về trang chủ
          </Link>
        </div>
      </div>
    </div>
  );
};

export default NotFound;

