import React, { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useTranslation } from 'react-i18next';
import { Sun, Moon, Languages, LogOut, Menu, X } from 'lucide-react';
import useAuthStore from '../../stores/useAuthStore';
import useThemeStore from '../../stores/useThemeStore';

import NotificationCenter from '../notifications/NotificationCenter';

const Navbar = () => {
  const { user, logout, isAuthenticated } = useAuthStore();
  const { isDarkMode, toggleTheme } = useThemeStore();
  const { t, i18n } = useTranslation();
  const [isMenuOpen, setIsMenuOpen] = useState(false);
  const [siteSettings, setSiteSettings] = useState({ siteName: 'FreelancerAI' });
  const navigate = useNavigate();

  React.useEffect(() => {
    if (user?.role !== 'admin') return;
    
    const fetchSiteSettings = async () => {
      try {
        const res = await (await import('../../services/api')).default.get('/admin/settings');
        setSiteSettings(res.data);
      } catch (err) {
        // Fallback to default
      }
    };
    fetchSiteSettings();
  }, [user]);


  const handleLogout = () => {
    logout();
    navigate('/login');
  };

  const toggleLanguage = () => {
    i18n.changeLanguage(i18n.language === 'vi' ? 'en' : 'vi');
  };

  const navLinks = [
    { name: t('jobs'), path: '/jobs' },
  ];

  if (user?.role === 'freelancer') {
    navLinks.push(
      { name: t('profiles'), path: '/profile' },
      { name: t('contracts'), path: '/contracts' }
    );
  } else if (user?.role === 'client') {
    navLinks.push(
      { name: 'Tìm ứng viên', path: '/freelancers' },
      { name: t('post_job'), path: '/post-job' },
      { name: t('manage_jobs'), path: '/my-jobs' }
    );
  }

  if (isAuthenticated) {
    navLinks.push({ name: 'Watchlist', path: '/watchlist' });
  }

  if (user?.role === 'admin') {
    navLinks.push({ name: t('admin.dashboard'), path: '/admin' });
  }

  return (
    <nav className="sticky top-0 z-50 bg-white dark:bg-[#001e00] border-b border-[var(--card-border)] font-inter">
      <div className="max-w-[1024px] mx-auto px-6">
        <div className="flex justify-between h-16 items-center">
          <div className="flex items-center gap-8">
            <Link to="/" className="flex items-center group">
              <div className="w-8 h-8 bg-[var(--accent)] rounded-md flex items-center justify-center mr-2">
                <span className="text-white font-bold text-xl">A</span>
              </div>
              <span className="font-bold text-[var(--foreground)] text-lg tracking-tight">
                {siteSettings.siteName.includes('AI') ? (
                  <>
                    {siteSettings.siteName.replace('AI', '')}<span className="text-[var(--accent)]">AI</span>
                  </>
                ) : (
                  siteSettings.siteName
                )}
              </span>
            </Link>
            
            <div className="hidden md:flex items-center space-x-1">
              {navLinks.map((link) => (
                <Link
                  key={link.path}
                  to={link.path}
                  className="text-[var(--foreground)] opacity-70 hover:opacity-100 px-4 py-2 text-sm font-semibold transition-opacity"
                >
                  {link.name}
                </Link>
              ))}
            </div>
          </div>

          <div className="hidden md:flex items-center space-x-4">
            <button
              onClick={toggleLanguage}
              className="p-2 text-slate-500 hover:text-[var(--accent)] transition-colors"
              title="Dịch"
            >
              <Languages size={20} />
            </button>
            <button
              onClick={toggleTheme}
              className="p-2 text-slate-500 hover:text-[var(--accent)] transition-colors"
              title="Giao diện"
            >
              {isDarkMode ? <Sun size={20} /> : <Moon size={20} />}
            </button>
            
            {isAuthenticated ? (
              <div className="flex items-center space-x-4 ml-4">
                <NotificationCenter />
                <div className="h-6 w-[1px] bg-[var(--card-border)]"></div>
                <div className="flex items-center space-x-3">
                  <div className="text-right">
                    <p className="text-sm font-bold text-[var(--foreground)] leading-none">
                      {user?.fullName}
                    </p>
                    <p className="text-[10px] text-slate-500 uppercase tracking-widest mt-1">{user?.role}</p>
                  </div>
                  <button
                    onClick={handleLogout}
                    className="p-2 text-slate-400 hover:text-red-500 transition-colors"
                  >
                    <LogOut size={18} />
                  </button>
                </div>
              </div>
            ) : (
              <div className="flex items-center space-x-4">
                <Link to="/login" className="text-sm font-bold text-[var(--foreground)] hover:text-[var(--accent)] transition-colors">
                  {t('login')}
                </Link>
                <Link to="/register" className="btn-primary py-2 px-6">
                  {t('register')}
                </Link>
              </div>
            )}
          </div>


          <div className="md:hidden flex items-center space-x-2">
            <button onClick={toggleTheme} className="p-2 text-slate-500">
              {isDarkMode ? <Sun size={20} /> : <Moon size={20} />}
            </button>
            <button
              onClick={() => setIsMenuOpen(!isMenuOpen)}
              className="p-2 text-slate-500"
            >
              {isMenuOpen ? <X size={24} /> : <Menu size={24} />}
            </button>
          </div>
        </div>
      </div>

      {/* Mobile Menu */}
      {isMenuOpen && (
        <div className="md:hidden glass border-t border-slate-200 dark:border-slate-800 p-4 space-y-2 animate-in slide-in-from-top duration-300">
          {navLinks.map((link) => (
            <Link
              key={link.path}
              to={link.path}
              className="block px-4 py-3 text-slate-700 dark:text-slate-200 font-bold hover:bg-blue-50 dark:hover:bg-blue-900/30 rounded-xl transition-colors"
              onClick={() => setIsMenuOpen(false)}
            >
              {link.name}
            </Link>
          ))}
          {isAuthenticated ? (
            <button
              onClick={handleLogout}
              className="w-full text-left px-4 py-3 text-red-600 font-bold hover:bg-red-50 dark:hover:bg-red-900/10 rounded-xl"
            >
              {t('logout')}
            </button>
          ) : (
            <div className="pt-4 flex flex-col space-y-2">
              <Link to="/login" className="block text-center px-4 py-3 font-bold text-slate-700 dark:text-slate-200 border rounded-xl" onClick={() => setIsMenuOpen(false)}>
                {t('login')}
              </Link>
              <Link to="/register" className="block text-center px-4 py-3 font-bold bg-blue-600 text-white rounded-xl" onClick={() => setIsMenuOpen(false)}>
                {t('register')}
              </Link>
            </div>
          )}
        </div>
      )}
    </nav>
  );
};

export default Navbar;
