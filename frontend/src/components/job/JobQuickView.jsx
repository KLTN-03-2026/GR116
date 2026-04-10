import React from 'react';
import { X, MapPin, DollarSign, Calendar, Users, ShieldCheck, Briefcase } from 'lucide-react';
import { useTranslation } from 'react-i18next';
import moment from 'moment';
import axios from 'axios';
import { Link, useNavigate } from 'react-router-dom';
import useAuthStore from '../../stores/useAuthStore';

const JobQuickView = ({ job, isOpen, onClose }) => {
  const { t } = useTranslation();
  const { user } = useAuthStore();
  const navigate = useNavigate();
  const [similarJobs, setSimilarJobs] = React.useState([]);

  React.useEffect(() => {
    if (job?.id && isOpen && user?.role === 'freelancer') {
      axios.get(`http://localhost:5000/api/v1/jobs/${job.id}/similar`)
        .then(res => setSimilarJobs(res.data))
        .catch(err => console.error(err));
    }
  }, [job?.id, isOpen, user?.role]);

  if (!job) return null;

  const isOwner = user?.id === job?.clientId;
  const isFreelancer = user?.role === 'freelancer';

  return (
    <>
      {/* Backdrop */}
      <div 
        className={`fixed inset-0 bg-slate-900/40 backdrop-blur-sm z-50 transition-opacity duration-300 ${isOpen ? 'opacity-100' : 'opacity-0 pointer-events-none'}`}
        onClick={onClose}
      />
      
      {/* Side Panel */}
      <div className={`fixed top-0 right-0 h-full w-full max-w-xl bg-white dark:bg-slate-900 shadow-2xl z-50 transform transition-transform duration-300 ease-out flex flex-col ${isOpen ? 'translate-x-0' : 'translate-x-full'}`}>
        {/* Header */}
        <div className="p-6 border-b border-slate-100 dark:border-slate-800 flex items-center justify-between bg-slate-50 dark:bg-slate-950/50">
          <div>
            <h2 className="text-xl font-bold text-slate-900 dark:text-white line-clamp-1">{job.title}</h2>
            <p className="text-xs text-slate-500 font-medium">Post {moment(job.createdAt).fromNow()}</p>
          </div>
          <button 
            onClick={onClose}
            className="p-2 hover:bg-slate-200 dark:hover:bg-slate-800 rounded-full transition-colors text-slate-500"
          >
            <X size={20} />
          </button>
        </div>

        {/* Content */}
        <div className="flex-grow overflow-y-auto p-8 space-y-8 custom-scrollbar">
          {/* Stats Grid */}
          <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
            <div className="p-4 bg-slate-50 dark:bg-slate-950 border border-slate-100 dark:border-slate-800 rounded-2xl text-center">
              <DollarSign className="mx-auto mb-2 text-emerald-500" size={20} />
              <div className="text-[10px] font-bold dark:text-white truncate">
                {job.budgetMin && job.budgetMax 
                  ? `${(Number(job.budgetMin) || 0).toLocaleString()} - ${(Number(job.budgetMax) || 0).toLocaleString()}` 
                  : (Number(job.budget || job.budgetMin || 0)).toLocaleString()}
              </div>
              <div className="text-[10px] text-slate-400 font-bold uppercase">Budget ({job.currency || 'USD'})</div>
            </div>
            <div className="p-4 bg-slate-50 dark:bg-slate-950 border border-slate-100 dark:border-slate-800 rounded-2xl text-center">
              <Users className="mx-auto mb-2 text-blue-500" size={20} />
              <div className="text-sm font-bold dark:text-white">{job.applicantsCount || 0}</div>
              <div className="text-[10px] text-slate-400 font-bold uppercase">Applicants</div>
            </div>
            <div className="p-4 bg-slate-50 dark:bg-slate-950 border border-slate-100 dark:border-slate-800 rounded-2xl text-center">
              <Briefcase className="mx-auto mb-2 text-orange-500" size={20} />
              <div className="text-sm font-bold dark:text-white capitalize">{job.skillLevel || 'Intermediate'}</div>
              <div className="text-[10px] text-slate-400 font-bold uppercase">Level</div>
            </div>
            <div className="p-4 bg-slate-50 dark:bg-slate-950 border border-slate-100 dark:border-slate-800 rounded-2xl text-center">
              <Calendar className="mx-auto mb-2 text-purple-500" size={20} />
              <div className="text-sm font-bold dark:text-white capitalize">{job.duration || 'Medium'}</div>
              <div className="text-[10px] text-slate-400 font-bold uppercase">Duration</div>
            </div>
          </div>

          <div className="space-y-4">
            <h3 className="font-bold text-slate-900 dark:text-white flex items-center gap-2">
                <span className="w-1.5 h-6 bg-blue-600 rounded-full"></span>
                Chi tiết công việc
            </h3>
            <div className="text-slate-600 dark:text-slate-400 text-sm leading-relaxed whitespace-pre-wrap">
              {job.description}
            </div>
          </div>

          <div className="space-y-4">
            <h3 className="font-bold text-slate-900 dark:text-white flex items-center gap-2">
                <span className="w-1.5 h-6 bg-green-600 rounded-full"></span>
                Kỹ năng yêu cầu
            </h3>
            <div className="flex flex-wrap gap-2">
              {job.requiredSkills?.map((skill, index) => (
                <span key={index} className="px-3 py-1 bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-300 rounded-lg text-xs font-bold border border-slate-200 dark:border-slate-700">
                  {skill}
                </span>
              ))}
            </div>
          </div>

          {isFreelancer && (
            <div className="space-y-4 pb-12">
              <h3 className="font-bold text-slate-900 dark:text-white flex items-center gap-2">
                  <span className="w-1.5 h-6 bg-purple-600 rounded-full"></span>
                  Dành cho bạn: Công việc tương tự
              </h3>
              <div className="space-y-3">
                {similarJobs.length > 0 ? similarJobs.map(sJob => (
                  <Link 
                    key={sJob.id}
                    to={`/jobs/${sJob.id}`}
                    onClick={onClose}
                    className="block p-4 bg-slate-50 dark:bg-slate-950/50 border border-slate-100 dark:border-slate-800 rounded-2xl hover:border-blue-500 transition-all group"
                  >
                    <div className="font-bold text-sm text-slate-900 dark:text-white mb-2 group-hover:text-blue-600 transition-colors line-clamp-1">{sJob.title}</div>
                    <div className="flex justify-between items-center">
                      <div className="flex items-center gap-1.5">
                        <DollarSign size={12} className="text-emerald-500" />
                        <span className="text-xs font-bold text-slate-700 dark:text-slate-200">{Number(sJob.budget).toLocaleString()} USD</span>
                      </div>
                      <span className="text-[10px] font-bold text-slate-400 capitalize">{sJob.skillLevel || 'Intermediate'}</span>
                    </div>
                  </Link>
                )) : (
                  <div className="py-8 text-center bg-slate-50 dark:bg-slate-950/50 rounded-2xl border border-dashed border-slate-200 dark:border-slate-800">
                      <p className="text-xs text-slate-400 font-medium">Đang tìm kiếm công việc tương tự...</p>
                  </div>
                )}
              </div>
            </div>
          )}
        </div>

        {/* Footer */}
        <div className="p-6 border-t border-slate-100 dark:border-slate-800 flex items-center gap-4 bg-slate-50 dark:bg-slate-950/50">
          <button 
            className="flex-grow bg-blue-600 hover:bg-blue-700 text-white font-bold py-3 rounded-xl transition-all shadow-lg shadow-blue-500/20"
            onClick={() => {
              navigate(`/jobs/${job.id}`);
              onClose();
            }}
          >
            {isOwner ? 'Quản lý ứng viên' : isFreelancer ? 'Nộp đơn ngay' : 'Xem chi tiết'}
          </button>
          <button 
            className="px-6 py-3 border border-slate-200 dark:border-slate-800 rounded-xl font-bold dark:text-white hover:bg-slate-100 dark:hover:bg-slate-800 transition-all"
            onClick={onClose}
          >
            Đóng
          </button>
        </div>
      </div>
    </>
  );
};

export default JobQuickView;
