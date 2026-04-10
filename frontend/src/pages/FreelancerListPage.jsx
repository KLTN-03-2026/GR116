import React, { useState, useEffect } from 'react';
import axios from 'axios';
import { 
  Users, MapPin, DollarSign, Star, 
  Search, Filter, MessageSquare, ChevronRight,
  TrendingUp, Award, Clock, SearchX
} from 'lucide-react';
import { useNavigate } from 'react-router-dom';
import api from '../services/api';
import FavoriteButton from '../components/common/FavoriteButton';

const FreelancerListPage = () => {
  const navigate = useNavigate();
  const [freelancers, setFreelancers] = useState([]);
  const [loading, setLoading] = useState(true);
  const [sortBy, setSortBy] = useState('rating_desc');
  const [filters, setFilters] = useState({
    query: '',
    location: '',
    skills: '',
    minRate: '',
    maxRate: '',
    availability: ''
  });

  const fetchFreelancers = async (customFilters = filters) => {
    try {
      setLoading(true);
      const res = await api.get('/profiles/search', {
        params: { ...customFilters, sortBy }
      });
      setFreelancers(res.data);
    } catch (err) {
      console.error('Fetch Freelancers Error:', err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchFreelancers();
  }, [sortBy]);

  const handleFilterChange = (e) => {
    const value = e.target.type === 'checkbox' ? e.target.checked : e.target.value;
    setFilters({ ...filters, [e.target.name]: value });
  };

  const handleSearch = (e) => {
    e.preventDefault();
    fetchFreelancers();
  };

  return (
    <div className="pb-20">
      {/* Header Section */}
      <div className="flex flex-col md:flex-row justify-between items-end gap-6 mb-10 pb-6 border-b border-slate-100 dark:border-slate-800">
        <div>
          <h1 className="text-3xl font-bold text-slate-900 dark:text-white tracking-tight flex items-center gap-3">
            <Users className="text-blue-600" /> Tìm kiếm Tài năng
          </h1>
          <p className="mt-1 text-slate-500 text-sm">
            Khám phá {freelancers.length} chuyên gia hàng đầu đang sẵn sàng cho dự án của bạn
          </p>
        </div>

        <div className="flex items-center gap-3">
          <span className="text-xs font-bold text-slate-400 uppercase tracking-widest">Sắp xếp:</span>
          <select 
            value={sortBy}
            onChange={(e) => setSortBy(e.target.value)}
            className="bg-transparent border-none text-sm font-bold focus:outline-none dark:text-white cursor-pointer"
          >
            <option value="rating_desc">Xếp hạng cao nhất</option>
            <option value="price_asc">Giá từ thấp đến cao</option>
            <option value="newest">Thành viên mới nhất</option>
          </select>
        </div>
      </div>

      <div className="flex flex-col lg:flex-row gap-10">
        {/* Sidebar Filters */}
        <div className="w-full lg:w-72 flex-shrink-0">
          <div className="bg-white dark:bg-slate-900 p-6 border border-slate-200 dark:border-slate-800 rounded-2xl sticky top-24">
            <h2 className="text-sm font-bold text-slate-800 dark:text-white mb-6 flex items-center gap-2">
              <Filter size={16} /> Bộ lọc nâng cao
            </h2>

            <form onSubmit={handleSearch} className="space-y-6">
              <div className="space-y-2">
                <label className="text-[10px] font-bold text-slate-400 uppercase tracking-wider">Từ khóa</label>
                <div className="relative">
                  <Search className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" size={14} />
                  <input 
                    type="text" 
                    name="query"
                    placeholder="Tên, kỹ năng..."
                    className="w-full pl-9 pr-4 py-2 bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-800 rounded-xl text-xs outline-none focus:border-blue-500 transition-all dark:text-white"
                    value={filters.query}
                    onChange={handleFilterChange}
                  />
                </div>
              </div>

              <div className="space-y-2">
                <label className="text-[10px] font-bold text-slate-400 uppercase tracking-wider">Mức giá ($/giờ)</label>
                <div className="flex gap-2">
                  <input 
                    type="number" 
                    name="minRate"
                    placeholder="Min"
                    className="w-1/2 px-3 py-2 bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-800 rounded-xl text-xs outline-none dark:text-white"
                    value={filters.minRate}
                    onChange={handleFilterChange}
                  />
                  <input 
                    type="number" 
                    name="maxRate"
                    placeholder="Max"
                    className="w-1/2 px-3 py-2 bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-800 rounded-xl text-xs outline-none dark:text-white"
                    value={filters.maxRate}
                    onChange={handleFilterChange}
                  />
                </div>
              </div>

              <div className="space-y-2">
                <label className="text-[10px] font-bold text-slate-400 uppercase tracking-wider">Địa điểm</label>
                <div className="relative">
                  <MapPin className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" size={14} />
                  <input 
                    type="text" 
                    name="location"
                    placeholder="Thành phố..."
                    className="w-full pl-9 pr-4 py-2 bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-800 rounded-xl text-xs outline-none focus:border-blue-500 transition-all dark:text-white"
                    value={filters.location}
                    onChange={handleFilterChange}
                  />
                </div>
              </div>

              <div className="space-y-2">
                <label className="text-[10px] font-bold text-slate-400 uppercase tracking-wider">Sẵn sàng</label>
                <select 
                  name="availability"
                  className="w-full px-4 py-2 bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-800 rounded-xl text-xs outline-none dark:text-white appearance-none"
                  value={filters.availability}
                  onChange={handleFilterChange}
                >
                  <option value="">Tất cả</option>
                  <option value="available">Sẵn sàng ngay</option>
                  <option value="busy">Đang bận</option>
                </select>
              </div>

              <button 
                type="submit"
                className="w-full py-3 bg-blue-600 text-white rounded-xl font-bold text-xs hover:bg-blue-700 transition-all shadow-lg shadow-blue-500/20"
              >
                Áp dụng
              </button>

              <button 
                type="button"
                onClick={() => {
                  const empty = { query: '', location: '', skills: '', minRate: '', maxRate: '', availability: '' };
                  setFilters(empty);
                  fetchFreelancers(empty);
                }}
                className="w-full py-2 text-slate-400 text-[10px] font-bold uppercase tracking-widest hover:text-slate-600 transition-colors"
              >
                Xóa bộ lọc
              </button>
            </form>
          </div>
        </div>

        {/* Talent Grid */}
        <div className="flex-grow">
          {loading ? (
             <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                {[1, 2, 3, 4].map(i => (
                  <div key={i} className="h-64 bg-slate-100 dark:bg-slate-800 animate-pulse rounded-3xl"></div>
                ))}
             </div>
          ) : freelancers.length > 0 ? (
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              {freelancers.map((fl) => (
                <div 
                  key={fl.id}
                  className="group bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 p-6 rounded-3xl hover:shadow-2xl hover:shadow-blue-500/5 hover:-translate-y-1 transition-all duration-300"
                >
                  <div className="flex items-start justify-between mb-4">
                    <div className="flex items-center gap-4">
                      <img 
                        src={fl.user?.avatar ? (fl.user.avatar.startsWith('http') ? fl.user.avatar : `http://localhost:5000${fl.user.avatar}`) : `https://ui-avatars.com/api/?name=${fl.user?.fullName}`}
                        className="w-14 h-14 rounded-2xl object-cover ring-2 ring-slate-50 dark:ring-slate-800 group-hover:ring-blue-500/20 transition-all"
                        alt={fl.user?.fullName}
                      />
                      <div>
                        <h3 className="font-bold text-slate-900 dark:text-white group-hover:text-blue-600 transition-colors">{fl.user?.fullName}</h3>
                        <p className="text-xs text-slate-500 flex items-center gap-1">
                          <MapPin size={12} /> {fl.location || 'Remote'}
                        </p>
                      </div>
                    </div>
                    <div className="flex flex-col items-end gap-2">
                       <FavoriteButton 
                         targetId={fl.userId} 
                         type="freelancer" 
                         initialIsFavorite={fl.isFavorited}
                         className="p-1.5"
                       />
                       <div className="text-right">
                          <div className="flex items-center gap-1 text-amber-500 font-bold text-sm">
                            <Star size={14} fill="currentColor" /> {fl.clientRating || '0.0'}
                          </div>
                          <p className="text-[10px] text-slate-400 font-medium">Đánh giá</p>
                       </div>
                    </div>
                  </div>

                  <div className="mb-4">
                    <div className="flex flex-wrap gap-1.5 line-clamp-1">
                      {fl.skills?.map((s, i) => (
                        <span key={i} className="px-2 py-1 bg-slate-50 dark:bg-slate-800 text-slate-600 dark:text-slate-400 rounded-lg text-[10px] font-bold">
                          {s}
                        </span>
                      ))}
                    </div>
                  </div>

                  <p className="text-xs text-slate-600 dark:text-slate-400 line-clamp-2 mb-6 h-8 leading-relaxed">
                    {fl.bio || 'Chuyên gia Freelancer đang sẵn sàng cho các thử thách mới...'}
                  </p>

                  <div className="flex items-center justify-between pt-4 border-t border-slate-50 dark:border-slate-800">
                    <div>
                      <span className="text-lg font-black text-slate-900 dark:text-white">${fl.rateHourly || '0'}</span>
                      <span className="text-[10px] font-bold text-slate-400 ml-1">/ Giờ</span>
                    </div>
                    <div className="flex gap-2">
                      <button 
                         onClick={() => navigate(`/messages?userId=${fl.userId}`)}
                         className="p-2.5 bg-slate-50 dark:bg-slate-800 text-slate-600 dark:text-slate-300 rounded-xl hover:bg-blue-50 dark:hover:bg-blue-900/20 hover:text-blue-600 transition-all"
                      >
                        <MessageSquare size={16} />
                      </button>
                      <button 
                         onClick={() => navigate(`/profile/${fl.userId}`)}
                         className="px-4 py-2.5 bg-slate-900 dark:bg-white text-white dark:text-slate-900 rounded-xl font-bold text-xs hover:scale-105 active:scale-95 transition-all"
                      >
                        Hồ sơ
                      </button>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          ) : (
            <div className="card-clean border-dashed py-32 text-center bg-slate-50/50 dark:bg-slate-900/50">
              <SearchX size={48} className="mx-auto text-slate-300 mb-6" />
              <h3 className="text-xl font-bold text-slate-900 dark:text-white mb-2">Không tìm thấy ứng viên</h3>
              <p className="text-slate-500 text-sm max-w-xs mx-auto">Hãy thử thay đổi từ khóa hoặc bộ lọc để mở rộng kết quả tìm kiếm.</p>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

export default FreelancerListPage;
