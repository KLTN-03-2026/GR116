import React, { useState } from 'react';
import { Search, MapPin, DollarSign, Filter } from 'lucide-react';
import { useTranslation } from 'react-i18next';

const JobSearchSidebar = ({ onSearch }) => {
  const { t } = useTranslation();
  const [filters, setFilters] = useState({
    query: '',
    location: '',
    minBudget: '',
    maxBudget: '',
    experienceYears: '',
    skillLevel: '',
    duration: '',
    paymentType: '',
    availability: false,
    isSaved: false
  });

  const handleChange = (e) => {
    const value = e.target.type === 'checkbox' ? e.target.checked : e.target.value;
    setFilters({ ...filters, [e.target.name]: value });
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    onSearch(filters);
  };

  return (
    <div className="bg-white dark:bg-slate-900 p-6 border border-slate-200 dark:border-slate-800 h-fit md:sticky md:top-24 rounded-2xl">
      <div className="flex items-center gap-2 mb-6 pb-4 border-b border-slate-100 dark:border-slate-800">
        <Filter size={18} className="text-slate-400" />
        <h2 className="text-lg font-bold text-slate-900 dark:text-white">
          {t('jobs_filter_title', 'Bộ lọc tìm kiếm')}
        </h2>
      </div>

      <form onSubmit={handleSubmit} className="space-y-5">
        <div className="space-y-1.5">
          <label className="text-xs font-bold text-slate-500 uppercase tracking-wider">
            {t('jobs_filter_ai', 'Từ khóa / AI')}
          </label>
          <div className="relative">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" size={16} />
            <input
              type="text"
              name="query"
              placeholder={t('jobs_filter_query_placeholder', 'Ví dụ: React Developer...')}
              className="w-full pl-10 pr-4 py-2.5 bg-white dark:bg-slate-950 border border-slate-300 dark:border-slate-700 rounded-xl focus:border-blue-500 outline-none transition-all dark:text-white text-sm"
              value={filters.query}
              onChange={handleChange}
            />
          </div>
        </div>

        <div className="space-y-1.5">
          <label className="text-xs font-bold text-slate-500 uppercase tracking-wider">
            {t('jobs_filter_location', 'Địa điểm')}
          </label>
          <div className="relative">
            <MapPin className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" size={16} />
            <input
              type="text"
              name="location"
              placeholder={t('jobs_filter_location_placeholder', 'VD: Đà Nẵng, Hà Nội...')}
              className="w-full pl-10 pr-4 py-2.5 bg-white dark:bg-slate-950 border border-slate-300 dark:border-slate-700 rounded-xl focus:border-blue-500 outline-none transition-all dark:text-white text-sm"
              value={filters.location}
              onChange={handleChange}
            />
          </div>
        </div>

        <div className="grid grid-cols-1 gap-4">
          <div className="space-y-1.5">
            <label className="text-xs font-bold text-slate-500 uppercase tracking-wider">Level</label>
            <select
              name="skillLevel"
              className="w-full px-4 py-2.5 bg-white dark:bg-slate-950 border border-slate-300 dark:border-slate-700 rounded-xl focus:border-blue-500 outline-none transition-all dark:text-white text-sm appearance-none"
              value={filters.skillLevel}
              onChange={handleChange}
            >
              <option value="">All Levels</option>
              <option value="entry">Entry Level</option>
              <option value="intermediate">Intermediate</option>
              <option value="expert">Expert</option>
            </select>
          </div>

          <div className="space-y-1.5">
            <label className="text-xs font-bold text-slate-500 uppercase tracking-wider">Duration</label>
            <select
              name="duration"
              className="w-full px-4 py-2.5 bg-white dark:bg-slate-900 border border-slate-300 dark:border-slate-700 rounded-xl focus:border-blue-500 outline-none transition-all dark:text-white text-sm appearance-none"
              value={filters.duration}
              onChange={handleChange}
            >
              <option value="">Any Duration</option>
              <option value="short">Short term</option>
              <option value="medium">Medium term</option>
              <option value="long">Long term</option>
            </select>
          </div>

          <div className="space-y-1.5">
            <label className="text-xs font-bold text-slate-500 uppercase tracking-wider">Experience (Years)</label>
            <input
              type="number"
              name="experienceYears"
              placeholder="e.g. 2"
              className="w-full px-4 py-2.5 bg-white dark:bg-slate-950 border border-slate-300 dark:border-slate-700 rounded-xl focus:border-blue-500 outline-none transition-all dark:text-white text-sm"
              value={filters.experienceYears}
              onChange={handleChange}
            />
          </div>

          <div className="space-y-1.5">
            <label className="text-xs font-bold text-slate-500 uppercase tracking-wider">Budget Range</label>
            <div className="flex items-center gap-2">
              <input
                type="number"
                name="minBudget"
                placeholder="Min"
                className="w-full px-3 py-2 bg-white dark:bg-slate-950 border border-slate-300 dark:border-slate-700 rounded-xl text-sm dark:text-white"
                value={filters.minBudget}
                onChange={handleChange}
              />
              <span className="text-slate-400">-</span>
              <input
                type="number"
                name="maxBudget"
                placeholder="Max"
                className="w-full px-3 py-2 bg-white dark:bg-slate-950 border border-slate-300 dark:border-slate-700 rounded-xl text-sm dark:text-white"
                value={filters.maxBudget}
                onChange={handleChange}
              />
            </div>
          </div>
        </div>

        <div className="space-y-3">
          <div className="flex items-center gap-2 py-1">
            <input
              type="checkbox"
              name="availability"
              id="availability"
              className="w-4 h-4 rounded text-blue-600 focus:ring-blue-500 border-slate-300 dark:border-slate-700"
              checked={filters.availability}
              onChange={handleChange}
            />
            <label htmlFor="availability" className="text-sm font-bold text-slate-700 dark:text-slate-300 cursor-pointer">
               Sẵn sàng ngay làm ngay
            </label>
          </div>
          <input
            type="checkbox"
            name="isSaved"
            id="isSaved"
            className="w-4 h-4 rounded text-blue-600 focus:ring-blue-500 border-slate-300 dark:border-slate-700"
            checked={filters.isSaved}
            onChange={handleChange}
          />
          <label htmlFor="isSaved" className="text-sm font-bold text-slate-700 dark:text-slate-300 cursor-pointer">
             Chỉ hiện việc đã lưu
          </label>
        </div>

        <div className="pt-2 gap-2 flex flex-col">
          <button
            type="submit"
            className="w-full bg-blue-600 text-white py-3 rounded-xl font-bold hover:bg-blue-700 transition-all text-sm shadow-md shadow-blue-500/10"
          >
            {t('jobs_filter_apply', 'Áp dụng bộ lọc')}
          </button>
          
          <button
            type="button"
            onClick={() => {
                const empty = { query: '', location: '', minBudget: '', maxBudget: '', experienceYears: '', skillLevel: '', duration: '', paymentType: '', availability: false, isSaved: false };
                setFilters(empty);
                onSearch(empty);
            }}
            className="w-full py-2 text-slate-500 dark:text-slate-400 text-xs font-medium hover:underline transition-colors"
          >
            {t('jobs_filter_clear', 'Thiết lập lại')}
          </button>
        </div>
      </form>
    </div>
  );
};

export default JobSearchSidebar;
