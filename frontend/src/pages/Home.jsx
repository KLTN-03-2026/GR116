import React from 'react';
import { useTranslation } from 'react-i18next';
import useAuthStore from '../stores/useAuthStore';
import RecommendedJobs from '../components/matching/RecommendedJobs';
import { Search, Zap, Shield, TrendingUp, Briefcase } from 'lucide-react';
import { Link } from 'react-router-dom';

const Home = () => {
  const { t } = useTranslation();
  const { user } = useAuthStore();

  const stats = [
    { label: 'Dự án đang mở', value: '12,480+', icon: <TrendingUp className="text-green-500" /> },
    { label: 'Freelancer chuyên nghiệp', value: '8,500+', icon: <Zap className="text-blue-500" /> },
    { label: 'Tỉ lệ kết nối AI', value: '98.5%', icon: <Shield className="text-indigo-500" /> },
    { label: 'Tiết kiệm thời gian', value: '75%', icon: <TrendingUp className="text-orange-500" /> }
  ];

  const categories = [
    { name: 'Phát triển Web', count: '4k+', icon: <Briefcase /> },
    { name: 'AI & Data Science', count: '1.2k+', icon: <TrendingUp /> },
    { name: 'Mobile App', count: '2.5k+', icon: <Zap /> },
    { name: 'UI/UX Design', count: '3k+', icon: <Shield /> },
    { name: 'Marketing', count: '2k+', icon: <Search /> },
    { name: 'Viết lách', count: '1.8k+', icon: <Briefcase /> }
  ];

  return (
    <div className="pb-32">
      {/* Hero Section */}
      <section className="relative py-28 md:py-40 flex flex-col items-center text-center overflow-hidden">
        {/* Subtle Background Elements */}
        <div className="absolute top-0 inset-x-0 h-96 bg-gradient-to-b from-blue-50/50 to-transparent pointer-events-none -z-10 dark:from-blue-900/10"></div>
        <div className="absolute top-20 left-1/4 w-72 h-72 bg-blue-100/30 rounded-full blur-3xl pointer-events-none -z-10 dark:bg-blue-900/5"></div>

        <div className="animate-in fade-in slide-in-from-bottom-6 duration-1000">
           <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-blue-50 dark:bg-blue-900/20 border border-blue-100 dark:border-blue-800 text-blue-600 dark:text-blue-400 text-xs font-bold uppercase tracking-widest mb-8">
             <Zap size={14} className="animate-pulse" />
             AI-Powered Marketplace v2.0
           </div>
           
           <h1 className="text-5xl md:text-7xl font-black tracking-tight text-slate-900 dark:text-white max-w-5xl leading-[1.1]">
             {t('home.hero_title', 'Kết nối trí tuệ')} <br /> 
             <span className="text-blue-600">
               {t('home.hero_subtitle', 'Tạo dựng tương lai')}
             </span>
           </h1>
           <p className="mt-8 text-xl text-slate-500 dark:text-slate-400 max-w-2xl mx-auto leading-relaxed">
             Hệ thống kết nối Freelancer đột phá sử dụng **Gemini AI** để tìm đúng người cho đúng việc chỉ trong vài giây.
           </p>
           
           <div className="mt-12 flex flex-wrap items-center justify-center gap-6">
             <Link to="/jobs" className="btn-primary px-12 py-5 text-lg shadow-xl shadow-blue-500/20 active:scale-95 transition-all">
               {t('home.explore_now', 'Khám phá ngay')}
             </Link>
             <Link to="/post-job" className="btn-secondary px-12 py-5 text-lg active:scale-95 transition-all border-slate-200 dark:border-slate-800">
               {t('home.post_now', 'Đăng tin mới')}
             </Link>
           </div>
        </div>
      </section>

      {/* Stats Section */}
      <section className="container mx-auto px-6 -mt-10 mb-32 relative z-10">
        <div className="grid grid-cols-2 lg:grid-cols-4 gap-6">
           {stats.map((stat, i) => (
             <div key={i} className="card-clean p-8 flex flex-col items-center border border-slate-100 dark:border-slate-800/50 hover:border-blue-200 dark:hover:border-blue-900/30 transition-all group">
                <div className="w-12 h-12 rounded-xl bg-slate-50 dark:bg-slate-800/50 flex items-center justify-center mb-4 group-hover:scale-110 transition-transform">
                   {stat.icon}
                </div>
                <div className="text-2xl font-black text-slate-900 dark:text-white mb-1">{stat.value}</div>
                <div className="text-xs font-bold text-slate-400 uppercase tracking-widest">{stat.label}</div>
             </div>
           ))}
        </div>
      </section>

      {/* Categories Section */}
      <section className="container mx-auto px-6 mb-32">
        <div className="flex flex-col md:flex-row justify-between items-end gap-6 mb-16">
           <div className="max-w-xl">
              <h2 className="text-3xl font-black text-slate-900 dark:text-white mb-4 italic">Lĩnh vực hàng đầu</h2>
              <p className="text-slate-500">Hàng ngàn công việc chất lượng cao thuộc nhiều lĩnh vực khác nhau đang chờ đợi bạn.</p>
           </div>
           <Link to="/jobs" className="text-blue-600 font-bold hover:underline inline-flex items-center gap-2 text-sm">
             Xem tất cả lĩnh vực <Search size={16} />
           </Link>
        </div>
        
        <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-6 gap-6">
           {categories.map((cat, i) => (
             <Link key={i} to={`/jobs?query=${cat.name}`} className="group p-6 bg-transparent border border-slate-100 dark:border-slate-800/50 hover:bg-slate-50 dark:hover:bg-slate-900 rounded-2xl transition-all">
                <div className="w-10 h-10 rounded-lg bg-blue-50 dark:bg-blue-950/50 flex items-center justify-center text-blue-600 mb-4 group-hover:bg-blue-600 group-hover:text-white transition-all">
                   {cat.icon}
                </div>
                <h3 className="font-bold text-slate-900 dark:text-white text-sm mb-1">{cat.name}</h3>
                <span className="text-xs text-slate-400">{cat.count} jobs</span>
             </Link>
           ))}
        </div>
      </section>

      {/* AI Process Section */}
      <section className="bg-slate-900 dark:bg-black py-32 relative overflow-hidden">
        {/* Abstract Pattern */}
        <div className="absolute inset-0 opacity-10 pointer-events-none">
          <div className="absolute top-0 left-0 w-full h-full bg-[radial-gradient(circle_at_50%_120%,rgba(37,99,235,0.4),transparent)]"></div>
        </div>

        <div className="container mx-auto px-6 relative z-10">
          <div className="text-center mb-20">
            <h2 className="text-3xl md:text-4xl font-black text-white mb-6">Sức mạnh của AI Matching</h2>
            <p className="text-slate-400 max-w-2xl mx-auto">Chúng tôi loại bỏ rào cản và sự không chắc chắn trong tìm kiếm nhân sự bằng thuật toán AI tiên tiến nhất hiện nay.</p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-16 md:gap-8">
            {[
              { 
                title: 'Hiểu sâu yêu cầu', 
                desc: 'Phân tích văn bản sử dụng NLP (Natural Language Processing) để hiểu ý định thực sự của khách hàng.',
                icon: <Search className="text-blue-400" />
              },
              { 
                title: 'Khớp hồ sơ đa chiều', 
                desc: 'Đánh giá kỹ năng, kinh nghiệm và tính cách để tìm ra sự tương thích hoàn hảo giữa hai bên.',
                icon: <Zap className="text-blue-400" />
              },
              { 
                title: 'Đề xuất tối ưu', 
                desc: 'Chỉ hiển thị những ứng viên thực sự tiềm năng, giúp tiết kiệm 90% thời gian sàng lọc hồ sơ.',
                icon: <Shield className="text-blue-400" />
              }
            ].map((item, i) => (
              <div key={i} className="relative group p-8 rounded-3xl bg-slate-800/50 border border-slate-700/50 hover:bg-slate-800 transition-all">
                <div className="absolute -top-6 left-8 w-12 h-12 rounded-2xl bg-blue-600 flex items-center justify-center shadow-lg shadow-blue-600/30">
                   {item.icon}
                </div>
                <h3 className="text-xl font-bold text-white mb-4 mt-4">{item.title}</h3>
                <p className="text-slate-400 text-sm leading-relaxed">{item.desc}</p>
                <div className="absolute bottom-0 right-0 p-4 font-black text-4xl text-slate-700/30 group-hover:text-blue-500/20 transition-colors">
                  0{i+1}
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Recommended Jobs (Dynamic) */}
      <div className="container mx-auto px-6 py-32">
        {user?.role === 'freelancer' ? (
          <div>
            <div className="flex items-center justify-between mb-12">
              <div>
                <h2 className="text-3xl font-black text-slate-900 dark:text-white italic">Dự án gợi ý</h2>
                <p className="text-slate-500 text-sm">Dành riêng cho kỹ năng và hồ sơ của bạn</p>
              </div>
              <Link to="/jobs" className="text-blue-600 font-bold hover:underline text-sm">Xem tất cả</Link>
            </div>
            <RecommendedJobs />
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
             <div className="card-clean p-10 bg-blue-600 text-white border-none flex flex-col justify-between group">
                <div>
                   <h3 className="text-3xl font-black mb-6 leading-tight tracking-tight">Thuê nhân tài <br/>đẳng cấp thế giới</h3>
                   <p className="text-blue-100 text-sm mb-10 leading-relaxed max-w-xs">Tiếp cận với hàng ngàn chuyên gia giỏi nhất, sẵn sàng thực hiện dự án của bạn ngay lập tức.</p>
                   <ul className="space-y-3 mb-12">
                      {['Đăng việc chỉ trong 2 phút', 'AI tự động gợi ý freelancer', 'Giao dịch an toàn 100%'].map((s, i) => (
                         <li key={i} className="flex items-center gap-3 text-sm font-medium">
                            <Shield size={16} className="text-blue-200" /> {s}
                         </li>
                      ))}
                   </ul>
                </div>
                <Link to="/register" className="bg-white text-blue-600 py-4 px-8 rounded-xl font-black text-center group-hover:bg-blue-50 transition-colors">Bắt đầu Thuê</Link>
             </div>
             <div className="card-clean p-10 flex flex-col justify-between group">
                <div>
                   <h3 className="text-3xl font-black text-slate-900 dark:text-white mb-6 leading-tight tracking-tight">Tìm kiếm <br/>cơ hội đột phá</h3>
                   <p className="text-slate-500 text-sm mb-10 leading-relaxed max-w-xs">Tự do làm việc theo cách bạn muốn, ở bất cứ đâu. Thu nhập ổn định và không giới hạn.</p>
                   <ul className="space-y-3 mb-12">
                      {['Phí dịch vụ thấp nhất thị trường', 'Nhận thanh toán nhanh chóng', 'Xây dựng uy tín chuyên gia'].map((s, i) => (
                         <li key={i} className="flex items-center gap-3 text-sm font-medium text-slate-600 dark:text-slate-400">
                            <Zap size={16} className="text-orange-500" /> {s}
                         </li>
                      ))}
                   </ul>
                </div>
                <Link to="/register" className="bg-slate-900 text-white dark:bg-white dark:text-slate-900 py-4 px-8 rounded-xl font-black text-center group-hover:opacity-90 transition-opacity">Ứng tuyển ngay</Link>
             </div>
          </div>
        )}
      </div>

      {/* CTA Final */}
      <section className="container mx-auto px-6 py-20 text-center">
         <div className="card-clean bg-slate-50 dark:bg-slate-900/50 border-dashed p-20 flex flex-col items-center">
            <h2 className="text-4xl font-black text-slate-900 dark:text-white mb-6 max-w-2xl">Sẵn sàng để đưa dự án của bạn lên tầm cao mới?</h2>
            <p className="text-slate-500 mb-12 max-w-lg">Tham gia cùng hàng ngàn khách hàng và freelancer đang phát triển mỗi ngày trên nền tảng của chúng tôi.</p>
            <div className="flex flex-wrap gap-4 justify-center">
               <Link to="/post-job" className="btn-primary px-12 py-5 text-lg font-black">Bắt đầu ngay</Link>
               <button className="px-12 py-5 text-slate-500 font-bold hover:text-slate-900 dark:hover:text-white transition-colors underline underline-offset-8">Xem bảng giá</button>
            </div>
         </div>
      </section>
    </div>
  );
};

export default Home;

