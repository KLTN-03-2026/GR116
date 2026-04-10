import React, { useState, useEffect } from 'react';
import { User, Users, DollarSign, MapPin, Star, CheckCircle, ExternalLink, MessageSquare, Loader2, FileText } from 'lucide-react';
import api from '../../services/api';
import { toast } from 'react-hot-toast';
import { useNavigate } from 'react-router-dom';

const getAvatarUrl = (url) => {
  if (!url) return null;
  if (url.startsWith('http')) return url;
  return `http://localhost:5000${url}`;
};

const ApplicantList = ({ jobId }) => {
  const [proposals, setProposals] = useState([]);
  const [loading, setLoading] = useState(true);
  const [acceptingId, setAcceptingId] = useState(null);
  const navigate = useNavigate();

  useEffect(() => {
    fetchProposals();
  }, [jobId]);

  const fetchProposals = async () => {
    try {
      const res = await api.get(`/proposals/job/${jobId}`);
      setProposals(res.data);
    } catch (err) {
      console.error('Fetch Proposals Error:', err);
    } finally {
      setLoading(false);
    }
  };

  const handleAccept = async (id) => {
    setAcceptingId(id);
    try {
      const res = await api.put(`/proposals/${id}/accept`);
      toast.success(res.data.message);
      // Redirect to contracts page to view the new draft
      setTimeout(() => navigate('/contracts'), 1500);
    } catch (err) {
      console.error('Accept Proposal Error:', err);
      toast.error(err.response?.data?.message || 'Lỗi khi chấp nhận báo giá.');
    } finally {
      setAcceptingId(null);
    }
  };

  if (loading) {
    return (
      <div className="flex flex-col items-center justify-center py-20 text-slate-400">
        <Loader2 className="animate-spin mb-4" size={32} />
        <p className="text-sm font-bold uppercase tracking-widest">Đang tải danh sách ứng viên...</p>
      </div>
    );
  }

  if (proposals.length === 0) {
    return (
      <div className="bg-slate-50 dark:bg-slate-900 border-2 border-dashed border-slate-200 dark:border-slate-800 rounded-3xl p-12 text-center">
        <div className="w-16 h-16 bg-white dark:bg-slate-800 rounded-2xl flex items-center justify-center mx-auto mb-4 text-slate-300">
          <Users size={32} />
        </div>
        <h4 className="text-lg font-black text-slate-900 dark:text-white mb-2">Chưa có ứng viên nào</h4>
        <p className="text-sm text-slate-500 max-w-xs mx-auto italic">Khi có freelancer gửi báo giá, họ sẽ xuất hiện tại đây.</p>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <h3 className="text-2xl font-black text-slate-900 dark:text-white flex items-center gap-3">
          Danh sách ứng viên <span className="text-sm px-3 py-1 bg-blue-600 text-white rounded-full">{proposals.length}</span>
        </h3>
      </div>

      <div className="grid grid-cols-1 gap-4">
        {proposals.map((proposal) => (
          <div key={proposal.id} className="group bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-3xl p-6 transition-all hover:shadow-xl hover:shadow-blue-600/5 hover:border-blue-600/30">
            <div className="flex flex-col md:flex-row gap-6">
              {/* Avatar & Name */}
              <div className="flex items-start gap-4 flex-grow">
                <div className="relative">
                  <div className="w-14 h-14 rounded-2xl bg-gradient-to-br from-blue-500 to-indigo-600 flex items-center justify-center text-white text-xl font-black shadow-lg overflow-hidden flex-shrink-0">
                    {proposal.freelancer?.avatar ? (
                      <img src={getAvatarUrl(proposal.freelancer.avatar)} alt="avatar" className="w-full h-full object-cover" />
                    ) : proposal.freelancer?.fullName?.[0]?.toUpperCase()}
                  </div>
                </div>
                <div className="flex-grow">
                  <div className="flex items-center gap-2 mb-1">
                    <h4 className="font-black text-lg text-slate-900 dark:text-white group-hover:text-blue-600 transition-colors uppercase tracking-tight">
                      {proposal.freelancer?.fullName}
                    </h4>
                    {proposal.freelancer?.profile?.isVerified && (
                      <CheckCircle size={16} className="text-blue-500 fill-blue-500/10" />
                    )}
                  </div>
                  <div className="flex flex-wrap items-center gap-x-4 gap-y-1 text-xs text-slate-500 font-bold">
                    <span className="flex items-center gap-1"><MapPin size={12} /> {proposal.freelancer?.profile?.location || 'Remote'}</span>
                    <span className="flex items-center gap-1 text-yellow-600"><Star size={12} className="fill-yellow-600" /> {proposal.freelancer?.profile?.averageRating || 'New'}</span>
                    <span className="flex items-center gap-1 text-blue-600 uppercase tracking-widest text-[10px]"><DollarSign size={12} /> {proposal.freelancer?.profile?.rateHourly}/ giờ</span>
                  </div>
                </div>
              </div>

              {/* Bid Info */}
              <div className="flex flex-row md:flex-col items-center md:items-end justify-between md:justify-center gap-4 py-4 md:py-0 px-6 md:px-0 bg-slate-50 dark:bg-slate-800 md:bg-transparent rounded-2xl md:min-w-[150px]">
                <div>
                  <p className="text-[10px] text-slate-400 font-bold uppercase tracking-widest text-right mb-1">Báo giá đề xuất</p>
                  <p className="text-xl font-black text-blue-600 tracking-tight">
                    {Number(proposal.bidAmount).toLocaleString()} <span className="text-xs">VND</span>
                  </p>
                </div>
              </div>

              {/* Actions */}
              <div className="flex items-center gap-2">
                <button onClick={() => navigate(`/messages?userId=${proposal.freelancerId}`)} 
                        className="p-3 bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl text-slate-500 hover:text-blue-600 hover:border-blue-200 transition-all shadow-sm">
                  <MessageSquare size={18} />
                </button>
                <button 
                  onClick={() => handleAccept(proposal.id)}
                  disabled={acceptingId === proposal.id || proposal.status === 'accepted'}
                  className={`flex-grow md:flex-grow-0 px-6 py-3 font-black rounded-2xl transition-all shadow-lg active:scale-95 flex items-center justify-center gap-2 ${
                    proposal.status === 'accepted'
                      ? 'bg-emerald-500 text-white cursor-default'
                      : 'bg-blue-600 hover:bg-blue-700 text-white shadow-blue-600/20'
                  }`}
                >
                  {acceptingId === proposal.id ? (
                    <Loader2 size={18} className="animate-spin" />
                  ) : proposal.status === 'accepted' ? (
                    <>Đã chấp nhận</>
                  ) : (
                    <>Chấp nhận</>
                  )}
                </button>
              </div>
            </div>

            {/* Cover Letter */}
            <div className="mt-6 pt-6 border-t border-slate-100 dark:border-slate-800">
               <p className="text-xs font-black text-slate-400 uppercase tracking-widest mb-3 flex items-center gap-2">
                 <FileText size={14} /> Thư giới thiệu
               </p>
               <p className="text-sm text-slate-600 dark:text-slate-400 leading-relaxed bg-slate-50 dark:bg-slate-800/50 p-4 rounded-2xl italic">
                 "{proposal.coverLetter}"
               </p>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
};

export default ApplicantList;
