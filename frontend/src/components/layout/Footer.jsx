import React from 'react';
import { Github, Twitter, Linkedin, Mail } from 'lucide-react';
import { Link } from 'react-router-dom';
import useAuthStore from '../../stores/useAuthStore';


const Footer = () => {
  const [siteSettings, setSiteSettings] = React.useState({ siteName: 'FreelancerAI' });


  React.useEffect(() => {
    // Only fetch if admin, otherwise use default
    if (useAuthStore.getState().user?.role !== 'admin') return;

    const fetchSiteSettings = async () => {
      try {
        const res = await (await import('../../services/api')).default.get('/admin/settings');
        setSiteSettings(res.data);
      } catch (err) {
        // Fallback
      }
    };
    fetchSiteSettings();
  }, []);

  return (
    <footer className="bg-white dark:bg-slate-950 border-t border-slate-100 dark:border-slate-800 transition-colors duration-300">
      <div className="max-w-7xl mx-auto py-12 px-4 sm:px-6 lg:px-8">
        <div className="grid grid-cols-1 md:grid-cols-4 gap-12">
          <div className="col-span-1 md:col-span-2">
            <div className="flex items-center group mb-4">
              <div className="w-8 h-8 bg-blue-600 rounded-lg flex items-center justify-center mr-2">
                <span className="text-white font-bold text-xl">A</span>
              </div>
              <span className="font-extrabold text-slate-900 dark:text-white text-xl tracking-tight">
                {siteSettings.siteName.includes('AI') ? (
                  <>
                    {siteSettings.siteName.replace('AI', '')}<span className="text-blue-600">AI</span>
                  </>
                ) : (
                  siteSettings.siteName
                )}
              </span>

            </div>
            <p className="text-slate-500 dark:text-slate-400 max-w-xs leading-relaxed">
              Hệ thống Matching Freelancer thông minh sử dụng trí tuệ nhân tạo để kết nối đúng người, đúng việc.
            </p>
            <div className="flex space-x-5 mt-6">
              <a href="#" className="text-slate-400 hover:text-blue-600 transition-colors"><Twitter size={20} /></a>
              <a href="#" className="text-slate-400 hover:text-blue-600 transition-colors"><Github size={20} /></a>
              <a href="#" className="text-slate-400 hover:text-blue-600 transition-colors"><Linkedin size={20} /></a>
            </div>
          </div>
          
          <div>
            <h3 className="text-sm font-bold text-slate-900 dark:text-white uppercase tracking-wider mb-4">Dành cho Freelancer</h3>
            <ul className="space-y-3">
              <li><a href="#" className="text-slate-500 dark:text-slate-400 hover:text-blue-600 dark:hover:text-blue-400 text-sm transition-colors font-medium">Tìm việc làm</a></li>
              <li><a href="#" className="text-slate-500 dark:text-slate-400 hover:text-blue-600 dark:hover:text-blue-400 text-sm transition-colors font-medium">Tạo hồ sơ</a></li>
              <li><a href="#" className="text-slate-500 dark:text-slate-400 hover:text-blue-600 dark:hover:text-blue-400 text-sm transition-colors font-medium">Bảo hiểm nghề nghiệp</a></li>
            </ul>
          </div>

          <div>
            <h3 className="text-sm font-bold text-slate-900 dark:text-white uppercase tracking-wider mb-4">Dành cho Client</h3>
            <ul className="space-y-3">
              <li><a href="#" className="text-slate-500 dark:text-slate-400 hover:text-blue-600 dark:hover:text-blue-400 text-sm transition-colors font-medium">Đăng tin tuyển dụng</a></li>
              <li><a href="#" className="text-slate-500 dark:text-slate-400 hover:text-blue-600 dark:hover:text-blue-400 text-sm transition-colors font-medium">Tìm chuyên gia</a></li>
              <li><a href="#" className="text-slate-500 dark:text-slate-400 hover:text-blue-600 dark:hover:text-blue-400 text-sm transition-colors font-medium">Gói doanh nghiệp</a></li>
            </ul>
          </div>
        </div>
        
        <div className="mt-12 pt-8 border-t border-slate-100 dark:border-slate-800 flex flex-col md:flex-row justify-between items-center">
          <p className="text-sm text-slate-500 dark:text-slate-400">
            &copy; {new Date().getFullYear()} {siteSettings.siteName}. All rights reserved.
          </p>
          <div className="flex items-center space-x-6 mt-4 md:mt-0">
            <Link to="/privacy" className="text-sm text-slate-500 dark:text-slate-400 hover:text-blue-600 font-medium">Chính sách bảo mật</Link>
            <Link to="/terms" className="text-sm text-slate-500 dark:text-slate-400 hover:text-blue-600 font-medium">Điều khoản sử dụng</Link>
            <Link to="/cookies" className="text-sm text-slate-500 dark:text-slate-400 hover:text-blue-600 font-medium">Cookie</Link>
          </div>
        </div>
      </div>
    </footer>
  );
};

export default Footer;
