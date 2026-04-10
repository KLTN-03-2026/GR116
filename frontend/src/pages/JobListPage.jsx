import React, { useState, useEffect } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import api from '../services/api';
import moment from 'moment';
import { useTranslation } from 'react-i18next';
import { 
  Briefcase, MapPin, DollarSign, ChevronRight, 
  ArrowUpDown, PlusCircle, SearchX, LayoutGrid, List, TrendingUp
} from 'lucide-react';
import useAuthStore from '../stores/useAuthStore';
import JobSearchSidebar from '../components/job/JobSearchSidebar';
import JobCard from '../components/job/JobCard';
import JobQuickView from '../components/job/JobQuickView';
import { toast } from 'react-hot-toast';

const SkeletonCard = () => (
  <div className="bg-white dark:bg-slate-900 p-6 border border-slate-200 dark:border-slate-800 animate-pulse rounded-2xl">
    <div className="h-4 bg-slate-200 dark:bg-slate-700 w-3/4 mb-4 rounded-md"></div>
    <div className="h-3 bg-slate-100 dark:bg-slate-800 w-full mb-2 rounded-md"></div>
    <div className="h-3 bg-slate-100 dark:bg-slate-800 w-5/6 mb-6 rounded-md"></div>
    <div className="flex justify-between items-center">
        <div className="h-8 bg-slate-50 dark:bg-slate-800 w-24 rounded-lg"></div>
        <div className="h-4 bg-slate-50 dark:bg-slate-800 w-16 rounded-md"></div>
    </div>
  </div>
);

const JobListPageIntegrated = () => {
  const { t } = useTranslation();
  const { user } = useAuthStore();
  const [jobs, setJobs] = useState([]);
  const [loading, setLoading] = useState(true);
  const [sortBy, setSortBy] = useState('newest');
  const [selectedJob, setSelectedJob] = useState(null);
  const [isQuickViewOpen, setIsQuickViewOpen] = useState(false);
  const [bookmarkedIds, setBookmarkedIds] = useState(new Set());
  const [marketStats, setMarketStats] = useState({ totalJobs: 0, last24h: 0 });

  const fetchJobs = async (filters = {}) => {
    try {
      setLoading(true);
      // Map frontend filter names to AI Service names if necessary
      const params = {
        query: filters.query || '',
        location: filters.location || undefined,
        minBudget: filters.minBudget || undefined,
        maxBudget: filters.maxBudget || undefined,
        experienceYears: filters.experienceYears || undefined,
        availability: filters.availability || undefined,
        sortBy: sortBy 
      };

      const res = await api.get('/jobs/search', { params });
      
      // Defensive deduplication
      const uniqueJobs = res.data.reduce((acc, job) => {
        if (!acc.some(j => j.id === job.id)) acc.push(job);
        return acc;
      }, []);

      setJobs(uniqueJobs);
      
      if (user?.role === 'freelancer' && user?.id) {
        try {
          const favRes = await api.get('/favorites');
          setBookmarkedIds(new Set(favRes.data.filter(f => f.type === 'job').map(f => f.targetId)));
        } catch (_) {}
      }

      const statsRes = await api.get('/jobs/market-stats');
      setMarketStats(statsRes.data);
    } catch (error) {
      console.error('Fetch Jobs Error:', error);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchJobs();
  }, []);

  const handleToggleBookmark = async (jobId) => {
    try {
        const res = await api.post('/favorites/toggle', { 
            targetId: jobId, 
            type: 'job' 
        });
        
        const newBookmarks = new Set(bookmarkedIds);
        if (res.data.isFavorite) {
            newBookmarks.add(jobId);
            toast.success(t('jobs_page.bookmark_added', 'Đã lưu công việc'));
        } else {
            newBookmarks.delete(jobId);
            toast.success(t('jobs_page.bookmark_removed', 'Đã bỏ lưu công việc'));
        }
        setBookmarkedIds(newBookmarks);
    } catch (error) {
        toast.error(t('common.error', 'Có lỗi xảy ra'));
    }
  };

  const currentJobs = jobs; // Sort is now handled by backend

  const handleQuickView = (job) => {
    setSelectedJob(job);
    setIsQuickViewOpen(true);
  };

  return (
    <div className="pb-20">
      <div className="flex flex-col md:flex-row justify-between items-end gap-6 mb-10 pb-6 border-b border-[var(--card-border)]">
        <div>
          <h1 className="text-3xl font-bold text-[var(--foreground)] tracking-tight">
            Marketplace
          </h1>
          <p className="mt-1 text-slate-500 text-sm">
            {jobs.length} projects found match your criteria
          </p>
        </div>

        {user?.role === 'client' && (
          <Link to="/post-job" className="btn-primary">
            {t('jobs_page.post_new', 'Đăng việc mới')}
          </Link>
        )}
      </div>

      <div className="flex flex-col lg:flex-row gap-12">
        {/* Sidebar */}
        <div className="w-full lg:w-64 flex-shrink-0">
          <JobSearchSidebar onSearch={fetchJobs} />
          
          <div className="mt-10 pt-10 border-t border-[var(--card-border)] hidden lg:block">
             <h3 className="text-xs font-bold text-[var(--foreground)] uppercase tracking-widest mb-6">Market Insights</h3>
             <div className="space-y-6">
                <div className="flex justify-between items-center text-sm">
                   <span className="text-slate-500">Active Projects</span>
                   <span className="font-bold">{marketStats.totalJobs}</span>
                </div>
                <div className="flex justify-between items-center text-sm">
                   <span className="text-slate-500">New Recently</span>
                   <span className="font-bold text-[var(--accent)]">+{marketStats.last24h}</span>
                </div>
                <div>
                   <div className="text-[10px] font-bold text-slate-400 uppercase mb-4 tracking-widest">Hot Categories</div>
                   <div className="flex flex-wrap gap-2">
                      {['React', 'UI/UX', 'Node.js', 'AI'].map(s => (
                         <button 
                           key={s} 
                           onClick={() => fetchJobs({ query: s })}
                           className="text-[11px] font-bold text-slate-500 hover:text-[var(--accent)] transition-colors"
                         >
                           #{s}
                         </button>
                      ))}
                   </div>
                </div>
             </div>
          </div>
        </div>

        {/* List Content */}
        <div className="flex-grow">
          <div className="flex justify-between items-center mb-8">
            <div className="flex items-center gap-3">
              <span className="text-xs font-bold text-slate-400 uppercase tracking-widest">Sort By:</span>
              <select 
                value={sortBy}
                onChange={(e) => setSortBy(e.target.value)}
                className="bg-transparent border-none text-sm font-bold focus:outline-none dark:text-white"
              >
                <option value="newest">{t('jobs_page.sort_newest', 'Mới nhất')}</option>
                <option value="relevance">{t('jobs_page.sort_relevance', 'Phù hợp nhất (AI)')}</option>
                <option value="budget_desc">{t('jobs_page.sort_budget_desc', 'Ngân sách (Cao - Thấp)')}</option>
                <option value="budget_asc">{t('jobs_page.sort_budget_asc', 'Ngân sách (Thấp - Cao)')}</option>
                <option value="rating_desc">{t('jobs_page.sort_rating', 'Xếp hạng Client')}</option>
              </select>
            </div>
          </div>

          {loading ? (
            <div className="space-y-6">
              {[1, 2, 3].map(i => <SkeletonCard key={i} />)}
            </div>
          ) : currentJobs.length > 0 ? (
            <div className="space-y-6">
              {currentJobs.map((job) => (
                <JobCard 
                  key={job.id} 
                  job={job} 
                  userRole={user?.role}
                  isBookmarked={bookmarkedIds.has(job.id)}
                  onToggleBookmark={handleToggleBookmark}
                  onQuickView={handleQuickView}
                />
              ))}
            </div>
          ) : (
            <div className="card-clean border-dashed py-32 text-center">
              <SearchX size={48} className="mx-auto text-slate-200 mb-6" />
              <h3 className="text-xl font-bold text-[var(--foreground)] mb-2">
                No matching projects
              </h3>
              <p className="text-slate-500 text-sm mb-10 max-w-xs mx-auto">
                Try adjusting your search terms or filters to find more opportunities.
              </p>
              <button
                onClick={() => fetchJobs({})}
                className="btn-secondary"
              >
                Clear all filters
              </button>
            </div>
          )}
        </div>
      </div>

      <JobQuickView 
        job={selectedJob}
        isOpen={isQuickViewOpen}
        onClose={() => setIsQuickViewOpen(false)}
      />
    </div>
  );
};

export default JobListPageIntegrated;


