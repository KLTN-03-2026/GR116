import React, { useState, useEffect } from 'react';
import api from '../../services/api';

import { 
  Sparkles, BrainCircuit, CheckCircle2, UserCheck, AlertCircle, Loader2, Zap, FileText, X, MessageSquare,
  ThumbsUp, ThumbsDown
} from 'lucide-react';
import { useNavigate } from 'react-router-dom';
import { toast } from 'react-hot-toast';
import InviteButton from './InviteButton';
import ContractGenerator from '../contract/ContractGenerator';

const LOADING_STEPS = [
  "Đang khởi tạo Engine so khớp...",
  "Đang truy vấn kho dữ liệu Freelancer (ChromaDB)...",
  "Đang nhúng văn bản yêu cầu (Gemini Embedding)...",
  "Đang sử dụng LLM để phân tích chuyên sâu...",
  "Đang xếp hạng ứng viên theo độ phù hợp...",
  "Hoàn tất! Đang trình bày kết quả..."
];

const MatchingResults = ({ jobId, jobText }) => {
  const navigate = useNavigate();
  const [matches, setMatches] = useState([]);
  const [loading, setLoading] = useState(false);
  const [loadingStep, setLoadingStep] = useState(0);
  const [activeContractId, setActiveContractId] = useState(null); 
  
  const handleFeedback = async (suggestionId, isHelpful) => {
    try {
      await api.post('/feedbacks', {
        suggestionId: String(suggestionId),
        isHelpful
      });
      toast.success('Cảm ơn phản hồi của bạn!');
    } catch (err) {
      console.error(err);
    }
  };

  useEffect(() => {
    let interval;
    if (loading) {
      interval = setInterval(() => {
        setLoadingStep(prev => (prev < LOADING_STEPS.length - 1 ? prev + 1 : prev));
      }, 800);
    } else {
      setLoadingStep(0);
    }
    return () => clearInterval(interval);
  }, [loading]);

  const findMatches = async () => {
    setLoading(true);
    setMatches([]);
    try {
      const res = await api.post('http://localhost:8001/api/v1/query', {
        text: jobText,
        collection_name: 'freelancers',
        top_k: 10
      });
      setMatches(res.data.matches || []);
    } catch (err) {
      console.error('Matching Error:', err);
      toast.error('Không thể kết nối với dịch vụ AI. Vui lòng thử lại sau.');
    } finally {
      setLoading(false);
    }
  };

  const getSuitabilityStyle = (level) => {
    switch (level) {
      case 'Tuyệt vời': return 'bg-emerald-100 text-emerald-700 border-emerald-200';
      case 'Rất tốt': return 'bg-blue-100 text-blue-700 border-blue-200';
      case 'Phù hợp': return 'bg-amber-100 text-amber-700 border-amber-200';
      default: return 'bg-slate-100 text-slate-700 border-slate-200';
    }
  };

  return (
    <div className="mt-16 pt-10 border-t border-slate-100 dark:border-slate-800 font-inter">
      <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-6 mb-10">
        <div>
          <h2 className="text-3xl font-black text-slate-900 dark:text-white flex items-center gap-3">
            <Sparkles className="text-purple-500 animate-pulse" /> Đề xuất AI Matching
          </h2>
          <p className="text-slate-500 mt-1">Hệ thống RAG sử dụng Gemini để tìm ứng viên khớp nhất với yêu cầu của bạn</p>
        </div>
        
        <button
          onClick={findMatches}
          disabled={loading}
          className="group relative px-6 py-3 bg-gradient-to-r from-purple-600 to-blue-600 text-white rounded-2xl font-bold hover:shadow-lg hover:shadow-purple-500/30 transition-all flex items-center gap-2 disabled:opacity-70 disabled:cursor-not-allowed overflow-hidden active:scale-95"
        >
          <div className="absolute inset-0 bg-white/20 translate-x-[-100%] group-hover:translate-x-[100%] transition-transform duration-1000 skew-x-[-20deg]"></div>
          {loading ? <Loader2 className="animate-spin" size={20} /> : <BrainCircuit size={20} />}
          <span>{loading ? 'Đang phân tích dữ liệu...' : 'Tìm ứng viên phù hợp (AI)'}</span>
        </button>
      </div>

      {loading && (
        <div className="py-20 flex flex-col items-center justify-center space-y-6 bg-slate-50/50 dark:bg-slate-900/50 rounded-3xl border border-dashed border-slate-200 dark:border-slate-800 animate-in fade-in zoom-in duration-500">
          <div className="relative">
             <div className="w-16 h-16 border-4 border-purple-100 dark:border-purple-900/30 border-t-purple-600 rounded-full animate-spin"></div>
             <BrainCircuit className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 text-purple-600 animate-pulse" size={24} />
          </div>
          <div className="text-center space-y-2">
            <p className="text-lg font-black text-slate-800 dark:text-slate-200 tracking-tight transition-all duration-300">
              {LOADING_STEPS[loadingStep]}
            </p>
            <p className="text-xs text-slate-500 font-medium">Chúng tôi đang quét {matches.length || 'hàng nghìn'} hồ sơ để tìm kiếm nhân tài...</p>
          </div>
        </div>
      )}

      {matches.length > 0 && !loading && (
        <div className="grid grid-cols-1 gap-6 animate-in slide-in-from-bottom-5 duration-700">
          {matches.map((match, idx) => (
            <React.Fragment key={idx}>
            <div className="group p-6 bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-3xl hover:border-purple-500/50 transition-all flex flex-col md:flex-row justify-between items-start md:items-center gap-6">
              <div className="flex-1 space-y-4">
                <div className="flex flex-wrap items-center justify-between gap-3">
                  <div className="flex items-center gap-3">
                    <span className="w-8 h-8 rounded-lg bg-slate-900 dark:bg-white text-white dark:text-slate-900 flex items-center justify-center font-black text-sm">
                      #{idx + 1}
                    </span>
                    <div className="flex items-center gap-2">
                      <span className={`px-3 py-1 rounded-full text-[10px] font-black uppercase tracking-widest border ${getSuitabilityStyle(match.suitability_level)}`}>
                        {match.suitability_level || 'Phù hợp'}
                      </span>
                      <span className="flex items-center gap-1 text-purple-600 dark:text-purple-400 text-xs font-black">
                        <Zap size={14} fill="currentColor" /> {match.score}% MATCH
                      </span>
                    </div>
                  </div>

                  {/* Feedback Loop */}
                  <div className="flex items-center gap-2 opacity-0 group-hover:opacity-100 transition-opacity">
                    <span className="text-[10px] font-bold text-slate-400 uppercase tracking-widest">Độ chính xác?</span>
                    <button 
                      onClick={() => handleFeedback(match.id, true)}
                      className="p-1.5 hover:bg-green-50 dark:hover:bg-green-900/20 text-slate-400 hover:text-green-500 rounded-lg transition-all"
                      title="Chính xác"
                    >
                      <ThumbsUp size={14} />
                    </button>
                    <button 
                      onClick={() => handleFeedback(match.id, false)}
                      className="p-1.5 hover:bg-red-50 dark:hover:bg-red-900/20 text-slate-400 hover:text-red-500 rounded-lg transition-all"
                      title="Không chính xác"
                    >
                      <ThumbsDown size={14} />
                    </button>
                  </div>
                </div>
                
                <div className="relative pl-4 border-l-2 border-slate-100 dark:border-slate-800">
                  <p className="text-sm text-slate-700 dark:text-slate-300 leading-relaxed font-medium">
                    {match.explanation}
                  </p>
                </div>
              </div>
              
              <div className="flex flex-col gap-3 w-full md:w-auto">
                 <div className="flex gap-2">
                   <InviteButton jobId={jobId} freelancerId={match.id} className="flex-1 md:w-40 py-3 rounded-2xl font-bold bg-slate-900 dark:bg-white text-white dark:text-slate-900 hover:scale-105 active:scale-95 transition-all text-sm" />
                   <button 
                      onClick={() => navigate(`/messages?userId=${match.id}`)}
                      className="p-3 rounded-2xl bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-300 hover:bg-blue-100 dark:hover:bg-blue-500/20 hover:text-blue-600 transition-all shadow-sm"
                      title="Nhắn tin phỏng vấn"
                   >
                     <MessageSquare size={20} />
                   </button>
                 </div>
                 <button 
                    onClick={() => setActiveContractId(activeContractId === match.id ? null : match.id)}
                    className="w-full md:w-auto px-8 py-3 rounded-2xl font-bold bg-blue-50 text-blue-600 hover:bg-blue-100 transition-all text-sm flex items-center justify-center gap-2"
                 >
                   <FileText size={16} /> {activeContractId === match.id ? 'Đóng lại' : 'Soạn hợp đồng'}
                 </button>
              </div>
            </div>
            
            {activeContractId === match.id && (
              <div className="mt-4 border-2 border-blue-500 rounded-[40px] p-2 bg-blue-50/30 animate-in slide-in-from-top-4 duration-500 relative">
                 <button 
                   onClick={() => setActiveContractId(null)}
                   className="absolute top-6 right-6 p-2 bg-white rounded-full shadow-md text-slate-400 hover:text-red-500 transition-all z-10"
                 >
                   <X size={20} />
                 </button>
                 <ContractGenerator 
                    jobId={jobId} 
                    freelancerId={match.id} 
                    freelancerName={`Ứng viên #${idx + 1}`} 
                    onContractCreated={() => setActiveContractId(null)}
                 />
              </div>
            )}
            </React.Fragment>
          ))}
        </div>
      )}

      {matches.length === 0 && !loading && (
        <div className="text-center py-24 bg-slate-50/50 dark:bg-slate-900/50 rounded-[40px] border border-dashed border-slate-200 dark:border-slate-800 group hover:border-purple-300 transition-all">
          <div className="w-20 h-20 bg-white dark:bg-slate-800 rounded-3xl flex items-center justify-center mx-auto mb-6 shadow-xl shadow-slate-200/50 dark:shadow-none transition-transform group-hover:rotate-12">
            <BrainCircuit size={40} className="text-slate-300 dark:text-slate-600" />
          </div>
          <h3 className="text-xl font-bold text-slate-800 dark:text-white mb-2">Tìm kiếm Ứng viên Thông minh</h3>
          <p className="text-slate-400 text-sm max-w-sm mx-auto font-medium">
            Sử dụng công nghệ AI để phân tích và đề xuất những lập trình viên tốt nhất dựa trên kỹ năng và kinh nghiệm mô tả trong bài đăng.
          </p>
        </div>
      )}
    </div>
  );
};

export default MatchingResults;
