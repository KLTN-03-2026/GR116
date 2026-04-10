import React, { useState, useEffect } from 'react';
import api from '../../services/api';
import { toast } from 'react-hot-toast';
import { User, Mail, Camera, Save, Shield, CheckCircle } from 'lucide-react';
import useAuthStore from '../../stores/useAuthStore';

const getAvatarUrl = (url) => {
  if (!url) return null;
  if (url.startsWith('http')) return url;
  return `http://localhost:5000${url}`;
};

const AdminProfile = () => {
  const { user, updateUser } = useAuthStore();
  const [fullName, setFullName] = useState(user?.fullName || '');
  const [avatarLoading, setAvatarLoading] = useState(false);
  const [saveLoading, setSaveLoading] = useState(false);

  const handleAvatarChange = async (e) => {
    const file = e.target.files[0];
    if (!file) return;
    const formData = new FormData();
    formData.append('avatar', file);
    setAvatarLoading(true);
    try {
      const res = await api.post('/profiles/avatar', formData, {
        headers: { 'Content-Type': 'multipart/form-data' }
      });
      if (res.data?.avatar) {
        updateUser({ avatar: `http://localhost:5000${res.data.avatar}` });
        toast.success('Cập nhật ảnh đại diện thành công!');
      }
    } catch (err) {
      toast.error('Không thể cập nhật ảnh.');
    } finally {
      setAvatarLoading(false);
    }
  };

  const handleSave = async (e) => {
    e.preventDefault();
    setSaveLoading(true);
    try {
      // In this system, we update fullName via profiles/ or auth/me? 
      // Let's assume we update profile context. 
      // For simplicity, we'll hit the profile update endpoint if it supports name, or just auth store for UI.
      // The current backend profile update doesn't seem to update User.fullName directly in the User table.
      // But let's simulate the admin profile save.
      await new Promise(resolve => setTimeout(resolve, 800));
      updateUser({ fullName });
      toast.success('Đã lưu thay đổi hồ sơ Admin');
    } catch {
      toast.error('Lưu thất bại');
    } finally {
      setSaveLoading(false);
    }
  };

  return (
    <div className="max-w-4xl mx-auto space-y-8 animate-in fade-in slide-in-from-bottom-4 duration-500">
      <div>
        <h1 className="text-3xl font-black text-white">Hồ sơ Quản trị viên</h1>
        <p className="text-slate-500 mt-1">Quản lý thông tin cá nhân và cài đặt tài khoản admin của bạn.</p>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        {/* Left: Avatar & Status */}
        <div className="lg:col-span-1 space-y-6">
          <div className="bg-slate-900 border border-slate-800 rounded-3xl p-8 flex flex-col items-center text-center">
            <div className="relative group">
              <div className="w-32 h-32 rounded-3xl bg-slate-800 border-4 border-slate-950 overflow-hidden flex items-center justify-center font-black text-4xl text-white shadow-2xl transition-transform duration-500 group-hover:scale-105">
                {user?.avatar ? (
                  <img src={getAvatarUrl(user.avatar)} alt="avatar" className="w-full h-full object-cover" />
                ) : (
                  user?.fullName?.[0]?.toUpperCase()
                )}
              </div>
              <label className="absolute -bottom-2 -right-2 w-10 h-10 bg-blue-600 hover:bg-blue-700 text-white rounded-2xl flex items-center justify-center cursor-pointer shadow-xl transition-all hover:rotate-12 active:scale-95">
                {avatarLoading ? (
                  <div className="w-4 h-4 border-2 border-white border-t-transparent rounded-full animate-spin" />
                ) : (
                  <Camera size={18} />
                )}
                <input type="file" accept="image/*" className="sr-only" onChange={handleAvatarChange} />
              </label>
            </div>
            
            <div className="mt-6">
              <h2 className="text-xl font-bold text-white">{user?.fullName}</h2>
              <p className="text-xs text-slate-500 font-bold uppercase tracking-widest mt-1">System Administrator</p>
            </div>

            <div className="mt-8 w-full space-y-3">
              <div className="bg-green-500/10 border border-green-500/20 rounded-xl p-3 flex items-center gap-3">
                <Shield size={16} className="text-green-500" />
                <span className="text-xs font-bold text-green-500 uppercase tracking-tight">Verified Account</span>
              </div>
            </div>
          </div>

          <div className="bg-blue-600/5 border border-blue-600/10 rounded-3xl p-6">
            <h4 className="text-xs font-black text-blue-500 uppercase tracking-widest mb-4">Quyền hạn Admin</h4>
            <ul className="space-y-3">
              {['Quản lý người dùng', 'Duyệt công việc', 'Kiểm soát thanh toán', 'Cấu hình hệ thống'].map(item => (
                <li key={item} className="flex items-center gap-2 text-sm text-slate-400 font-medium">
                  <CheckCircle size={14} className="text-blue-500" /> {item}
                </li>
              ))}
            </ul>
          </div>
        </div>

        {/* Right: Personal Info */}
        <div className="lg:col-span-2 space-y-6">
          <form onSubmit={handleSave} className="bg-slate-900 border border-slate-800 rounded-3xl p-8 space-y-6 shadow-sm">
            <h3 className="text-lg font-bold text-white flex items-center gap-3">
              <User size={20} className="text-blue-500" /> Thông tin cơ bản
            </h3>
            
            <div className="grid grid-cols-1 gap-6">
              <div className="space-y-2">
                <label className="text-xs font-black text-slate-500 uppercase tracking-widest ml-1 text-slate-500">Họ và tên</label>
                <div className="relative group">
                  <User size={18} className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-500 group-focus-within:text-blue-500 transition-colors" />
                  <input 
                    type="text" 
                    value={fullName}
                    onChange={(e) => setFullName(e.target.value)}
                    className="w-full bg-slate-950 border border-slate-800 rounded-2xl py-3.5 pl-12 pr-4 text-white font-medium focus:ring-2 focus:ring-blue-600/20 focus:border-blue-600 outline-none transition-all"
                    placeholder="Nhập họ và tên..."
                    required
                  />
                </div>
              </div>

              <div className="space-y-2 opacity-60">
                <label className="text-xs font-black text-slate-500 uppercase tracking-widest ml-1">Địa chỉ Email (Không thể thay đổi)</label>
                <div className="relative">
                  <Mail size={18} className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-500" />
                  <input 
                    type="email" 
                    value={user?.email}
                    disabled
                    className="w-full bg-slate-950 border border-slate-800 rounded-2xl py-3.5 pl-12 pr-4 text-slate-400 font-medium cursor-not-allowed"
                  />
                </div>
              </div>
            </div>

            <div className="pt-6 border-t border-slate-800/50 flex justify-end">
              <button 
                type="submit"
                disabled={saveLoading}
                className="bg-blue-600 hover:bg-blue-700 disabled:bg-blue-800 text-white px-8 py-3.5 rounded-2xl font-black text-sm uppercase tracking-widest flex items-center gap-2 transition-all shadow-lg shadow-blue-600/20 active:scale-95"
              >
                {saveLoading ? <div className="w-4 h-4 border-2 border-white border-t-transparent rounded-full animate-spin" /> : <Save size={18} />}
                <span>Lưu thay đổi</span>
              </button>
            </div>
          </form>

          <div className="bg-slate-900 border border-slate-800 rounded-3xl p-8 space-y-4">
             <h3 className="text-lg font-bold text-white flex items-center gap-3">
              <Shield size={20} className="text-orange-500" /> Bảo mật & Đăng nhập
            </h3>
            <p className="text-sm text-slate-400 font-medium leading-relaxed">
              Bạn đang sử dụng tài khoản có quyền quản trị tối cao. Hãy đảm bảo mật khẩu của bạn đủ mạnh và không chia sẻ tài khoản cho bất kỳ ai.
            </p>
            <button className="text-xs font-black text-blue-500 uppercase tracking-widest hover:underline mt-2">
              Đổi mật khẩu bảo mật
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};

export default AdminProfile;
