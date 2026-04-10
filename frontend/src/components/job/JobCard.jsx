import React from 'react';
import { Link } from 'react-router-dom';
import { 
  DollarSign, MapPin, Briefcase, ChevronRight, 
  Star, ShieldCheck, Users, BrainCircuit, Heart, CheckCircle2 
} from 'lucide-react';
import moment from 'moment';
import { useTranslation } from 'react-i18next';
import FavoriteButton from '../common/FavoriteButton';

const getAvatarUrl = (url) => {
  if (!url) return null;
  if (url.startsWith('http')) return url;
  return `http://localhost:5000${url}`;
};

const JobCard = ({ job, onQuickView, isBookmarked, onToggleBookmark, userRole }) => {
  const { t } = useTranslation();
  const clientProfile = job.client?.profile;

  return (
    <div className="card-clean hover:border-[var(--accent)] transition-all flex flex-col gap-6 relative">
      <div className="flex-grow">
        <div className="flex justify-between items-start mb-2">
          <div className="flex items-center gap-2">
            <Link to={`/jobs/${job.id}`} className="text-xl font-bold text-[var(--foreground)] hover:text-[var(--accent)] transition-colors line-clamp-1">
              {job.title}
            </Link>
            {job.hasApplied && (
              <span className="flex items-center gap-1 text-[var(--accent)] font-bold text-[10px] uppercase">
                <CheckCircle2 size={12} /> {t('jobs_page.applied', 'Đã ứng tuyển')}
              </span>
            )}
          </div>
          
          <div className="flex items-center gap-3">
             {userRole === 'freelancer' && job.matchScore > 0 && (
                <div className="flex items-center gap-1.5 text-[var(--accent)] bg-[var(--slate-50)] px-3 py-1 rounded-full text-[10px] font-bold">
                  <BrainCircuit size={14} />
                  <span>{job.matchScore}% Match</span>
                </div>
              )}
              {userRole === 'freelancer' && (
                <FavoriteButton 
                  targetId={job.id}
                  type="job"
                  initialIsFavorite={job.isFavorited}
                  className="p-1.5"
                />
              )}
          </div>
        </div>

        <p className="text-slate-600 dark:text-slate-400 text-sm mb-6 leading-relaxed line-clamp-2">
          {job.description}
        </p>
        
        <div className="flex flex-wrap items-center gap-x-8 gap-y-3 text-sm text-slate-500">
          <div className="flex items-center gap-1.5">
            <DollarSign size={14} className="text-blue-500" />
            <span className="font-bold text-slate-900 dark:text-white">
              {job.budgetMin && job.budgetMax 
                ? `${(Number(job.budgetMin) || 0).toLocaleString()} - ${(Number(job.budgetMax) || 0).toLocaleString()}` 
                : (Number(job.budget || job.budgetMin || 0)).toLocaleString()} {job.currency || 'USD'}
            </span>
            <span className="text-[10px] uppercase tracking-tighter font-bold text-slate-400">Budget</span>
          </div>

          <div className="flex items-center gap-1.5">
            <MapPin size={14} />
            <span className="font-medium">{job.location || 'Remote'}</span>
          </div>

          <div className="flex items-center gap-1.5">
            <Users size={14} />
            <span className="font-medium">{job.applicantsCount || 0} applicants</span>
          </div>

          <div className="flex items-center gap-1.5 capitalize">
            <Briefcase size={14} />
            <span className="font-medium">{job.skillLevel || 'Intermediate'}</span>
          </div>

          <span className="text-[10px] font-bold uppercase tracking-widest text-slate-400 ml-auto italic">
             {moment(job.createdAt).fromNow()}
          </span>
        </div>

        {/* Client Info Bar */}
        <div className="mt-6 pt-4 border-t border-[var(--card-border)] flex items-center justify-between">
          <div className="flex items-center gap-4">
            <div className="flex items-center gap-2">
              <div className="w-6 h-6 rounded-full bg-slate-100 flex items-center justify-center overflow-hidden border border-[var(--card-border)]">
                {job.client?.avatar ? (
                    <img src={getAvatarUrl(job.client.avatar)} alt={job.client.fullName} className="w-full h-full object-cover" />
                ) : (
                    <span className="text-[10px] font-bold text-slate-400">{job.client?.fullName?.charAt(0)}</span>
                )}
              </div>
              <span className="text-xs font-bold text-slate-500">{job.client?.fullName}</span>
            </div>

            {clientProfile && (
              <div className="flex items-center gap-4 text-xs">
                <div className="flex items-center gap-1">
                  <Star size={12} className="text-yellow-500 fill-yellow-500" />
                  <span className="font-bold">{clientProfile.clientRating || '5.0'}</span>
                </div>
                <span className="text-slate-400 hidden sm:inline italic">Spent ${Number(clientProfile.totalSpent || 0).toLocaleString()}</span>
                {clientProfile.isVerified && (
                  <ShieldCheck size={14} className="text-[var(--accent)]" />
                )}
              </div>
            )}
          </div>

          <div className="flex items-center gap-3">
            <button 
              onClick={(e) => { e.preventDefault(); onQuickView(job); }}
              className="text-xs font-bold text-[var(--accent)] hover:underline"
            >
              Quick View
            </button>
            <Link 
              to={`/jobs/${job.id}`} 
              className="btn-primary py-1.5 px-6 text-xs flex items-center gap-1"
            >
              {t('jobs_page.view_detail', 'Chi tiết')}
              <ChevronRight size={14} />
            </Link>
          </div>
        </div>
      </div>
    </div>
  );
};

export default JobCard;




