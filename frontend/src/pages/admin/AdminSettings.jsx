import React, { useState, useEffect } from 'react';
import api from '../../services/api';
import { toast } from 'react-hot-toast';
import { 
  Settings, Zap, Shield, Database, 
  Globe, Bell, Save, RefreshCw, 
  ToggleLeft, ToggleRight, CheckCircle2,
  Lock, Key, Clock, Mail, Server, Trash2,
  HardDrive, AlertTriangle, CloudIcon
} from 'lucide-react';

const AdminSettings = () => {
  const [loading, setLoading] = useState(true);
  const [saveLoading, setSaveLoading] = useState(false);
  const [activeTab, setActiveTab] = useState('general');
  const [settings, setSettings] = useState({
    siteName: 'FreelanceMatch AI',
    maintenanceMode: false,
    registrationEnabled: true,
    maxFileUploadSize: 50,
    supportedCurrencies: ['USD', 'VND'],
    // Security
    minPasswordLength: 8,
    sessionTimeout: 3600,
    // Notifications
    emailNotifications: true,
    systemNotifications: true,
    notificationCleanupDays: 30,
    // Data
    backupEnabled: true,
    lastBackupAt: null
  });

  const fetchSettings = async () => {
    try {
      const res = await api.get('/admin/settings');
      setSettings(res.data);
    } catch (err) {
      toast.error('Không thể tải cài đặt hệ thống');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchSettings();
  }, []);

  const handleToggle = (field) => {
    setSettings(prev => ({ ...prev, [field]: !prev[field] }));
  };

  const handleInputChange = (field, value) => {
    setSettings(prev => ({ ...prev, [field]: value }));
  };

  const handleSave = async () => {
    setSaveLoading(true);
    try {
      await api.put('/admin/settings', settings);
      toast.success('Đã lưu cấu hình hệ thống thành công');
    } catch {
      toast.error('Lưu cấu hình thất bại');
    } finally {
      setSaveLoading(false);
    }
  };

  const handleBackup = async () => {
    if (!window.confirm('Bạn có muốn bắt đầu sao lưu toàn bộ cơ sở dữ liệu ngay bây giờ không?')) return;
    const loadId = toast.loading('Đang khởi tạo sao lưu...');
    try {
      const res = await api.post('/admin/settings/backup');
      toast.success(res.data.message, { id: loadId });
      setSettings(prev => ({ ...prev, lastBackupAt: res.data.details.timestamp }));
    } catch {
      toast.error('Sao lưu thất bại', { id: loadId });
    }
  };

  const handleClearLogs = async () => {
    if (!window.confirm('CẢNH BÁO: Hành động này sẽ xóa vĩnh viễn toàn bộ nhật ký hệ thống. Bạn có chắc chắn không?')) return;
    const loadId = toast.loading('Đang dọn dẹp...');
    try {
      const res = await api.post('/admin/settings/clear-logs');
      toast.success(res.data.message, { id: loadId });
    } catch {
      toast.error('Dọn dẹp thất bại', { id: loadId });
    }
  };

  if (loading) {
    return (
      <div className="h-96 flex flex-col items-center justify-center gap-4">
        <div className="w-12 h-12 border-4 border-blue-600 border-t-transparent rounded-full animate-spin"></div>
        <p className="text-slate-500 font-bold uppercase tracking-widest text-xs">Đang tải cấu hình...</p>
      </div>
    );
  }

  const navItems = [
    { id: 'general', label: 'Tổng quan', icon: Globe },
    { id: 'security', label: 'Bảo mật', icon: Shield },
    { id: 'notifications', label: 'Thông báo', icon: Bell },
    { id: 'database', label: 'Dữ liệu', icon: Database },
  ];

  return (
    <div className="max-w-5xl mx-auto space-y-8 animate-in fade-in slide-in-from-bottom-4 duration-500 pb-20">
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <h1 className="text-3xl font-black text-white flex items-center gap-3">
            <Settings className="text-blue-500" size={32} /> Cấu hình hệ thống
          </h1>
          <p className="text-slate-500 mt-1">Quản lý các tham số vận hành toàn hệ thống của website.</p>
        </div>
        <div className="flex gap-3">
          <button 
            onClick={fetchSettings}
            className="p-3.5 bg-slate-800 hover:bg-slate-700 text-slate-400 rounded-2xl transition-all active:scale-95 border border-slate-700/50"
            title="Tải lại từ server"
          >
            <RefreshCw size={18} />
          </button>
          <button 
            onClick={handleSave}
            disabled={saveLoading}
            className="bg-blue-600 hover:bg-blue-700 disabled:bg-blue-800 text-white px-8 py-3.5 rounded-2xl font-black text-sm uppercase tracking-widest flex items-center gap-2 transition-all shadow-lg shadow-blue-600/20 active:scale-95 whitespace-nowrap"
          >
            {saveLoading ? <RefreshCw className="animate-spin" size={18} /> : <Save size={18} />}
            <span>Lưu cấu hình</span>
          </button>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
        {/* Sidebar */}
        <div className="lg:col-span-3 space-y-2">
          {navItems.map((item) => (
            <button 
              key={item.id} 
              onClick={() => setActiveTab(item.id)}
              className={`w-full flex items-center gap-3 px-5 py-4 rounded-2xl text-sm font-bold transition-all ${
                activeTab === item.id 
                  ? 'bg-blue-600 text-white shadow-lg shadow-blue-600/20' 
                  : 'text-slate-400 hover:bg-slate-900 hover:text-white'
              }`}
            >
              <item.icon size={18} />
              {item.label}
            </button>
          ))}
        </div>

        {/* Form Content */}
        <div className="lg:col-span-9">
          <div className="bg-slate-900 border border-slate-800 rounded-3xl p-8 space-y-8 animate-in fade-in zoom-in-95 duration-300">
            
            {/* --- TAB: GENERAL --- */}
            {activeTab === 'general' && (
              <div className="space-y-8">
                <div className="space-y-6">
                  <h3 className="text-sm font-black text-blue-500 uppercase tracking-widest border-b border-slate-800 pb-4 flex items-center gap-2">
                    <Globe size={16} /> Thông tin cơ bản
                  </h3>
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                    <div className="space-y-2">
                      <label className="text-xs font-bold text-slate-500 ml-1">Tên Website</label>
                      <input 
                        type="text" 
                        value={settings.siteName}
                        onChange={(e) => handleInputChange('siteName', e.target.value)}
                        className="w-full bg-slate-950 border border-slate-800 rounded-2xl py-3 px-4 text-white focus:ring-2 focus:ring-blue-600/20 focus:border-blue-600 outline-none transition-all font-bold"
                      />
                    </div>
                    <div className="space-y-2">
                      <label className="text-xs font-bold text-slate-500 ml-1">Kích thước file tối đa (MB)</label>
                      <input 
                        type="number" 
                        value={settings.maxFileUploadSize}
                        onChange={(e) => handleInputChange('maxFileUploadSize', parseInt(e.target.value))}
                        className="w-full bg-slate-950 border border-slate-800 rounded-2xl py-3 px-4 text-white focus:ring-2 focus:ring-blue-600/20 focus:border-blue-600 outline-none transition-all"
                      />
                    </div>
                  </div>
                </div>

                <div className="space-y-6">
                  <h3 className="text-sm font-black text-blue-500 uppercase tracking-widest border-b border-slate-800 pb-4 flex items-center gap-2">
                    <Zap size={16} /> Kiểm soát vận hành
                  </h3>
                  <div className="space-y-4">
                    <div className="flex items-center justify-between p-5 bg-slate-950/50 rounded-2xl border border-slate-800 group hover:border-orange-500/30 transition-all">
                      <div className="flex gap-4">
                        <div className={`p-4 rounded-2xl ${settings.maintenanceMode ? 'bg-orange-500/10 text-orange-500 shadow-lg shadow-orange-500/10' : 'bg-slate-800 text-slate-500'}`}>
                          <AlertTriangle size={24} />
                        </div>
                        <div>
                          <h4 className="font-bold text-white text-sm">Chế độ bảo trì (Maintenance)</h4>
                          <p className="text-xs text-slate-500 mt-1 max-w-sm">Tạm thời ngừng truy cập của người dùng để nâng cấp hệ thống. Admin vẫn có quyền truy cập.</p>
                        </div>
                      </div>
                      <button onClick={() => handleToggle('maintenanceMode')} className="text-slate-700 transition-all">
                        {settings.maintenanceMode ? <ToggleRight size={48} className="text-orange-500" /> : <ToggleLeft size={48} />}
                      </button>
                    </div>

                    <div className="flex items-center justify-between p-5 bg-slate-950/50 rounded-2xl border border-slate-800 group hover:border-green-500/30 transition-all">
                      <div className="flex gap-4">
                        <div className={`p-4 rounded-2xl ${settings.registrationEnabled ? 'bg-green-500/10 text-green-500 shadow-lg shadow-green-500/10' : 'bg-red-500/10 text-red-500'}`}>
                          <CheckCircle2 size={24} />
                        </div>
                        <div>
                          <h4 className="font-bold text-white text-sm">Cho phép đăng ký mới</h4>
                          <p className="text-xs text-slate-500 mt-1 max-w-sm">Bật/Tắt khả năng tạo tài khoản mới cho Freelancer và Client.</p>
                        </div>
                      </div>
                      <button onClick={() => handleToggle('registrationEnabled')} className="text-slate-700 transition-all">
                        {settings.registrationEnabled ? <ToggleRight size={48} className="text-green-500" /> : <ToggleLeft size={48} />}
                      </button>
                    </div>
                  </div>
                </div>
              </div>
            )}

            {/* --- TAB: SECURITY --- */}
            {activeTab === 'security' && (
              <div className="space-y-8">
                <div className="space-y-6">
                  <h3 className="text-sm font-black text-blue-500 uppercase tracking-widest border-b border-slate-800 pb-4 flex items-center gap-2">
                    <Shield size={16} /> Chính sách bảo mật
                  </h3>
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                    <div className="space-y-2">
                      <label className="text-xs font-bold text-slate-500 ml-1 flex items-center gap-2"><Lock size={12}/> Độ dài mật khẩu tối thiểu</label>
                      <input 
                        type="number" 
                        value={settings.minPasswordLength}
                        onChange={(e) => handleInputChange('minPasswordLength', parseInt(e.target.value))}
                        className="w-full bg-slate-950 border border-slate-800 rounded-2xl py-3 px-4 text-white focus:ring-2 focus:ring-blue-600/20 focus:border-blue-600 outline-none transition-all"
                      />
                    </div>
                    <div className="space-y-2">
                      <label className="text-xs font-bold text-slate-500 ml-1 flex items-center gap-2"><Clock size={12}/> Thời gian hết hạn phiên (Giây)</label>
                      <input 
                        type="number" 
                        value={settings.sessionTimeout}
                        onChange={(e) => handleInputChange('sessionTimeout', parseInt(e.target.value))}
                        className="w-full bg-slate-950 border border-slate-800 rounded-2xl py-3 px-4 text-white focus:ring-2 focus:ring-blue-600/20 focus:border-blue-600 outline-none transition-all"
                      />
                    </div>
                  </div>
                </div>

                <div className="bg-blue-600/5 rounded-3xl p-6 border border-blue-600/10">
                  <div className="flex gap-4">
                    <div className="p-3 bg-blue-600 rounded-2xl text-white self-start shadow-lg shadow-blue-600/20">
                      <Lock size={24} />
                    </div>
                    <div>
                      <h4 className="text-white font-bold">An ninh tài khoản</h4>
                      <p className="text-sm text-slate-400 mt-2 leading-relaxed">
                        Chính sách bảo mật áp dụng cho toàn bộ các thành viên trên hệ thống. Việc thay đổi độ dài mật khẩu sẽ không ảnh hưởng đến các tài khoản đã tồn tại.
                      </p>
                    </div>
                  </div>
                </div>
              </div>
            )}

            {/* --- TAB: NOTIFICATIONS --- */}
            {activeTab === 'notifications' && (
              <div className="space-y-8">
                <h3 className="text-sm font-black text-blue-500 uppercase tracking-widest border-b border-slate-800 pb-4 flex items-center gap-2">
                  <Bell size={16} /> Cấu hình thông báo
                </h3>
                
                <div className="space-y-4">
                  <div className="flex items-center justify-between p-5 bg-slate-950/50 rounded-2xl border border-slate-800">
                    <div className="flex gap-4 text-slate-300">
                      <div className="p-4 bg-slate-800 rounded-2xl text-blue-500"><Mail size={24} /></div>
                      <div>
                        <h4 className="font-bold text-white text-sm">Gửi thông báo qua Email</h4>
                        <p className="text-xs text-slate-500 mt-1">Sử dụng hệ thống SMTP để gửi thông báo tự động (Job mới, Thanh toán...).</p>
                      </div>
                    </div>
                    <button onClick={() => handleToggle('emailNotifications')} className="text-slate-700">
                      {settings.emailNotifications ? <ToggleRight size={48} className="text-blue-500" /> : <ToggleLeft size={48} />}
                    </button>
                  </div>

                  <div className="flex items-center justify-between p-5 bg-slate-950/50 rounded-2xl border border-slate-800">
                    <div className="flex gap-4 text-slate-300">
                      <div className="p-4 bg-slate-800 rounded-2xl text-indigo-500"><Server size={24} /></div>
                      <div>
                        <h4 className="font-bold text-white text-sm">Hệ thống thông báo Real-time</h4>
                        <p className="text-xs text-slate-500 mt-1">Kích hoạt Socket.io để đẩy thông báo trực tiếp lên giao diện người dùng.</p>
                      </div>
                    </div>
                    <button onClick={() => handleToggle('systemNotifications')} className="text-slate-700">
                      {settings.systemNotifications ? <ToggleRight size={48} className="text-indigo-500" /> : <ToggleLeft size={48} />}
                    </button>
                  </div>

                  <div className="p-5 bg-slate-950/50 rounded-2xl border border-slate-800 space-y-4">
                    <div className="flex items-center gap-3 text-white font-bold text-sm">
                      <Trash2 size={18} className="text-red-500" /> Tự động dọn dẹp nhật ký
                    </div>
                    <div className="flex items-center gap-4">
                      <input 
                        type="range" min="7" max="90" step="7" 
                        value={settings.notificationCleanupDays}
                        onChange={(e) => handleInputChange('notificationCleanupDays', parseInt(e.target.value))}
                        className="flex-1 h-2 bg-slate-800 rounded-lg appearance-none cursor-pointer accent-blue-600"
                      />
                      <span className="bg-slate-800 px-4 py-1.5 rounded-xl font-black text-blue-500 text-xs">{settings.notificationCleanupDays} Ngày</span>
                    </div>
                    <p className="text-[10px] text-slate-600 uppercase tracking-widest font-black">Xóa các thông báo đã đọc sau khoảng thời gian này</p>
                  </div>
                </div>
              </div>
            )}

            {/* --- TAB: DATABASE --- */}
            {activeTab === 'database' && (
              <div className="space-y-8">
                <h3 className="text-sm font-black text-blue-500 uppercase tracking-widest border-b border-slate-800 pb-4 flex items-center gap-2">
                  <Database size={16} /> Quản lý dữ liệu & Lưu trữ
                </h3>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                   <div className="bg-slate-950/50 border border-slate-800 p-6 rounded-3xl flex flex-col items-center text-center">
                      <div className="w-16 h-16 bg-blue-600/10 text-blue-500 rounded-2xl flex items-center justify-center mb-4">
                        <HardDrive size={32} />
                      </div>
                      <h4 className="text-white font-bold">Sao lưu tự động</h4>
                      <p className="text-xs text-slate-500 mt-2 mb-6">Tự động sao lưu Database lên Cloud định kỳ 24h một lần.</p>
                      <button onClick={() => handleToggle('backupEnabled')} className={`px-6 py-2 rounded-xl text-xs font-black uppercase tracking-widest transition-all ${
                        settings.backupEnabled ? 'bg-blue-600 text-white shadow-lg shadow-blue-600/20' : 'bg-slate-800 text-slate-500'
                      }`}>
                        {settings.backupEnabled ? 'Đã kích hoạt' : 'Đã tắt'}
                      </button>
                   </div>

                   <div className="bg-slate-950/50 border border-slate-800 p-6 rounded-3xl flex flex-col items-center text-center">
                      <div className="w-16 h-16 bg-purple-600/10 text-purple-500 rounded-2xl flex items-center justify-center mb-4">
                        <CloudIcon size={32} />
                      </div>
                      <h4 className="text-white font-bold">Trạng thái cuối</h4>
                      <p className="text-xs text-slate-500 mt-2">Lần cuối sao lưu thành công:</p>
                      <p className="text-xs font-black text-slate-300 mt-1">{settings.lastBackupAt ? new Date(settings.lastBackupAt).toLocaleString() : 'Chưa có dữ liệu'}</p>
                      <button 
                        onClick={handleBackup}
                        className="mt-6 px-6 py-2 border border-slate-800 text-slate-400 hover:text-white hover:bg-slate-800 rounded-xl text-[10px] font-black uppercase tracking-widest transition-all"
                      >
                        Sao lưu ngay
                      </button>
                   </div>
                </div>

                <div className="bg-red-500/5 border border-red-500/10 rounded-3xl p-6">
                  <h4 className="text-red-500 font-black text-xs uppercase tracking-widest mb-3">Vùng nguy hiểm</h4>
                  <div className="flex items-center justify-between gap-4">
                    <p className="text-sm text-slate-500 font-medium leading-relaxed">Xóa toàn bộ Logs và Nhật ký hoạt động cũ để giải phóng không gian lưu trữ của Server.</p>
                    <button 
                      onClick={handleClearLogs}
                      className="px-6 py-3 bg-red-500/10 hover:bg-red-500 text-red-500 hover:text-white rounded-2xl text-xs font-black uppercase tracking-widest transition-all whitespace-nowrap"
                    >
                      Dọn dẹp Logs
                    </button>
                  </div>
                </div>
              </div>
            )}

            {/* Footer Notice */}
            <div className="bg-blue-600/5 rounded-3xl p-6 border border-blue-600/10">
              <div className="flex gap-4">
                <div className="p-3 bg-blue-600 rounded-2xl text-white self-start shadow-lg shadow-blue-600/20">
                  <Shield size={24} />
                </div>
                <div>
                  <h4 className="text-white font-bold">Lưu ý quan trọng</h4>
                  <p className="text-sm text-slate-400 mt-2 leading-relaxed">
                    Mọi cấu hình hệ thống sau khi lưu sẽ có hiệu lực tức thì trên toàn bộ backend. Nếu kích hoạt "Chế độ bảo trì", chỉ tài khoản Admin mới có thể truy cập hệ thống.
                  </p>
                </div>
              </div>
            </div>

          </div>
        </div>
      </div>
    </div>
  );
};

export default AdminSettings;
