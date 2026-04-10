import React, { useState, useEffect } from 'react';
import { NavLink, Outlet, useNavigate, useLocation, Link } from 'react-router-dom';
import {
  LayoutDashboard, Users, Briefcase, CreditCard,
  ShieldCheck, AlertTriangle, History, LogOut,
  Menu, X, ChevronRight, Zap, Bell, Search, Settings
} from 'lucide-react';
import useAuthStore from '../../stores/useAuthStore';
import api from '../../services/api';
import AdminNotificationDropdown from './AdminNotificationDropdown';

const getAvatarUrl = (url) => {
  if (!url) return null;
  if (url.startsWith('http')) return url;
  return `http://localhost:5000${url}`;
};

const NAV = [
  { label: 'Dashboard',       path: '/admin',          icon: LayoutDashboard, end: true },
  { label: 'Người dùng',      path: '/admin/users',    icon: Users },
  { label: 'Công việc',       path: '/admin/jobs',     icon: Briefcase },
  { label: 'Thanh toán',      path: '/admin/payments', icon: CreditCard },
  { label: 'Xét duyệt',       path: '/admin/verify',   icon: ShieldCheck },
  { label: 'Báo cáo',         path: '/admin/reports',  icon: AlertTriangle },
  { label: 'Matching',        path: '/admin/matches',  icon: Zap },
  { label: 'Cài đặt',        path: '/admin/settings', icon: Settings },
  { label: 'Audit Logs',      path: '/admin/logs',     icon: History },
];

const pathMap = {
  'admin': 'Admin',
  'users': 'Người dùng',
  'jobs': 'Công việc',
  'payments': 'Thanh toán',
  'verify': 'Xét duyệt',
  'reports': 'Báo cáo',
  'matches': 'Matching',
  'logs': 'Audit Logs'
};

const Breadcrumbs = () => {
  const location = useLocation();
  const pathnames = location.pathname.split('/').filter((x) => x);

  return (
    <nav className="flex items-center space-x-2 text-xs font-bold uppercase tracking-wider">
      {pathnames.map((value, index) => {
        const last = index === pathnames.length - 1;
        const to = `/${pathnames.slice(0, index + 1).join('/')}`;
        const label = pathMap[value] || value;

        return (
          <React.Fragment key={to}>
            {index > 0 && <ChevronRight size={12} className="text-slate-600" />}
            {last ? (
              <span className="text-blue-500">{label}</span>
            ) : (
              <Link to={to} className="text-slate-500 hover:text-slate-300 transition-colors">
                {label}
              </Link>
            )}
          </React.Fragment>
        );
      })}
    </nav>
  );
};

const Sidebar = ({ isOpen, setIsOpen, collapsed, setCollapsed }) => {
  const { logout, user } = useAuthStore();
  const navigate = useNavigate();
  const [siteSettings, setSiteSettings] = useState({ siteName: 'FreelanceMatch' });

  useEffect(() => {
    const fetchSiteSettings = async () => {
      try {
        const res = await api.get('/admin/settings');
        setSiteSettings(res.data);
      } catch (err) {
        console.error('Failed to fetch site settings:', err);
      }
    };
    fetchSiteSettings();
  }, []);

  const handleLogout = () => { logout(); navigate('/login'); };

  return (
    <>
      {/* Mobile Overlay */}
      {isOpen && (
        <div 
          className="fixed inset-0 bg-black/60 backdrop-blur-sm z-40 lg:hidden"
          onClick={() => setIsOpen(false)}
        />
      )}

      <aside className={`
        fixed top-0 left-0 h-screen bg-slate-950 border-r border-slate-800/60
        flex flex-col z-50 transition-all duration-300
        ${isOpen ? 'translate-x-0' : '-translate-x-full lg:translate-x-0'}
        ${collapsed ? 'lg:w-20' : 'lg:w-64'}
        w-64
      `}>
        {/* Logo */}
        <div className="flex items-center gap-3 px-5 h-16 border-b border-slate-800/60 flex-shrink-0">
          <div className="w-8 h-8 rounded-lg bg-blue-600 flex items-center justify-center flex-shrink-0 shadow-lg shadow-blue-600/20">
            <Zap size={18} className="text-white fill-current" />
          </div>
          <div className={`flex flex-col transition-opacity duration-300 ${collapsed ? 'lg:opacity-0' : 'opacity-100'}`}>
            <span className="font-black text-white text-sm tracking-tight leading-none truncate max-w-[150px]">{siteSettings.siteName}</span>
            <span className="text-[10px] text-blue-500 font-bold uppercase tracking-widest mt-1">Admin Panel</span>
          </div>
          <button
            onClick={() => setCollapsed(!collapsed)}
            className="ml-auto hidden lg:flex p-1.5 text-slate-500 hover:text-white transition-colors rounded-lg bg-slate-900 border border-slate-800/60"
          >
            {collapsed ? <ChevronRight size={14} /> : <X size={14} />}
          </button>
          <button
            onClick={() => setIsOpen(false)}
            className="lg:hidden p-2 text-slate-400"
          >
            <X size={20} />
          </button>
        </div>

        {/* Nav */}
        <nav className="flex-1 overflow-y-auto px-3 py-6 space-y-1.5 custom-scrollbar">
          {NAV.map(({ label, path, icon: Icon, end }) => (
            <NavLink
              key={path}
              to={path}
              end={end}
              onClick={() => setIsOpen(false)}
              className={({ isActive }) => `
                flex items-center gap-3 px-3.5 py-2.5 rounded-xl text-sm font-semibold transition-all group
                ${isActive
                  ? 'bg-blue-600 text-white shadow-lg shadow-blue-600/25'
                  : 'text-slate-400 hover:text-white hover:bg-slate-900'}
                ${collapsed ? 'lg:justify-center' : ''}
              `}
              title={collapsed ? label : undefined}
            >
              <Icon size={20} className={`flex-shrink-0 ${collapsed ? '' : 'group-hover:scale-110 transition-transform'}`} />
              <span className={`truncate duration-200 ${collapsed ? 'lg:hidden' : 'block'}`}>{label}</span>
            </NavLink>
          ))}
        </nav>

        {/* User Brief */}
        <div className="p-4 border-t border-slate-800/60 flex-shrink-0">
          <Link to="/admin/profile" className={`flex items-center gap-3 hover:bg-slate-900 p-2 rounded-xl transition-all group ${collapsed ? 'lg:justify-center' : ''}`}>
             <div className="w-10 h-10 rounded-xl bg-slate-800 flex items-center justify-center font-bold text-slate-300 border border-slate-700 group-hover:border-blue-600/50 overflow-hidden">
               {user?.avatar ? (
                 <img src={user.avatar} alt="avatar" className="w-full h-full object-cover" />
               ) : (
                user?.fullName?.[0]?.toUpperCase()
               )}
             </div>
             {!collapsed && (
               <div className="flex-1 min-w-0">
                 <p className="text-sm font-bold text-white truncate group-hover:text-blue-400 transition-colors">{user?.fullName}</p>
                 <p className="text-[10px] text-slate-500 truncate">Hồ sơ của bạn</p>
               </div>
             )}
          </Link>
          {!collapsed && (
            <button
              onClick={handleLogout}
              className="mt-4 w-full flex items-center justify-center gap-2 px-3 py-2 rounded-xl text-xs font-bold text-slate-400 hover:text-red-400 hover:bg-red-500/10 border border-transparent hover:border-red-500/20 transition-all uppercase tracking-widest"
            >
              <LogOut size={14} />
              <span>Đăng xuất</span>
            </button>
          )}
        </div>
      </aside>
    </>
  );
};

const AdminLayout = () => {
  const [isOpen, setIsOpen] = useState(false);
  const [collapsed, setCollapsed] = useState(false);
  const { logout, user } = useAuthStore();
  const navigate = useNavigate();

  // Search State
  const [searchQuery, setSearchQuery] = useState('');
  const [searchResults, setSearchResults] = useState({ users: [], jobs: [], logs: [] });
  const [showDropdown, setShowDropdown] = useState(false);
  const [isSearching, setIsSearching] = useState(false);

  // Debounced Search
  useEffect(() => {
    if (searchQuery.trim().length < 2) {
      setSearchResults({ users: [], jobs: [], logs: [] });
      setShowDropdown(false);
      return;
    }

    const timer = setTimeout(async () => {
      setIsSearching(true);
      try {
        const res = await api.get(`/admin/search?q=${searchQuery}`);
        setSearchResults(res.data);
        setShowDropdown(true);
      } catch (err) {
        console.error('Search error:', err);
      } finally {
        setIsSearching(false);
      }
    }, 500);

    return () => clearTimeout(timer);
  }, [searchQuery]);

  // Handle window resize for auto-closing sidebar
  useEffect(() => {
    const handleResize = () => {
      if (window.innerWidth >= 1024) setIsOpen(false);
    };
    window.addEventListener('resize', handleResize);
    return () => window.removeEventListener('resize', handleResize);
  }, []);

  return (
    <div className="min-h-screen bg-slate-950 text-slate-100 font-inter selection:bg-blue-600/30 selection:text-blue-200">
      <Sidebar 
        isOpen={isOpen} 
        setIsOpen={setIsOpen} 
        collapsed={collapsed} 
        setCollapsed={setCollapsed} 
      />
      
      <main
        className={`transition-all duration-300 min-h-screen flex flex-col`}
        style={{ 
          paddingLeft: window.innerWidth >= 1024 ? (collapsed ? '5rem' : '16rem') : '0'
        }}
      >
        {/* Top bar */}
        <header className="h-16 bg-slate-950/80 backdrop-blur-xl border-b border-slate-800/60 flex items-center px-4 lg:px-8 sticky top-0 z-30 justify-between">
          <div className="flex items-center gap-4">
            <button
              onClick={() => setIsOpen(true)}
              className="lg:hidden p-2 text-slate-400 hover:text-white transition-colors"
            >
              <Menu size={20} />
            </button>
            <Breadcrumbs />
          </div>

          <div className="flex items-center gap-3 lg:gap-6">
            <div className="hidden sm:flex relative">
              <Search size={16} className={`absolute left-3 top-1/2 -translate-y-1/2 transition-colors ${isSearching ? 'text-blue-500 animate-pulse' : 'text-slate-500'}`} />
              <input 
                type="text" 
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                onFocus={() => searchQuery.length >= 2 && setShowDropdown(true)}
                placeholder="Tìm kiếm nhanh..." 
                className="bg-slate-900 border border-slate-800 rounded-xl pl-9 pr-4 py-1.5 text-xs text-slate-300 w-48 lg:w-64 focus:ring-1 focus:ring-blue-600 outline-none transition-all placeholder:text-slate-600 focus:bg-slate-800"
              />

              {/* Search Results Dropdown */}
              {showDropdown && (
                <>
                  <div className="fixed inset-0 z-40" onClick={() => setShowDropdown(false)} />
                  <div className="absolute top-full mt-2 left-0 w-80 bg-slate-900 border border-slate-800 rounded-2xl shadow-2xl z-50 overflow-hidden animate-in fade-in zoom-in-95 duration-200">
                    <div className="max-h-[70vh] overflow-y-auto custom-scrollbar p-2">
                      
                      {/* Users Section */}
                      {searchResults.users.length > 0 && (
                        <div className="mb-4">
                          <p className="px-3 py-1 text-[10px] font-black text-slate-500 uppercase tracking-widest border-b border-slate-800/50 mb-1">Người dùng</p>
                          {searchResults.users.map(u => (
                            <Link 
                              key={u.id} 
                              to={`/admin/users?search=${u.email}`} 
                              onClick={() => setShowDropdown(false)}
                              className="flex items-center gap-3 px-3 py-2 hover:bg-slate-800 rounded-xl transition-colors group"
                            >
                              <div className="w-8 h-8 rounded-lg bg-blue-600/10 text-blue-500 flex items-center justify-center font-bold text-xs uppercase">
                                {u.fullName[0]}
                              </div>
                              <div className="flex-1 min-w-0">
                                <p className="text-xs font-bold text-slate-200 truncate group-hover:text-blue-400">{u.fullName}</p>
                                <p className="text-[10px] text-slate-500 truncate">{u.email} • <span className="capitalize">{u.role}</span></p>
                              </div>
                            </Link>
                          ))}
                        </div>
                      )}

                      {/* Jobs Section */}
                      {searchResults.jobs.length > 0 && (
                        <div className="mb-4">
                          <p className="px-3 py-1 text-[10px] font-black text-slate-500 uppercase tracking-widest border-b border-slate-800/50 mb-1">Công việc</p>
                          {searchResults.jobs.map(j => (
                            <Link 
                              key={j.id} 
                              to={`/admin/jobs?search=${j.title}`} 
                              onClick={() => setShowDropdown(false)}
                              className="flex items-center gap-3 px-3 py-2 hover:bg-slate-800 rounded-xl transition-colors group"
                            >
                              <div className="w-8 h-8 rounded-lg bg-purple-600/10 text-purple-500 flex items-center justify-center font-bold text-xs uppercase">
                                <Briefcase size={14} />
                              </div>
                              <div className="flex-1 min-w-0">
                                <p className="text-xs font-bold text-slate-200 truncate group-hover:text-purple-400">{j.title}</p>
                                <p className="text-[10px] text-slate-500 truncate">{j.status} • ${j.budget}</p>
                              </div>
                            </Link>
                          ))}
                        </div>
                      )}

                      {/* Logs Section */}
                      {searchResults.logs.length > 0 && (
                        <div className="mb-2">
                          <p className="px-3 py-1 text-[10px] font-black text-slate-500 uppercase tracking-widest border-b border-slate-800/50 mb-1">Nhật ký hệ thống</p>
                          {searchResults.logs.map(l => (
                            <Link 
                              key={l.id} 
                              to="/admin/logs" 
                              onClick={() => setShowDropdown(false)}
                              className="flex items-center gap-3 px-3 py-2 hover:bg-slate-800 rounded-xl transition-colors group"
                            >
                              <div className="w-8 h-8 rounded-lg bg-slate-800 text-slate-500 flex items-center justify-center font-bold text-xs uppercase">
                                <History size={14} />
                              </div>
                              <div className="flex-1 min-w-0">
                                <p className="text-xs font-bold text-slate-200 truncate group-hover:text-slate-100">{l.action}</p>
                                <p className="text-[10px] text-slate-500 truncate">{new Date(l.createdAt).toLocaleDateString()}</p>
                              </div>
                            </Link>
                          ))}
                        </div>
                      )}

                      {searchResults.users.length === 0 && searchResults.jobs.length === 0 && searchResults.logs.length === 0 && (
                        <div className="p-8 text-center">
                          <p className="text-xs text-slate-500 font-bold">Không tìm thấy kết quả cho "{searchQuery}"</p>
                        </div>
                      )}
                    </div>
                  </div>
                </>
              )}
            </div>
            
            <AdminNotificationDropdown />
            
            <Link to="/admin/profile" className="flex items-center gap-3 pl-4 border-l border-slate-800/60 group">
              <div className="hidden md:block text-right">
                <p className="text-xs font-bold text-white leading-none group-hover:text-blue-400 transition-colors">{user?.fullName}</p>
                <p className="text-[10px] text-slate-500 mt-1 uppercase tracking-tight">System Admin</p>
              </div>
              <div className="w-8 h-8 rounded-lg bg-slate-800 border border-slate-700 overflow-hidden flex items-center justify-center font-bold text-[10px] text-slate-400 group-hover:border-blue-600/50 transition-all">
                {user?.avatar ? (
                 <img src={getAvatarUrl(user.avatar)} alt="avatar" className="w-full h-full object-cover" />
                ) : (
                  user?.fullName?.[0]?.toUpperCase()
                )}
              </div>
            </Link>
          </div>
        </header>

        {/* Content area - Full width */}
        <div className="flex-1 p-4 lg:p-6 w-full max-w-none overflow-x-hidden">
          <Outlet />
        </div>
      </main>
    </div>
  );
};

export default AdminLayout;

