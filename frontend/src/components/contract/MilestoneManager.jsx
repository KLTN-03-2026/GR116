import React, { useState, useEffect } from 'react';
import { 
  Plus, CheckCircle, Clock, Send, FileText, 
  ChevronDown, ChevronUp, DollarSign, Upload, Loader2,
  ExternalLink, CheckCircle2, AlertCircle
} from 'lucide-react';
import api from '../../services/api';
import { toastSuccess, toastError } from '../../utils/toast';

const MilestoneManager = ({ contract, userRole, onUpdate }) => {
  const [milestones, setMilestones] = useState([]);
  const [loading, setLoading] = useState(true);
  const [isAdding, setIsAdding] = useState(false);
  const [newMilestone, setNewMilestone] = useState({ title: '', amount: '', description: '' });
  const [expandedId, setExpandedId] = useState(null);
  const [submittingProof, setSubmittingProof] = useState(null);
  const [proofData, setProofData] = useState({ description: '', file: null });

  useEffect(() => {
    fetchMilestones();
  }, [contract.id]);

  const fetchMilestones = async () => {
    try {
      setLoading(true);
      const res = await api.get(`/milestones/contract/${contract.id}`);
      setMilestones(res.data);
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  const handleAddMilestone = async (e) => {
    e.preventDefault();
    try {
      await api.post('/milestones/bulk', {
        contractId: contract.id,
        milestones: [newMilestone]
      });
      toastSuccess('Đã thêm milestone mới!');
      setIsAdding(false);
      setNewMilestone({ title: '', amount: '', description: '' });
      fetchMilestones();
      if (onUpdate) onUpdate();
    } catch (err) {
      toastError(err.response?.data?.message || 'Không thể thêm milestone');
    }
  };

  const handleSubmitProof = async (e) => {
    e.preventDefault();
    const formData = new FormData();
    formData.append('proofDescription', proofData.description);
    if (proofData.file) {
      formData.append('proofFile', proofData.file);
    }

    try {
      await api.put(`/milestones/${submittingProof}/submit-proof`, formData, {
        headers: { 'Content-Type': 'multipart/form-data' }
      });
      toastSuccess('Đã gửi minh chứng hoàn thành!');
      setSubmittingProof(null);
      setProofData({ description: '', file: null });
      fetchMilestones();
    } catch (err) {
      toastError('Lỗi khi gửi minh chứng');
    }
  };

  const handleApprove = async (id) => {
    try {
      await api.put(`/milestones/${id}/approve`);
      toastSuccess('Đã phê duyệt milestone!');
      fetchMilestones();
      if (onUpdate) onUpdate();
    } catch (err) {
      toastError('Lỗi khi phê duyệt');
    }
  };

  if (loading) return <div className="py-4 text-center text-xs font-bold text-slate-400">Đang tải tiến độ...</div>;

  return (
    <div className="mt-6 space-y-4">
      <div className="flex items-center justify-between mb-4">
        <h4 className="text-sm font-black text-slate-900 dark:text-white uppercase tracking-tight">Tiến độ dự án ({milestones.length})</h4>
        {userRole === 'client' && contract.status === 'paid' && (
          <button 
            onClick={() => setIsAdding(!isAdding)}
            className="flex items-center gap-1 text-xs font-black text-blue-600 hover:text-blue-700 bg-blue-50 dark:bg-blue-900/20 px-3 py-1.5 rounded-lg transition-all"
          >
            <Plus size={14} /> Thêm giai đoạn
          </button>
        )}
      </div>

      {isAdding && (
        <form onSubmit={handleAddMilestone} className="bg-slate-50 dark:bg-slate-800/50 p-4 rounded-2xl border border-blue-100 dark:border-blue-900/20 mb-4 animate-in fade-in slide-in-from-top-2">
           <div className="space-y-3">
              <input 
                type="text" required placeholder="Tên giai đoạn (VD: Thiết kế UI/UX)"
                className="w-full bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl px-4 py-2 text-sm outline-none focus:border-blue-500 transition-all dark:text-white"
                value={newMilestone.title}
                onChange={e => setNewMilestone({...newMilestone, title: e.target.value})}
              />
              <div className="flex gap-3">
                 <div className="relative flex-grow">
                    <DollarSign className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" size={14} />
                    <input 
                      type="number" required placeholder="Số tiền"
                      className="w-full bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl pl-8 pr-4 py-2 text-sm outline-none focus:border-blue-500 transition-all dark:text-white"
                      value={newMilestone.amount}
                      onChange={e => setNewMilestone({...newMilestone, amount: e.target.value})}
                    />
                 </div>
              </div>
              <textarea 
                placeholder="Mô tả chi tiết công việc..."
                className="w-full bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl px-4 py-2 text-sm outline-none focus:border-blue-500 transition-all dark:text-white min-h-[80px]"
                value={newMilestone.description}
                onChange={e => setNewMilestone({...newMilestone, description: e.target.value})}
              />
              <div className="flex justify-end gap-2">
                 <button type="button" onClick={() => setIsAdding(false)} className="px-4 py-2 text-xs font-bold text-slate-500">Hủy</button>
                 <button type="submit" className="px-6 py-2 bg-blue-600 text-white text-xs font-black rounded-xl hover:bg-blue-700 transition-all">Lưu</button>
              </div>
           </div>
        </form>
      )}

      {milestones.length === 0 ? (
        <div className="py-8 text-center bg-slate-50 dark:bg-slate-800/30 rounded-2xl border-2 border-dashed border-slate-100 dark:border-slate-800">
          <Clock className="mx-auto text-slate-300 mb-2" size={24} />
          <p className="text-xs text-slate-400 font-bold">Chưa có giai đoạn nào được thiết lập.</p>
        </div>
      ) : (
        <div className="space-y-3">
          {milestones.map((m) => (
            <div key={m.id} className="bg-white dark:bg-slate-900 border border-slate-100 dark:border-slate-800 rounded-2xl overflow-hidden transition-all hover:border-blue-500/30 group">
               <div className="p-4 flex items-center justify-between cursor-pointer" onClick={() => setExpandedId(expandedId === m.id ? null : m.id)}>
                  <div className="flex items-center gap-3">
                     <div className={`p-2 rounded-xl ${
                       m.status === 'completed' ? 'bg-green-50 text-green-600' :
                       m.status === 'submitted' ? 'bg-blue-50 text-blue-600' : 'bg-slate-100 text-slate-400'
                     }`}>
                        {m.status === 'completed' ? <CheckCircle2 size={16} /> : m.status === 'submitted' ? <Send size={16} /> : <Clock size={16} />}
                     </div>
                     <div>
                        <h5 className="text-sm font-black text-slate-800 dark:text-white">{m.title}</h5>
                        <p className="text-[10px] font-black text-blue-600 uppercase tracking-widest">${m.amount}</p>
                     </div>
                  </div>
                  {expandedId === m.id ? <ChevronUp size={16} className="text-slate-400" /> : <ChevronDown size={16} className="text-slate-400" />}
               </div>

               {expandedId === m.id && (
                 <div className="px-4 pb-4 border-t border-slate-50 dark:border-slate-800 pt-4 animate-in fade-in duration-200">
                    <p className="text-xs text-slate-500 leading-relaxed mb-4">{m.description || 'Không có mô tả.'}</p>
                    
                    {/* Proof Section */}
                    {(m.status === 'submitted' || m.status === 'completed') && (
                      <div className="bg-slate-50 dark:bg-slate-800/50 p-4 rounded-xl mb-4 border border-slate-100 dark:border-slate-800">
                         <h6 className="text-[10px] font-black text-slate-400 uppercase tracking-widest mb-2 flex items-center gap-1">
                            <FileText size={12} /> Minh chứng hoàn thành
                         </h6>
                         <p className="text-xs text-slate-700 dark:text-slate-300 italic mb-3">"{m.proofDescription}"</p>
                         {m.proofFileUrl && (
                           <a 
                             href={`http://localhost:5000${m.proofFileUrl}`} 
                             target="_blank" rel="noreferrer"
                             className="inline-flex items-center gap-2 text-[10px] font-black text-blue-600 bg-white dark:bg-slate-900 px-3 py-1.5 rounded-lg border border-blue-100 dark:border-blue-900/30 hover:bg-blue-50 transition-all"
                           >
                             <ExternalLink size={12} /> Xem tệp đính kèm
                           </a>
                         )}
                      </div>
                    )}

                    {/* Actions */}
                    <div className="flex gap-2">
                       {userRole === 'freelancer' && m.status === 'pending' && (
                         <button 
                           onClick={() => setSubmittingProof(m.id)}
                           className="flex-grow py-2.5 bg-slate-900 dark:bg-white text-white dark:text-slate-900 text-[10px] font-black rounded-xl hover:scale-[1.02] active:scale-95 transition-all flex items-center justify-center gap-2"
                         >
                           <Upload size={14} /> NỘP MINH CHỨNG
                         </button>
                       )}
                       {userRole === 'client' && m.status === 'submitted' && (
                         <button 
                           onClick={() => handleApprove(m.id)}
                           className="flex-grow py-2.5 bg-green-600 text-white text-[10px] font-black rounded-xl hover:scale-[1.02] active:scale-95 transition-all shadow-lg shadow-green-600/20 flex items-center justify-center gap-2"
                         >
                           <CheckCircle size={14} /> PHÊ DUYỆT HOÀN THÀNH
                         </button>
                       )}
                    </div>

                    {/* Submit Proof Form */}
                    {submittingProof === m.id && (
                      <form onSubmit={handleSubmitProof} className="mt-4 p-4 border-t border-slate-100 dark:border-slate-800 pt-4 space-y-3">
                         <textarea 
                           required placeholder="Mô tả ngắn gọn những gì bạn đã hoàn thành..."
                           className="w-full bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-800 rounded-xl px-4 py-2 text-xs outline-none focus:border-blue-500 transition-all dark:text-white"
                           value={proofData.description}
                           onChange={e => setProofData({...proofData, description: e.target.value})}
                         />
                         <div className="flex items-center gap-3">
                            <label className="flex-grow cursor-pointer flex items-center gap-2 px-4 py-2 bg-slate-100 dark:bg-slate-800 rounded-xl border-2 border-dashed border-slate-200 dark:border-slate-700 text-xs text-slate-500 hover:border-blue-500/50 transition-all">
                               <Upload size={14} />
                               <span className="truncate">{proofData.file ? proofData.file.name : 'Chọn file báo cáo (PDF, ZIP, Image...)'}</span>
                               <input 
                                 type="file" className="hidden" 
                                 onChange={e => setProofData({...proofData, file: e.target.files[0]})} 
                               />
                            </label>
                            <button type="submit" className="p-2.5 bg-blue-600 text-white rounded-xl hover:bg-blue-700 transition-all">
                               <Send size={16} />
                            </button>
                         </div>
                         <button type="button" onClick={() => setSubmittingProof(null)} className="text-[10px] font-black text-slate-400 hover:text-slate-600 uppercase tracking-widest w-full">Hủy quy trình</button>
                      </form>
                    )}
                 </div>
               )}
            </div>
          ))}
        </div>
      )}
    </div>
  );
};

export default MilestoneManager;
