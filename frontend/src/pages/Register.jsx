import React, { useState } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import api from '../services/api';
import { toast } from 'react-hot-toast';
import { User, Mail, Lock, UserPlus, ChevronRight, Briefcase, UserCheck } from 'lucide-react';

const Register = () => {
  const [formData, setFormData] = useState({
    fullName: '',
    email: '',
    password: '',
    role: 'freelancer'
  });
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);
  
  const navigate = useNavigate();

  const handleChange = (e) => {
    setFormData({ ...formData, [e.target.name]: e.target.value });
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    setError('');
    
    try {
      await api.post('/auth/register', formData);
      toast.success('Đăng ký thành công! Hãy đăng nhập để tiếp tục.');
      navigate('/login');
    } catch (err) {
      let msg = 'Đăng ký thất bại. Vui lòng thử lại.';
      if (err.response?.data?.errors) {
        msg = err.response.data.errors.map(e => Object.values(e)[0]).join(', ');
      } else if (err.response?.data?.message) {
        msg = err.response.data.message;
      }
      setError(msg);
      toast.error(msg);
    } finally {

      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen flex items-center justify-center bg-slate-50 dark:bg-slate-950 p-6 font-inter transition-colors duration-300">
      {/* Background blobs */}
      <div className="fixed inset-0 overflow-hidden pointer-events-none opacity-20">
        <div className="absolute top-[10%] right-[10%] w-[35%] h-[35%] bg-blue-500 rounded-full blur-[110px]"></div>
        <div className="absolute bottom-[10%] left-[10%] w-[35%] h-[35%] bg-indigo-500 rounded-full blur-[110px]"></div>
      </div>

      <div className="max-w-lg w-full relative z-10">
        <div className="text-center mb-8">
          <Link to="/" className="inline-flex items-center group mb-4">
            <div className="w-10 h-10 bg-blue-600 rounded-xl flex items-center justify-center mr-3 group-hover:rotate-12 transition-transform">
              <span className="text-white font-black text-2xl">A</span>
            </div>
            <span className="font-black text-slate-900 dark:text-white text-3xl tracking-tight">
              Freelancer<span className="text-blue-600">AI</span>
            </span>
          </Link>
          <h2 className="text-2xl font-bold text-slate-900 dark:text-white">Bắt đầu ngay hôm nay</h2>
          <p className="text-slate-500 dark:text-slate-400 mt-1">Kết nối với hàng ngàn cơ hội chỉ sau một bước</p>
        </div>

        <div className="card-premium p-8 bg-white/80 dark:bg-slate-900/80 backdrop-blur-xl border border-white/20 dark:border-slate-800/50">
          <form className="space-y-5" onSubmit={handleSubmit}>
            {error && (
              <div className="p-4 bg-red-50 dark:bg-red-900/20 border border-red-100 dark:border-red-900/30 rounded-xl text-red-600 dark:text-red-400 text-sm font-medium">
                {error}
              </div>
            )}
            
            <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
              <div className="relative group col-span-full md:col-span-1">
                <div className="absolute inset-y-0 left-0 pl-4 flex items-center pointer-events-none text-slate-400">
                  <User size={18} />
                </div>
                <input
                  name="fullName"
                  type="text"
                  required
                  className="block w-full pl-11 pr-4 py-3 bg-slate-50 dark:bg-slate-800 border-none rounded-xl text-slate-900 dark:text-white placeholder-slate-400 focus:ring-2 focus:ring-blue-600 transition-all outline-none"
                  placeholder="Họ và tên"
                  value={formData.fullName}
                  onChange={handleChange}
                />
              </div>

              <div className="relative group col-span-full md:col-span-1">
                <div className="absolute inset-y-0 left-0 pl-4 flex items-center pointer-events-none text-slate-400">
                  <Mail size={18} />
                </div>
                <input
                  name="email"
                  type="email"
                  required
                  className="block w-full pl-11 pr-4 py-3 bg-slate-50 dark:bg-slate-800 border-none rounded-xl text-slate-900 dark:text-white placeholder-slate-400 focus:ring-2 focus:ring-blue-600 transition-all outline-none"
                  placeholder="Email"
                  value={formData.email}
                  onChange={handleChange}
                />
              </div>
            </div>

            <div className="relative group">
              <div className="absolute inset-y-0 left-0 pl-4 flex items-center pointer-events-none text-slate-400">
                <Lock size={18} />
              </div>
              <input
                name="password"
                type="password"
                required
                className="block w-full pl-11 pr-4 py-3 bg-slate-50 dark:bg-slate-800 border-none rounded-xl text-slate-900 dark:text-white placeholder-slate-400 focus:ring-2 focus:ring-blue-600 transition-all outline-none"
                placeholder="Mật khẩu"
                value={formData.password}
                onChange={handleChange}
              />
            </div>

            <div className="grid grid-cols-2 gap-4 pt-2">
              <button
                type="button"
                onClick={() => setFormData({ ...formData, role: 'freelancer' })}
                className={`p-4 rounded-xl border-2 transition-all flex flex-col items-center gap-2 group ${
                  formData.role === 'freelancer' 
                    ? 'border-blue-600 bg-blue-50 dark:bg-blue-900/20 text-blue-600' 
                    : 'border-slate-100 dark:border-slate-800 text-slate-500 hover:border-blue-200'
                }`}
              >
                <UserCheck size={24} className={formData.role === 'freelancer' ? 'animate-bounce' : ''} />
                <span className="font-bold text-sm">Freelancer</span>
              </button>
              <button
                type="button"
                onClick={() => setFormData({ ...formData, role: 'client' })}
                className={`p-4 rounded-xl border-2 transition-all flex flex-col items-center gap-2 group ${
                  formData.role === 'client' 
                    ? 'border-blue-600 bg-blue-50 dark:bg-blue-900/20 text-blue-600' 
                    : 'border-slate-100 dark:border-slate-800 text-slate-500 hover:border-blue-200'
                }`}
              >
                <Briefcase size={24} className={formData.role === 'client' ? 'animate-bounce' : ''} />
                <span className="font-bold text-sm">Client</span>
              </button>
            </div>

            <p className="text-xs text-slate-500 dark:text-slate-400 text-center px-4">
              Bằng cách lựa chọn vai trò, bạn đồng ý với các Điều khoản và Chính sách bảo mật của chúng tôi.
            </p>

            <button
              type="submit"
              disabled={loading}
              className={`w-full py-4 px-6 bg-blue-600 text-white rounded-xl font-bold flex items-center justify-center gap-2 hover:bg-blue-700 active:scale-95 transition-all disabled:opacity-70`}
            >
              {loading ? (
                <div className="w-6 h-6 border-4 border-white border-t-transparent rounded-full animate-spin"></div>
              ) : (
                <>
                  Tạo tài khoản <UserPlus size={20} />
                </>
              )}
            </button>
          </form>

          <div className="mt-8 pt-6 border-t border-slate-100 dark:border-slate-800 text-center">
            <p className="text-slate-600 dark:text-slate-400 text-sm">
              Đã có tài khoản?{' '}
              <Link to="/login" className="font-bold text-blue-600 hover:underline inline-flex items-center">
                Đăng nhập ngay <ChevronRight size={16} />
              </Link>
            </p>
          </div>
        </div>
      </div>
    </div>
  );
};

export default Register;
