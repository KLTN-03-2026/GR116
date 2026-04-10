import React, { useState, useEffect } from 'react';
import { useParams, Link, useNavigate } from 'react-router-dom';
import { 
  MapPin, Calendar, DollarSign, Briefcase, 
  ShieldCheck, Star, Users, ArrowLeft, MessageSquare,
  CheckCircle2
} from 'lucide-react';
import api from '../services/api';
import useAuthStore from '../stores/useAuthStore';
import MatchingResults from '../components/matching/MatchingResults';
import FavoriteButton from '../components/common/FavoriteButton';
import ProposalModal from '../components/job/ProposalModal';
import ApplicantList from '../components/job/ApplicantList';

const getAvatarUrl = (url) => {
  if (!url) return null;
  if (url.startsWith('http')) return url;
  return `http://localhost:5000${url}`;
};

const JobDetailPage = () => {
  const { id } = useParams();
  const navigate = useNavigate();
  const [job, setJob] = useState(null);
  const [loading, setLoading] = useState(true);
  const [proposalModalOpen, setProposalModalOpen] = useState(false);
  const [hasApplied, setHasApplied] = useState(false);
  const user = useAuthStore(state => state.user);

  useEffect(() => {
    fetchJob();
    if (user?.role === 'freelancer') {
      checkApplication();
    }
  }, [id, user]);

  const fetchJob = async () => {
    try {
      const res = await api.get(`/jobs/${id}`);
      setJob(res.data);
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  const checkApplication = async () => {
    try {
      const res = await api.get('/proposals');
      const alreadyApplied = res.data.some(p => p.jobId === id);
      setHasApplied(alreadyApplied);
    } catch (err) {
      console.error('Check Application Error:', err);
    }
  };

  if (loading) return <div className="text-center py-32"><div className="w-8 h-8 border-2 border-[var(--accent)] border-t-transparent rounded-full animate-spin mx-auto"></div></div>;
  if (!job) return <div className="text-center py-32 text-red-500 font-bold">Project not found</div>;

  return (
    <div className="pb-20">
      <Link to="/jobs" className="inline-flex items-center gap-2 text-sm font-bold text-slate-500 hover:text-[var(--accent)] mb-8 transition-colors">
        <ArrowLeft size={16} /> Back to Marketplace
      </Link>

      <div className="flex flex-col lg:flex-row gap-12">
        {/* Main Content */}
        <div className="flex-grow space-y-12">
          <section>
            <div className="flex items-start justify-between gap-4 mb-6">
              <h1 className="text-3xl md:text-5xl font-black text-[var(--foreground)] leading-tight">
                {job.title}
              </h1>
              {user && (
                <FavoriteButton 
                  targetId={job.id} 
                  type="job" 
                  initialIsFavorite={job.isFavorited} 
                  className="mt-2"
                />
              )}
            </div>
            
            <div className="flex flex-wrap gap-6 text-sm text-slate-500 mb-10 pb-10 border-b border-[var(--card-border)]">
              <div className="flex items-center gap-1.5 font-bold"><MapPin size={16} className="text-blue-500" /> {job.location || 'Remote'}</div>
              <div className="flex items-center gap-1.5"><Calendar size={16} /> Posted {new Date(job.createdAt).toLocaleDateString()}</div>
              <div className="flex items-center gap-1.5 font-black text-[var(--foreground)]">
                <DollarSign size={16} className="text-emerald-500" /> 
                Budget: {job.budgetMin && job.budgetMax 
                  ? `${(Number(job.budgetMin) || 0).toLocaleString()} - ${(Number(job.budgetMax) || 0).toLocaleString()}` 
                  : (Number(job.budget || job.budgetMin || 0)).toLocaleString()} {job.currency || 'USD'}
              </div>
            </div>

            <div className="prose prose-slate max-w-none">
              <h3 className="text-xl font-black text-[var(--foreground)] mb-6 flex items-center gap-2">
                <Briefcase size={20} className="text-blue-600" /> Project Description
              </h3>
              <div className="text-slate-600 dark:text-slate-400 whitespace-pre-wrap leading-relaxed bg-[var(--slate-50)] p-8 rounded-3xl border border-[var(--card-border)]">
                {job.description}
              </div>
            </div>
          </section>

          <section className="pt-10 border-t border-[var(--card-border)]">
             <h3 className="text-xl font-black text-[var(--foreground)] mb-6">Required Skills</h3>
             <div className="flex flex-wrap gap-2">
                {job.requiredSkills?.map((skill, idx) => (
                  <span key={idx} className="bg-white dark:bg-slate-900 text-slate-600 dark:text-slate-300 px-4 py-2 rounded-xl text-xs font-bold border border-[var(--card-border)] shadow-sm">
                    {skill}
                  </span>
                ))}
             </div>
          </section>

          {/* Applicant List for Client */}
          {user?.id === job.clientId && (
            <section className="pt-12 mt-12 border-t border-[var(--card-border)]">
              <ApplicantList jobId={job.id} />
            </section>
          )}
        </div>

        {/* Sidebar */}
        <div className="w-full lg:w-80 flex-shrink-0 space-y-10">
          <div className="bg-white dark:bg-slate-900 border border-[var(--card-border)] rounded-3xl p-8 shadow-xl shadow-blue-600/5">
            {user?.id === job.clientId ? (
               <button onClick={() => navigate('/contracts')} className="btn-primary w-full py-4 text-lg mb-4 flex items-center justify-center gap-2">
                 Manage Project
               </button>
            ) : (
              <button 
                onClick={() => setProposalModalOpen(true)}
                disabled={hasApplied || job.status !== 'open'}
                className={`w-full py-4 text-lg mb-4 font-black rounded-2xl flex items-center justify-center gap-2 transition-all shadow-lg active:scale-95 ${
                  hasApplied 
                    ? 'bg-emerald-500 text-white cursor-default' 
                    : job.status !== 'open'
                      ? 'bg-slate-200 text-slate-500 cursor-not-allowed'
                      : 'bg-blue-600 hover:bg-blue-700 text-white shadow-blue-600/20'
                }`}
              >
                {hasApplied ? (
                  <><CheckCircle2 size={20} /> Applied</>
                ) : job.status !== 'open' ? (
                  'Job Closed'
                ) : (
                  'Apply Now'
                )}
              </button>
            )}
            
            {user?.role === 'freelancer' && job.clientId && (
              <button 
                onClick={() => navigate(`/messages?userId=${job.clientId}`)}
                className="w-full flex items-center justify-center gap-2 py-3 border-2 border-slate-100 dark:border-slate-800 rounded-2xl font-bold text-slate-600 dark:text-slate-300 hover:bg-slate-50 dark:hover:bg-slate-800 transition mb-4"
              >
                <MessageSquare size={18}/> Nhắn tin cho Client
              </button>
            )}

            <p className="text-[10px] text-center text-slate-400 font-bold uppercase tracking-widest">
               {user?.id === job.clientId ? 'DASHBOARD ACCESS' : hasApplied ? 'APPLICATION SENT' : 'PROPOSALS ARE OPEN'}
            </p>
          </div>

          <div className="bg-white dark:bg-slate-900 border border-[var(--card-border)] rounded-3xl p-8">
             <h3 className="text-xs font-black text-slate-400 uppercase tracking-widest mb-6">About the Client</h3>
             <div className="space-y-6">
                <div className="flex items-center gap-4">
                   <div className="w-12 h-12 rounded-2xl bg-slate-100 dark:bg-slate-800 flex items-center justify-center overflow-hidden border border-[var(--card-border)] shadow-sm">
                      {job.client?.avatar ? (
                          <img src={getAvatarUrl(job.client.avatar)} alt={job.client.fullName} className="w-full h-full object-cover" />
                      ) : (
                          <span className="text-lg font-black text-slate-400">{job.client?.fullName?.charAt(0)}</span>
                      )}
                   </div>
                   <div>
                      <div className="font-black text-slate-900 dark:text-white uppercase tracking-tight">{job.client?.fullName}</div>
                      <div className="text-[10px] text-slate-400 font-bold uppercase tracking-widest">Client Status</div>
                   </div>
                </div>

                <div className="space-y-4 pt-4 border-t border-slate-50 dark:border-slate-800">
                   <div className="flex items-center justify-between text-sm">
                      <span className="text-slate-500 font-bold">Member since</span>
                      <span className="font-black text-slate-900 dark:text-white">{new Date(job.client?.createdAt).getFullYear()}</span>
                   </div>
                   <div className="flex items-center justify-between text-sm">
                      <span className="text-slate-500 font-bold">Client Rating</span>
                      <span className="flex items-center gap-1 font-black text-yellow-600">
                         <Star size={14} className="fill-yellow-600" /> {job.client?.profile?.clientRating || 'New'}
                      </span>
                   </div>
                   <div className="flex items-center justify-between text-sm">
                      <span className="text-slate-500 font-bold">Verification</span>
                      <span className="flex items-center gap-1 font-black text-blue-600">
                         <ShieldCheck size={14} /> {job.client?.profile?.isVerified ? 'Verified' : 'Unverified'}
                      </span>
                   </div>
                </div>
             </div>
          </div>
        </div>
      </div>

      {user?.id === job.clientId && (
        <div className="mt-24 pt-24 border-t border-[var(--card-border)]">
          <MatchingResults jobId={job.id} jobText={`${job.title}. ${job.description}. Skills: ${job.requiredSkills.join(', ')}`} />
        </div>
      )}

      {/* Proposal Modal */}
      <ProposalModal 
        isOpen={proposalModalOpen}
        onClose={() => setProposalModalOpen(false)}
        jobId={job.id}
        jobTitle={job.title}
        onSuccess={checkApplication}
      />
    </div>
  );
};

export default JobDetailPage;
