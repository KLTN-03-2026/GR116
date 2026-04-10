import React, { useState, useEffect } from 'react';
import { Bookmark, Briefcase, Users, SearchX, Loader2, ArrowRight } from 'lucide-react';
import api from '../services/api';
import JobCard from '../components/job/JobCard';
import { useNavigate } from 'react-router-dom';

import useAuthStore from '../stores/useAuthStore';

const getAvatarUrl = (url) => {
  if (!url) return null;
  if (url.startsWith('http')) return url;
  return `http://localhost:5000${url}`;
};

const WatchlistPage = () => {
  const { user } = useAuthStore();
  const [favorites, setFavorites] = useState([]);
  const [loading, setLoading] = useState(true);
  const [activeTab, setActiveTab] = useState(user?.role === 'client' ? 'freelancer' : 'job');
  const navigate = useNavigate();

  useEffect(() => {
    fetchFavorites();
  }, []);

  const fetchFavorites = async () => {
    try {
      setLoading(true);
      const res = await api.get('/favorites');
      setFavorites(res.data);
    } catch (err) {
      console.error('Fetch Favorites Error:', err);
    } finally {
      setLoading(false);
    }
  };

  const filteredFavorites = favorites.filter(f => f.type === activeTab);

  return (
    <div className="pb-20">
      <div className="flex flex-col md:flex-row justify-between items-end gap-6 mb-12 pb-8 border-b border-slate-100 dark:border-slate-800">
        <div>
          <h1 className="text-4xl font-black text-slate-900 dark:text-white tracking-tight flex items-center gap-4">
            <Bookmark className="text-blue-600 w-10 h-10" /> Watchlist
          </h1>
          <p className="mt-2 text-slate-500 font-medium text-lg">
            Quản lý các tin tuyển dụng và ứng viên tiềm năng bạn đã lưu lại
          </p>
        </div>

        <div className="flex bg-slate-100 dark:bg-slate-800 p-1.5 rounded-2xl">
          {user?.role !== 'client' && (
            <button
              onClick={() => setActiveTab('job')}
              className={`px-8 py-3 rounded-xl font-black text-sm transition-all flex items-center gap-2 ${
                activeTab === 'job' 
                  ? 'bg-white dark:bg-slate-700 text-blue-600 shadow-xl shadow-blue-600/5' 
                  : 'text-slate-500 hover:text-slate-700'
              }`}
            >
              <Briefcase size={18} /> Công việc ({favorites.filter(f => f.type === 'job').length})
            </button>
          )}
          {user?.role !== 'freelancer' && (
            <button
              onClick={() => setActiveTab('freelancer')}
              className={`px-8 py-3 rounded-xl font-black text-sm transition-all flex items-center gap-2 ${
                activeTab === 'freelancer' 
                  ? 'bg-white dark:bg-slate-700 text-blue-600 shadow-xl shadow-blue-600/5' 
                  : 'text-slate-500 hover:text-slate-700'
              }`}
            >
              <Users size={18} /> Freelancer ({favorites.filter(f => f.type === 'freelancer').length})
            </button>
          )}
        </div>
      </div>

      {loading ? (
        <div className="py-32 flex flex-col items-center justify-center text-slate-400">
          <Loader2 className="animate-spin mb-4" size={40} />
          <p className="font-bold uppercase tracking-widest text-xs">Đang tải danh sách của bạn...</p>
        </div>
      ) : filteredFavorites.length > 0 ? (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
          {filteredFavorites.map((fav) => (
            activeTab === 'job' ? (
              <JobCard 
                key={fav.id} 
                job={{ ...fav.job, isFavorited: true }} 
                userRole="freelancer" 
                onQuickView={() => navigate(`/jobs/${fav.job.id}`)}
              />
            ) : (
              <div key={fav.id} className="group bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 p-8 rounded-[32px] hover:shadow-2xl hover:shadow-blue-500/10 transition-all duration-300">
                <div className="flex items-start gap-6 mb-8">
                   <div className="w-16 h-16 rounded-2xl bg-gradient-to-br from-blue-500 to-indigo-600 flex items-center justify-center text-white text-2xl font-black shadow-lg">
                      {fav.freelancer?.avatar ? (
                        <img src={getAvatarUrl(fav.freelancer.avatar)} alt="avatar" className="w-full h-full object-cover rounded-2xl" />
                      ) : fav.freelancer?.fullName?.[0]?.toUpperCase()}
                   </div>
                   <div className="flex-grow">
                      <h3 className="font-black text-xl text-slate-900 dark:text-white group-hover:text-blue-600 transition-colors tracking-tight">
                        {fav.freelancer?.fullName}
                      </h3>
                      <p className="text-sm text-slate-500 font-bold mt-1">
                        {fav.freelancer?.profile?.location || 'Remote'}
                      </p>
                   </div>
                </div>
                
                <div className="mb-8">
                   <div className="flex flex-wrap gap-2">
                      {fav.freelancer?.profile?.skills?.slice(0, 3).map((s, i) => (
                        <span key={i} className="px-3 py-1 bg-slate-50 dark:bg-slate-800 text-slate-600 dark:text-slate-400 rounded-xl text-[10px] font-black uppercase tracking-wider border border-slate-100 dark:border-slate-700">
                          {s}
                        </span>
                      ))}
                      {(fav.freelancer?.profile?.skills?.length > 3) && (
                        <span className="text-[10px] font-black text-slate-400 pt-1">+{fav.freelancer.profile.skills.length - 3} more</span>
                      )}
                   </div>
                </div>

                <button 
                  onClick={() => navigate(`/profile/${fav.targetId}`)}
                  className="w-full py-4 bg-slate-900 dark:bg-white text-white dark:text-slate-900 rounded-2xl font-black text-sm flex items-center justify-center gap-2 hover:scale-[1.02] active:scale-95 transition-all shadow-xl shadow-slate-900/10"
                >
                  Xem hồ sơ <ArrowRight size={16} />
                </button>
              </div>
            )
          ))}
        </div>
      ) : (
        <div className="py-32 text-center bg-slate-50 dark:bg-slate-950 rounded-[40px] border-2 border-dashed border-slate-200 dark:border-slate-800">
          <div className="w-24 h-24 bg-white dark:bg-slate-900 rounded-3xl flex items-center justify-center mx-auto mb-6 shadow-xl text-slate-200">
            <SearchX size={48} />
          </div>
          <h3 className="text-2xl font-black text-slate-900 dark:text-white mb-2">Watchlist của bạn đang trống</h3>
          <p className="text-slate-500 max-w-sm mx-auto font-medium">
            Hãy khám phá các {activeTab === 'job' ? 'công việc' : 'freelancer'} và nhấn vào ngôi sao để lưu lại tại đây nhé!
          </p>
          <button 
            onClick={() => navigate(activeTab === 'job' ? '/jobs' : '/freelancers')}
            className="mt-8 px-10 py-4 bg-blue-600 text-white font-black rounded-2xl hover:bg-blue-700 transition-all shadow-lg shadow-blue-600/20 active:scale-95"
          >
            Khám phá ngay
          </button>
        </div>
      )}
    </div>
  );
};

export default WatchlistPage;
