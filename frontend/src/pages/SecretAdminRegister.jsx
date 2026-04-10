import React, { useState } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import api from '../services/api';
import { toastSuccess, toastError } from '../utils/toast';
import { Shield, Lock, Mail, User, ChevronRight } from 'lucide-react';

const SecretAdminRegister = () => {
  const [formData, setFormData] = useState({
    fullName: '',
    email: '',
    password: '',
    secretKey: ''
  });
  const [loading, setLoading] = useState(false);
  const navigate = useNavigate();

  const handleChange = (e) => {
    setFormData({ ...formData, [e.target.name]: e.target.value });
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    
    try {
      await api.post('/auth/secret-admin-register', formData);
      toastSuccess('Đã tạo tài khoản Admin thành công! Đang chuyển hướng...');
      setTimeout(() => navigate('/login'), 2000);
    } catch (err) {
      toastError(err.response?.data?.message || 'Lỗi khi tạo Admin. Kiểm tra lại mã bí mật.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen flex items-center justify-center bg-slate-900 p-6 font-inter overflow-hidden relative">
      {/* Matrix-like background effect */}
      <div className="absolute inset-0 opacity-10 pointer-events-none">
          <div className="absolute inset-0 bg-[radial-gradient(circle_at_center,_var(--tw-gradient-stops))] from-blue-500/20 via-transparent to-transparent"></div>
          <div className="grid grid-cols-12 h-full w-full">
            {Array(12).fill(0).map((_, i) => (
                <div key={i} className="border-r border-slate-800 h-full animate-pulse" style={{ animationDelay: `${i * 0.2}s` }}></div>
            ))}
          </div>
      </div>

      <div className="max-w-md w-full relative z-10 transition-all duration-500">
        <div className="text-center mb-10">
          <div className="inline-flex items-center justify-center w-20 h-20 bg-blue-600 rounded-3xl mb-6 rotate-12">
            <Shield size={40} className="text-white" />
          </div>
          <h1 className="text-4xl font-black text-white tracking-tighter mb-2">ACCESS GRANTED</h1>
          <p className="text-slate-400 font-medium">Bảng điều khiển tạo quản trị viên tối cao</p>
        </div>

        <div className="bg-slate-800/50 backdrop-blur-2xl p-10 rounded-[40px] border border-slate-700/50">
          <form onSubmit={handleSubmit} className="space-y-6">
            <div className="space-y-4">
              <div className="relative group">
                <div className="absolute inset-y-0 left-0 pl-5 flex items-center pointer-events-none text-slate-500 group-focus-within:text-blue-500">
                  <User size={18} />
                </div>
                <input
                  name="fullName"
                  type="text"
                  required
                  className="block w-full pl-12 pr-5 py-4 bg-slate-900/50 border border-slate-700/50 rounded-2xl text-white placeholder-slate-600 focus:ring-2 focus:ring-blue-600 focus:border-transparent outline-none transition-all"
                  placeholder="Họ tên Admin"
                  value={formData.fullName}
                  onChange={handleChange}
                />
              </div>

              <div className="relative group">
                <div className="absolute inset-y-0 left-0 pl-5 flex items-center pointer-events-none text-slate-500 group-focus-within:text-blue-500">
                  <Mail size={18} />
                </div>
                <input
                  name="email"
                  type="email"
                  required
                  className="block w-full pl-12 pr-5 py-4 bg-slate-900/50 border border-slate-700/50 rounded-2xl text-white placeholder-slate-600 focus:ring-2 focus:ring-blue-600 focus:border-transparent outline-none transition-all"
                  placeholder="Email hệ thống"
                  value={formData.email}
                  onChange={handleChange}
                />
              </div>

              <div className="relative group">
                <div className="absolute inset-y-0 left-0 pl-5 flex items-center pointer-events-none text-slate-500 group-focus-within:text-blue-500">
                  <Lock size={18} />
                </div>
                <input
                  name="password"
                  type="password"
                  required
                  className="block w-full pl-12 pr-5 py-4 bg-slate-900/50 border border-slate-700/50 rounded-2xl text-white placeholder-slate-600 focus:ring-2 focus:ring-blue-600 focus:border-transparent outline-none transition-all"
                  placeholder="Mật khẩu bảo mật"
                  value={formData.password}
                  onChange={handleChange}
                />
              </div>

              <div className="relative group">
                <div className="absolute inset-y-0 left-0 pl-5 flex items-center pointer-events-none text-slate-500 group-focus-within:text-red-500">
                  <Shield size={18} />
                </div>
                <input
                  name="secretKey"
                  type="password"
                  required
                  className="block w-full pl-12 pr-5 py-4 bg-slate-900/50 border border-slate-700/50 rounded-2xl text-white placeholder-slate-600 focus:ring-2 focus:ring-red-600 focus:border-transparent outline-none transition-all"
                  placeholder="Mã bí mật (SECRET_KEY)"
                  value={formData.secretKey}
                  onChange={handleChange}
                />
              </div>
            </div>

            <button
              type="submit"
              disabled={loading}
              className="w-full py-5 bg-gradient-to-r from-blue-600 to-indigo-600 text-white rounded-2xl font-black text-lg tracking-widest hover:brightness-110 active:scale-95 transition-all disabled:opacity-50"
            >
              {loading ? 'Đang mã hóa/Khởi tạo...' : 'KHỞI TẠO ADMIN'}
            </button>
          </form>

          <div className="mt-8 text-center">
            <Link to="/login" className="text-slate-500 hover:text-white text-sm font-bold flex items-center justify-center gap-2">
              Quay lại đăng nhập <ChevronRight size={16} />
            </Link>
          </div>
        </div>
      </div>
    </div>
  );
};

export default SecretAdminRegister;
