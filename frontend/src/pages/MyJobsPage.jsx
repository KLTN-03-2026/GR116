import React, { useState, useEffect } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import api from '../services/api';
import { useTranslation } from 'react-i18next';
import { 
  Briefcase, Users, MessageSquare, Edit, 
  ExternalLink, PlusCircle, SearchX, Loader2,
  Clock, CheckCircle, AlertCircle, DollarSign
} from 'lucide-react';
import { toast } from 'react-hot-toast';
import moment from 'moment';

const MyJobsPage = () => {
  const { t } = useTranslation();
  const navigate = useNavigate();
  const [jobs, setJobs] = useState([]);
  const [loading, setLoading] = useState(true);

  const fetchMyJobs = async () => {
    try {
      setLoading(true);
      const res = await api.get('/jobs/my');
      setJobs(res.data);
    } catch (error) {
      console.error('Fetch My Jobs Error:', error);
      toast.error('Không thể tải danh sách công việc của bạn.');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchMyJobs();
  }, []);

  const getStatusBadge = (status) => {
    const configs = {
      open: { color: 'bg-green-500/10 text-green-500 border-green-500/20', icon: <CheckCircle size={12} />, label: 'Đang tuyển' },
      closed: { color: 'bg-slate-500/10 text-slate-500 border-slate-500/20', icon: <Clock size={12} />, label: 'Đã đóng' },
      in_progress: { color: 'bg-blue-500/10 text-blue-500 border-blue-500/20', icon: <Users size={12} />, label: 'Đang thực hiện' },
      completed: { color: 'bg-purple-500/10 text-purple-500 border-purple-500/20', icon: <AlertCircle size={12} />, label: 'Hoàn thành' }
    };
    const config = configs[status] || configs.open;
    return (
      <div className={`flex items-center gap-1.5 px-2.5 py-1 rounded-full border text-[10px] font-bold uppercase tracking-wider ${config.color}`}>
        {config.icon} {config.label}
      </div>
    );
  };

  return (
    <div className="pb-20">
      <div className="flex flex-col md:flex-row justify-between items-end gap-6 mb-12 pb-8 border-b border-slate-100 dark:border-slate-800">
        <div>
          <h1 className="text-4xl font-black text-slate-900 dark:text-white tracking-tight flex items-center gap-4">
            <Briefcase className="text-blue-600 w-10 h-10" /> Quản lý Công việc
          </h1>
          <p className="mt-2 text-slate-500 font-medium text-lg">
            Quản lý các dự án bạn đã đăng tải và theo dõi ứng viên
          </p>
        </div>

        <Link to="/post-job" className="btn-primary py-4 px-8 flex items-center gap-2 shadow-xl shadow-blue-600/20">
          <PlusCircle size={20} /> Đăng công việc mới
        </Link>
      </div>

      {loading ? (
        <div className="py-40 flex flex-col items-center justify-center text-slate-400">
          <Loader2 className="animate-spin mb-4" size={48} />
          <p className="font-bold uppercase tracking-widest text-xs">Đang tải dữ liệu...</p>
        </div>
      ) : jobs.length > 0 ? (
        <div className="space-y-6">
          {jobs.map((job) => (
            <div key={job.id} className="group bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-[32px] p-8 hover:shadow-2xl hover:shadow-blue-500/5 transition-all duration-300">
              <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-8">
                <div className="flex-grow space-y-4">
                  <div className="flex items-center gap-3">
                    {getStatusBadge(job.status)}
                    <span className="text-xs font-bold text-slate-400 uppercase tracking-widest">
                       Đăng {moment(job.createdAt).fromNow()}
                    </span>
                  </div>
                  
                  <h3 className="text-2xl font-black text-slate-900 dark:text-white group-hover:text-blue-600 transition-colors tracking-tight">
                    {job.title}
                  </h3>
                  
                  <div className="flex flex-wrap gap-6 text-sm font-bold text-slate-500">
                    <div 
                      className={`flex items-center gap-1.5 cursor-pointer hover:text-blue-600 transition-colors ${job.applicantsCount > 0 ? 'text-blue-500' : ''}`}
                      onClick={() => navigate(`/jobs/${job.id}`)}
                      title="Xem danh sách ứng viên"
                    >
                      <Users size={16} /> {job.applicantsCount || 0} ứng viên
                    </div>
                    <div className="flex items-center gap-1.5">
                       <DollarSign size={16} className="text-green-500" /> 
                       {job.budgetMin && job.budgetMax 
                         ? `${(Number(job.budgetMin) || 0).toLocaleString()} - ${(Number(job.budgetMax) || 0).toLocaleString()}` 
                         : (Number(job.budget || job.budgetMin || 0)).toLocaleString()} {job.currency || 'USD'}
                    </div>
                  </div>
                </div>

                <div className="flex flex-wrap items-center gap-3 shrink-0">
                   <button 
                     onClick={() => navigate(`/match/${job.id}`)}
                     className="px-6 py-3 bg-blue-600 text-white rounded-2xl font-black text-xs uppercase tracking-widest hover:bg-blue-700 transition-all shadow-lg shadow-blue-600/20 active:scale-95 flex items-center gap-2"
                   >
                     🚀 Matching AI
                   </button>
                   <button 
                     onClick={() => navigate(`/jobs/${job.id}`)}
                     className="px-6 py-3 bg-slate-100 dark:bg-slate-800 text-slate-700 dark:text-slate-300 rounded-2xl font-black text-xs uppercase tracking-widest hover:bg-slate-200 dark:hover:bg-slate-700 transition-all flex items-center gap-2"
                   >
                     <ExternalLink size={14} /> Chi tiết
                   </button>
                   <button 
                     onClick={() => navigate(`/edit-job/${job.id}`)}
                     className="p-3 bg-slate-50 dark:bg-slate-800 text-slate-500 rounded-xl hover:text-blue-600 hover:bg-blue-50 dark:hover:bg-blue-900/20 transition-all"
                   >
                     <Edit size={18} />
                   </button>
                </div>
              </div>
            </div>
          ))}
        </div>
      ) : (
        <div className="py-32 text-center bg-slate-50 dark:bg-slate-950 rounded-[40px] border-2 border-dashed border-slate-200 dark:border-slate-800">
          <div className="w-24 h-24 bg-white dark:bg-slate-900 rounded-3xl flex items-center justify-center mx-auto mb-6 shadow-xl text-slate-200">
            <SearchX size={48} />
          </div>
          <h3 className="text-2xl font-black text-slate-900 dark:text-white mb-2">Bạn chưa đăng công việc nào</h3>
          <p className="text-slate-500 max-w-sm mx-auto font-medium">
            Hãy bắt đầu đăng tin tuyển dụng đầu tiên để tìm kiếm những chuyên gia tài năng nhất nhé!
          </p>
          <Link 
            to="/post-job"
            className="mt-8 inline-flex items-center gap-2 px-10 py-4 bg-blue-600 text-white font-black rounded-2xl hover:bg-blue-700 transition-all shadow-lg shadow-blue-600/20 active:scale-95"
          >
            <PlusCircle size={20} /> Đăng việc ngay
          </Link>
        </div>
      )}
    </div>
  );
};

export default MyJobsPage;
