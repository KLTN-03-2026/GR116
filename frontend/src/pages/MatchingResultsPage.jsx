import React, { useState, useEffect } from 'react';
import { useParams, Link } from 'react-router-dom';
import api from '../services/api';
import useAuthStore from '../stores/useAuthStore';
import MatchingResults from '../components/matching/MatchingResults';
import { toastSuccess } from '../utils/toast';
import { BrainCircuit, Target, Sparkles, CheckCircle2, AlertCircle, ArrowLeft, Send, Users } from 'lucide-react';

const MatchingResultsPage = () => {
  const { jobId } = useParams();
  const user = useAuthStore(state => state.user);
  const [matchData, setMatchData] = useState(null);
  const [job, setJob] = useState(null);
  const [loading, setLoading] = useState(true);

  const handleSendPortfolio = () => {
    toastSuccess('Portfolio của bạn đã được gửi tới khách hàng thành công!');
  };

  useEffect(() => {
    const fetchData = async () => {
      try {
        const jobRes = await api.get(`/jobs/${jobId}`);
        setJob(jobRes.data);

        if (user?.role === 'freelancer') {
          const profileRes = await api.get('/profiles/me');
          const skills = profileRes.data.skills || [];
          const bio = profileRes.data.bio || '';
          const exp = profileRes.data.experience || '';
          const profileText = `BIO: ${bio}. SKILLS: ${skills instanceof Array ? skills.join(', ') : ''}. EXP: ${exp}`;
          
          const AI_URL = import.meta.env.VITE_AI_URL || 'http://localhost:8001/api/v1/query';
          const res = await api.post(AI_URL, {
            text: profileText,
            collection_name: 'jobs',
            top_k: 10
          });

          if (res.data.matches && res.data.matches.length > 0) {
            const exactMatch = res.data.matches.find(m => m.id === jobId) || res.data.matches[0];
            setMatchData({ ...exactMatch, job: jobRes.data });
          }
        }
      } catch (err) {
        console.error('Fetch Matching Error:', err);
      } finally {
        setLoading(false);
      }
    };
    if (jobId && user) fetchData();
  }, [jobId, user]);

  if (loading) return (
    <div className="flex flex-col items-center justify-center min-h-[60vh] animate-pulse">
      <Sparkles className="text-blue-600 mb-6 animate-spin" size={64} />
      <h2 className="text-2xl font-black text-slate-900 dark:text-white">Gemini đang giải mã độ tương thích...</h2>
    </div>
  );

  if (!job) return <div className="text-center py-20">Không tìm thấy công việc</div>;

  // Client View: List of matching freelancers
  if (user?.role === 'client') {
    return (
      <div className="max-w-6xl mx-auto space-y-10 animate-in fade-in slide-in-from-bottom duration-700">
        <Link to="/my-jobs" className="inline-flex items-center gap-2 text-slate-500 hover:text-blue-600 font-bold transition-colors">
          <ArrowLeft size={18} /> Quay lại quản lý công việc
        </Link>
        <div className="card-premium p-10 bg-gradient-to-br from-slate-900 via-blue-950 to-indigo-950 border-none relative overflow-hidden">
          <div className="relative z-10 flex flex-col md:flex-row items-center justify-between gap-10 text-white">
            <div className="space-y-4">
              <div className="inline-flex items-center gap-2 px-4 py-2 bg-white/10 rounded-full text-xs font-black uppercase tracking-widest backdrop-blur-md border border-white/20">
                <Users size={14} className="text-blue-400" /> AI Freelancer Search
              </div>
              <h1 className="text-4xl font-black">{job.title}</h1>
              <p className="text-blue-100/70 text-lg leading-relaxed max-w-2xl">
                 Hệ thống đang sử dụng công nghệ AI để quét hàng nghìn hồ sơ và tìm ra những freelancer 
                 có bộ kỹ năng và kinh nghiệm khớp nhất với yêu cầu dự án của bạn.
              </p>
            </div>
          </div>
          <div className="absolute top-0 right-0 w-96 h-96 bg-blue-600/10 rounded-full translate-x-1/2 -translate-y-1/2 blur-3xl"></div>
        </div>

        <MatchingResults 
          jobId={jobId} 
          jobText={`${job.title}. ${job.description}. Kỹ năng yêu cầu: ${job.requiredSkills?.join(', ')}`} 
        />
      </div>
    );
  }

  // Freelancer View: Own match score
  return (
    <div className="max-w-4xl mx-auto space-y-10 animate-in fade-in slide-in-from-bottom duration-700">
      <Link to="/jobs" className="inline-flex items-center gap-2 text-slate-500 hover:text-blue-600 font-bold transition-colors">
        <ArrowLeft size={18} /> Quay lại danh sách
      </Link>

      {/* Hero Match Score */}
      <div className="card-premium p-10 bg-gradient-to-br from-blue-600 via-indigo-600 to-purple-700 border-none relative overflow-hidden">
        <div className="relative z-10 flex flex-col md:flex-row items-center justify-between gap-10 text-white text-center md:text-left">
          <div className="space-y-4 max-w-lg">
            <div className="inline-flex items-center gap-2 px-4 py-2 bg-white/10 rounded-full text-xs font-black uppercase tracking-widest backdrop-blur-md border border-white/20">
              <BrainCircuit size={14} /> AI Recommendation Insights
            </div>
            <h1 className="text-4xl font-black">{job.title}</h1>
            <p className="text-blue-100 text-lg opacity-90 leading-relaxed italic">
              "{matchData?.explanation || 'Đang chuẩn bị phân tích...'}"
            </p>
          </div>
          
          <div className="flex flex-col items-center gap-2">
            <div className="relative w-40 h-40 flex items-center justify-center">
              <svg className="w-full h-full -rotate-90">
                <circle cx="80" cy="80" r="70" fill="transparent" stroke="rgba(255,255,255,0.1)" strokeWidth="12" />
                <circle 
                  cx="80" cy="80" r="70" fill="transparent" stroke="white" strokeWidth="12" 
                  strokeDasharray={440} strokeDashoffset={440 - (440 * (matchData?.score || 0)) / 100}
                  strokeLinecap="round" className="transition-all duration-1000"
                />
              </svg>
              <div className="absolute inset-0 flex flex-col items-center justify-center">
                <span className="text-4xl font-black">{matchData?.score || 0}%</span>
                <span className="text-[10px] font-bold uppercase tracking-widest opacity-70">Matching</span>
              </div>
            </div>
          </div>
        </div>
        
        {/* Decorative elements */}
        <div className="absolute top-0 right-0 w-96 h-96 bg-white/10 rounded-full translate-x-1/2 -translate-y-1/2 blur-3xl"></div>
        <div className="absolute bottom-0 left-0 w-64 h-64 bg-indigo-900/20 rounded-full -translate-x-1/2 translate-y-1/2 blur-3xl"></div>
      </div>

      {/* Detailed Analysis */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
        <div className="card-premium p-8 dark:bg-slate-900 border-l-4 border-l-green-500">
          <h3 className="text-lg font-black text-slate-900 dark:text-white mb-6 flex items-center gap-2">
            <CheckCircle2 size={20} className="text-green-500" /> Điểm mạnh của bạn
          </h3>
          <ul className="space-y-4">
            {job.requiredSkills?.map((skill, i) => (
              <li key={i} className="flex items-center gap-3 p-3 bg-slate-50 dark:bg-slate-800 rounded-xl">
                <div className="w-6 h-6 bg-green-100 dark:bg-green-900/30 text-green-600 rounded-lg flex items-center justify-center">
                  <span className="text-[10px] font-bold">✓</span>
                </div>
                <span className="text-sm font-bold text-slate-700 dark:text-slate-300">{skill}</span>
              </li>
            ))}
          </ul>
        </div>

        <div className="card-premium p-8 dark:bg-slate-900">
          <h3 className="text-lg font-black text-slate-900 dark:text-white mb-6 flex items-center gap-2">
            <Target size={20} className="text-blue-600" /> Điểm cần lưu ý
          </h3>
          <div className="p-4 bg-blue-50 dark:bg-blue-900/20 rounded-2xl border border-blue-100 dark:border-blue-800/50">
            <p className="text-sm text-slate-600 dark:text-slate-400 leading-relaxed">
              Dựa trên phân tích sâu, AI nhận thấy bạn {matchData?.score >= 80 ? 'hoàn toàn phù hợp' : 'có tiềm năng'} với vị trí này. 
              Hãy chuẩn bị một Portfolio ấn tượng tập trung vào các kỹ năng liên quan đến <b>{job.category || 'dự án'}</b> để tối ưu tỷ lệ thành công.
            </p>
          </div>
          <button 
            onClick={handleSendPortfolio}
            className="w-full mt-8 py-4 bg-slate-900 dark:bg-white dark:text-slate-900 text-white rounded-2xl font-black transition-all flex items-center justify-center gap-2"
          >
            Gửi Portfolio ngay <Send size={18} />
          </button>
        </div>
      </div>
    </div>
  );
};

export default MatchingResultsPage;
