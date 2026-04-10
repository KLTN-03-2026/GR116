import React, { useState } from 'react';
import api from '../../services/api';
import { toastSuccess, toastError } from '../../utils/toast';
import { Loader2, FileText, Send, Edit3, Sparkles } from 'lucide-react';
import ReactMarkdown from 'react-markdown';

const ContractGenerator = ({ jobId, freelancerId, freelancerName, onContractCreated }) => {
  const [loading, setLoading] = useState(false);
  const [draft, setDraft] = useState('');
  const [budget, setBudget] = useState('');
  const [isEditing, setIsEditing] = useState(false);

  const generateDraft = async () => {
    setLoading(true);
    try {
      const res = await api.post('/contracts/draft', { jobId, freelancerId });
      setDraft(res.data.terms);
      toastSuccess('Đã soạn thảo hợp đồng bằng AI!');
    } catch (err) {
      toastError('Lỗi khi soạn thảo hợp đồng bằng AI.');
    } finally {
      setLoading(false);
    }
  };

  const handleCreateContract = async () => {
    if (!budget || !draft) {
      return toastError('Vui lòng nhập ngân sách và nội dung hợp đồng.');
    }
    
    setLoading(true);
    try {
      await api.post('/contracts', {
        jobId,
        freelancerId,
        terms: draft,
        budget: parseFloat(budget)
      });
      toastSuccess('Đã tạo và gửi hợp đồng thành công!');
      if (onContractCreated) onContractCreated();
    } catch (err) {
      toastError('Lỗi khi lưu hợp đồng.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="bg-white dark:bg-slate-900 rounded-3xl border border-slate-200 dark:border-slate-800 p-8 shadow-sm">
      <div className="flex items-center justify-between mb-8">
        <div>
          <h3 className="text-2xl font-black text-slate-900 dark:text-white flex items-center gap-2">
            <FileText className="text-blue-500" /> Soạn thảo Hợp đồng AI
          </h3>
          <p className="text-slate-500 text-sm">Tự động tạo dự thảo hợp đồng chuyên nghiệp cho <b>{freelancerName}</b></p>
        </div>
        {!draft && (
          <button
            onClick={generateDraft}
            disabled={loading}
            className="px-6 py-3 bg-slate-900 dark:bg-white text-white dark:text-slate-900 rounded-2xl font-bold flex items-center gap-2 hover:scale-105 transition-all shadow-lg active:scale-95"
          >
            {loading ? <Loader2 className="animate-spin" size={20} /> : <Sparkles className="text-yellow-400" size={20} />}
            Soạn ngay
          </button>
        )}
      </div>

      {draft && (
        <div className="space-y-6 animate-in fade-in slide-in-from-bottom-4 duration-500">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div className="space-y-2">
              <label className="text-xs font-black uppercase tracking-wider text-slate-400">Ngân sách thỏa thuận (VND)</label>
              <input
                type="number"
                value={budget}
                onChange={(e) => setBudget(e.target.value)}
                placeholder="VD: 5000000"
                className="w-full px-5 py-4 bg-slate-50 dark:bg-slate-800 border-none rounded-2xl focus:ring-2 focus:ring-blue-500 font-bold"
              />
            </div>
            <div className="flex items-end gap-2">
               <button 
                  onClick={() => setIsEditing(!isEditing)}
                  className={`flex-1 px-5 py-4 rounded-2xl font-bold flex items-center justify-center gap-2 transition-all ${isEditing ? 'bg-blue-600 text-white' : 'bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-300'}`}
               >
                 <Edit3 size={18} /> {isEditing ? 'Đang chỉnh sửa' : 'Chỉnh sửa nội dung'}
               </button>
            </div>
          </div>

          <div className="relative group">
            <div className={`w-full min-h-[400px] p-8 border-2 ${isEditing ? 'border-blue-500 bg-white shadow-xl' : 'border-slate-100 dark:border-slate-800 bg-slate-50/50 dark:bg-slate-900/50'} rounded-[32px] transition-all`}>
              {isEditing ? (
                <textarea
                  value={draft}
                  onChange={(e) => setDraft(e.target.value)}
                  className="w-full h-[500px] bg-transparent border-none focus:ring-0 font-mono text-sm leading-relaxed"
                />
              ) : (
                <div className="prose dark:prose-invert max-w-none prose-sm prose-slate">
                  <ReactMarkdown>{draft}</ReactMarkdown>
                </div>
              )}
            </div>
            {!isEditing && (
              <div className="absolute top-4 right-4 opacity-0 group-hover:opacity-100 transition-opacity bg-white/90 dark:bg-slate-800/90 backdrop-blur px-3 py-1 rounded-full text-[10px] font-black text-slate-400 border border-slate-100 dark:border-slate-700">
                PREVIEW MODE
              </div>
            )}
          </div>

          <div className="flex justify-end gap-3 pt-4">
             <button
                onClick={handleCreateContract}
                disabled={loading}
                className="px-10 py-5 bg-gradient-to-r from-blue-600 to-indigo-600 text-white rounded-[24px] font-black flex items-center gap-2 shadow-xl shadow-blue-500/20 hover:scale-105 active:scale-95 transition-all w-full md:w-auto overflow-hidden relative group"
             >
                <div className="absolute inset-0 bg-white/20 translate-x-[-100%] group-hover:translate-x-[100%] transition-transform duration-1000 skew-x-[-20deg]"></div>
                {loading ? <Loader2 className="animate-spin" size={20} /> : <Send size={20} />}
                Gửi Hợp đồng & Ký kết
             </button>
          </div>
        </div>
      )}
    </div>
  );
};

export default ContractGenerator;
