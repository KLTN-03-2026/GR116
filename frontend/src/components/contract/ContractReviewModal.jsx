import React, { useState, useEffect } from 'react';
import ReactMarkdown from 'react-markdown';
import { X, Edit3, Save, CheckCircle, ShieldCheck } from 'lucide-react';
import api from '../../services/api';
import { toastSuccess, toastError } from '../../utils/toast';

const ContractReviewModal = ({ isOpen, onClose, contractId, userRole, onUpdate }) => {
  const [contract, setContract] = useState(null);
  const [isEditing, setIsEditing] = useState(false);
  const [editedTerms, setEditedTerms] = useState('');
  const [signature, setSignature] = useState({ name: '', confirmed: false });
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    if (isOpen && contractId) {
      fetchContract();
    }
  }, [isOpen, contractId]);

  const fetchContract = async () => {
    setLoading(true);
    try {
      const res = await api.get(`/contracts/${contractId}`);
      setContract(res.data);
      setEditedTerms(res.data.terms);
    } catch (err) {
      toastError('Không thể tải nội dung hợp đồng');
    } finally {
      setLoading(false);
    }
  };

  const handleUpdate = async () => {
    try {
      const res = await api.put(`/contracts/${contractId}`, { terms: editedTerms });
      setContract(res.data.contract);
      setIsEditing(false);
      toastSuccess('Đã cập nhật điều khoản hợp đồng');
      if (onUpdate) onUpdate();
    } catch (err) {
      toastError('Lỗi cập nhật hợp đồng');
    }
  };

  const handleSign = async () => {
    if (!signature.confirmed || !signature.name.trim()) {
      return toastError('Vui lòng tích xác nhận và nhập họ tên để ký');
    }
    try {
      await api.put(`/contracts/${contractId}/sign`, { signatureText: signature.name });
      toastSuccess('Hợp đồng đã được ký số thành công!');
      onClose();
      if (onUpdate) onUpdate();
    } catch (err) {
      toastError('Lỗi khi ký hợp đồng');
    }
  };

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/60 backdrop-blur-sm animate-in fade-in duration-300">
      <div className="bg-white dark:bg-slate-900 w-full max-w-4xl max-h-[90vh] rounded-[40px] shadow-2xl flex flex-col overflow-hidden border border-slate-100 dark:border-slate-800 scale-in-center">
        {/* Header */}
        <div className="p-6 md:p-8 border-b border-slate-100 dark:border-slate-800 flex justify-between items-center bg-slate-50/50 dark:bg-slate-950/20">
          <div>
            <h2 className="text-2xl font-black text-slate-900 dark:text-white">Chi tiết hợp đồng</h2>
            <p className="text-xs text-slate-400 font-bold uppercase tracking-widest mt-1">
              Mã: #{contractId?.slice(0, 8)} • Trạng thái: {contract?.status}
            </p>
          </div>
          <button onClick={onClose} className="p-3 hover:bg-slate-100 dark:hover:bg-slate-800 rounded-2xl transition-colors">
            <X size={24} className="text-slate-400" />
          </button>
        </div>

        {/* Content */}
        <div className="flex-1 overflow-y-auto p-8 md:p-12">
          {loading ? (
            <div className="flex flex-col items-center justify-center py-20">
              <div className="w-12 h-12 border-4 border-blue-600 border-t-transparent rounded-full animate-spin mb-4"></div>
              <p className="text-slate-400 font-bold">Đang tải nội dung...</p>
            </div>
          ) : (
            <div className="prose prose-slate dark:prose-invert max-w-none">
              <div className="flex justify-between items-center mb-8 pb-4 border-b border-slate-100 dark:border-slate-800">
                 <h3 className="text-xl font-bold m-0">Điều khoản thỏa thuận</h3>
                 {contract?.status !== 'signed' && contract?.status !== 'paid' && (
                   <button 
                     onClick={() => setIsEditing(!isEditing)}
                     className="flex items-center gap-2 text-sm font-bold text-blue-600 hover:text-blue-700 transition"
                   >
                     {isEditing ? <><X size={16}/> Hủy sửa</> : <><Edit3 size={16}/> Chỉnh sửa điều khoản</>}
                   </button>
                 )}
              </div>

              {isEditing ? (
                <div className="space-y-4">
                  <textarea
                    value={editedTerms}
                    onChange={(e) => setEditedTerms(e.target.value)}
                    className="w-full h-96 p-6 bg-slate-50 dark:bg-slate-800 border-none rounded-3xl text-sm font-mono focus:ring-2 focus:ring-blue-500"
                    placeholder="Nhập nội dung hợp đồng (hỗ trợ Markdown)..."
                  />
                  <button 
                    onClick={handleUpdate}
                    className="flex items-center gap-2 bg-blue-600 text-white px-8 py-3 rounded-2xl font-bold shadow-lg shadow-blue-500/20 hover:bg-blue-700 transition"
                  >
                    <Save size={18}/> Lưu thay đổi
                  </button>
                </div>
              ) : (
                <div className="bg-slate-50 dark:bg-slate-800/40 p-8 rounded-3xl border border-slate-100 dark:border-slate-800">
                  <ReactMarkdown>{contract?.terms || ''}</ReactMarkdown>
                </div>
              )}
            </div>
          )}
        </div>

        {/* Footer / Signature Area */}
        {!isEditing && contract?.status === 'sent' && userRole === 'freelancer' && (
          <div className="p-8 md:p-10 border-t border-slate-100 dark:border-slate-800 bg-slate-50 dark:bg-slate-950/40">
            <div className="max-w-md mx-auto space-y-6">
              <div className="flex items-start gap-3">
                <input 
                  type="checkbox" 
                  id="confirm"
                  checked={signature.confirmed}
                  onChange={(e) => setSignature({...signature, confirmed: e.target.checked})}
                  className="mt-1 w-5 h-5 rounded-lg border-slate-300 text-blue-600 focus:ring-blue-500 cursor-pointer"
                />
                <label htmlFor="confirm" className="text-sm font-bold text-slate-600 dark:text-slate-400 cursor-pointer">
                  Tôi đã đọc kỹ, hiểu rõ và đồng ý hoàn toàn với các điều khoản nêu trên của hợp đồng.
                </label>
              </div>
              
              <div className="relative">
                 <input 
                   type="text" 
                   value={signature.name}
                   onChange={(e) => setSignature({...signature, name: e.target.value})}
                   placeholder="Nhập họ tên đầy đủ để ký số..."
                   className="w-full pl-6 pr-4 py-4 bg-white dark:bg-slate-800 border-2 border-slate-100 dark:border-slate-800 rounded-2xl text-sm font-bold focus:border-blue-500 transition-all shadow-sm"
                 />
                 <div className="absolute right-4 top-1/2 -translate-y-1/2 text-slate-300">
                    <ShieldCheck size={20}/>
                 </div>
              </div>

              <button 
                onClick={handleSign}
                disabled={!signature.confirmed || !signature.name.trim()}
                className="w-full bg-slate-900 dark:bg-white text-white dark:text-slate-900 py-4 rounded-2xl font-black text-lg hover:bg-slate-800 dark:hover:bg-slate-100 disabled:opacity-50 transition shadow-2xl flex items-center justify-center gap-3"
              >
                <CheckCircle size={22}/> XÁC NHẬN KÝ HỢP ĐỒNG
              </button>
            </div>
          </div>
        )}
      </div>
    </div>
  );
};

export default ContractReviewModal;
