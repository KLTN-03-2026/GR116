import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import api from '../../services/api';
import useAuthStore from '../../stores/useAuthStore';
import { Sparkles, ArrowRight, BrainCircuit, Target, Star } from 'lucide-react';

const RecommendedJobs = () => {
  const [recommendations, setRecommendations] = useState([]);
  const [loading, setLoading] = useState(false);
  const { user } = useAuthStore();

  useEffect(() => {
    // Only fetch if user is logged in and is a freelancer
    if (!user || user.role !== 'freelancer') return;

    const fetchRecommendations = async () => {
      setLoading(true);
      try {
        const profileRes = await api.get('/profiles/');
        const profile = profileRes.data;
        if (!profile) return;
        
        const profileText = `${profile.bio || ''}. Experience: ${profile.experience || ''}. Skills: ${Array.isArray(profile.skills) ? profile.skills.join(', ') : (profile.skills || '')}`;

        const AI_URL = import.meta.env.VITE_AI_URL || 'http://localhost:8001/api/v1/query';
        const matchRes = await api.post(AI_URL, {
          text: profileText,
          collection_name: 'jobs',
          top_k: 3
        });
        
        setRecommendations(matchRes.data.matches || []);
      } catch (err) {
        // Silently fail — component simply won't render if unavailable
        console.warn('RecommendedJobs: Could not fetch recommendations.', err.message);
      } finally {
        setLoading(false);
      }
    };
    fetchRecommendations();
  }, []);

  if (loading) return (
    <div className="flex flex-col items-center justify-center py-20 animate-pulse">
      <BrainCircuit className="text-blue-600 mb-4 animate-bounce" size={48} />
      <p className="font-bold text-slate-500">Gemini AI đang phân tích và tìm việc lý tưởng cho bạn...</p>
    </div>
  );
  
  if (recommendations.length === 0) return null;

  return (
    <div className="font-inter space-y-8">
      <div className="flex items-center gap-3">
        <div className="p-2 bg-blue-100 dark:bg-blue-900/30 text-blue-600 rounded-xl">
          <Sparkles size={24} />
        </div>
        <div>
          <h2 className="text-2xl font-black text-slate-900 dark:text-white leading-tight">Gợi ý thông minh</h2>
          <p className="text-sm text-slate-500">Dựa trên bộ kỹ năng và kinh nghiệm của bạn</p>
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
        {recommendations.map((match, idx) => (
          <div key={idx} className="card-premium p-6 group hover:-translate-y-2 flex flex-col h-full bg-white dark:bg-slate-900 overflow-hidden relative">
            {/* Match Badge */}
            <div className="absolute top-0 right-0 p-4">
              <div className="flex items-center gap-1 bg-blue-600 text-white text-[10px] font-black px-3 py-1 rounded-full uppercase tracking-widest">
                <Target size={12} /> {match.score}% Match
              </div>
            </div>

            <div className="mb-6">
              <div className="w-12 h-12 bg-slate-50 dark:bg-slate-800 rounded-2xl flex items-center justify-center mb-4 group-hover:bg-blue-600 group-hover:text-white transition-colors">
                <BrainCircuit size={24} />
              </div>
              <h3 className="text-lg font-bold text-slate-900 dark:text-white group-hover:text-blue-600 transition-colors line-clamp-1">
                {match.metadata?.title || 'Công việc tiềm năng'}
              </h3>
              <p className="text-xs text-slate-400 mt-1 font-semibold uppercase tracking-widest">
                AI Analysis Matching
              </p>
            </div>

            <p className="text-slate-600 dark:text-slate-400 text-sm leading-relaxed line-clamp-4 mb-6 italic">
              "{match.explanation}"
            </p>

            <div className="mt-auto flex items-center justify-between gap-4 pt-6 border-t border-slate-100 dark:border-slate-800">
              <div className="flex items-center gap-1 text-yellow-500">
                <Star size={14} fill="currentColor" />
                <span className="text-xs font-bold text-slate-700 dark:text-slate-300">Tin cậy cao</span>
              </div>
              <Link 
                to={`/jobs/${match.id}`} 
                className="text-sm font-black text-blue-600 hover:text-blue-700 flex items-center gap-2 group-hover:translate-x-1 transition-transform"
              >
                Khám phá <ArrowRight size={16} />
              </Link>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
};

export default RecommendedJobs;
