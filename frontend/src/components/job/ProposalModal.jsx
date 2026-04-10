import React, { useState } from 'react';
import { X, Send, DollarSign, FileText } from 'lucide-react';
import api from '../../services/api';
import { toast } from 'react-hot-toast';

const ProposalModal = ({ isOpen, onClose, jobId, jobTitle, onSuccess }) => {
  const [bidAmount, setBidAmount] = useState('');
  const [coverLetter, setCoverLetter] = useState('');
  const [submitting, setSubmitting] = useState(false);

  if (!isOpen) return null;

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!bidAmount || !coverLetter) {
      return toast.error('Vui lòng nhập đầy đủ thông tin.');
    }

    setSubmitting(true);
    try {
      await api.post('/proposals', {
        jobId,
        bidAmount: parseFloat(bidAmount),
        coverLetter
      });
      toast.success('Gửi báo giá thành công!');
      onSuccess();
      onClose();
    } catch (err) {
      console.error('Submit Proposal Error:', err);
      toast.error(err.response?.data?.message || 'Lỗi khi gửi báo giá.');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
      {/* Backdrop */}
      <div className="absolute inset-0 bg-slate-900/60 backdrop-blur-sm animate-in fade-in duration-300" onClick={onClose}></div>
      
      {/* Modal */}
      <div className="relative bg-white dark:bg-slate-900 w-full max-w-lg rounded-3xl shadow-2xl overflow-hidden animate-in zoom-in-95 duration-200">
        <div className="p-8">
          <div className="flex items-center justify-between mb-8">
            <div>
              <h2 className="text-2xl font-black text-slate-900 dark:text-white">Gửi báo giá</h2>
              <p className="text-sm text-slate-500 mt-1 line-clamp-1">{jobTitle}</p>
            </div>
            <button onClick={onClose} className="p-2 hover:bg-slate-100 dark:hover:bg-slate-800 rounded-full transition-colors">
              <X size={20} className="text-slate-500" />
            </button>
          </div>

          <form onSubmit={handleSubmit} className="space-y-6">
            {/* Bid Amount */}
            <div>
              <label className="block text-sm font-black text-slate-700 dark:text-slate-300 mb-2">
                Giá dạm ngõ (Bid Amount)
              </label>
              <div className="relative group">
                <div className="absolute inset-y-0 left-0 pl-4 flex items-center pointer-events-none group-focus-within:text-blue-600 transition-colors">
                  <DollarSign size={18} />
                </div>
                <input
                  type="number"
                  value={bidAmount}
                  onChange={(e) => setBidAmount(e.target.value)}
                  className="w-full pl-11 pr-4 py-4 bg-slate-50 dark:bg-slate-800/50 border border-slate-200 dark:border-slate-800 rounded-2xl focus:outline-none focus:ring-2 focus:ring-blue-600/20 focus:border-blue-600 transition-all font-bold"
                  placeholder="0.00"
                  required
                />
              </div>
              <p className="text-[10px] text-slate-400 mt-2 font-medium">Nhập số tiền bạn muốn nhận cho dự án này.</p>
            </div>

            {/* Cover Letter */}
            <div>
              <label className="block text-sm font-black text-slate-700 dark:text-slate-300 mb-2">
                Thư giới thiệu (Cover Letter)
              </label>
              <div className="relative">
                <textarea
                  value={coverLetter}
                  onChange={(e) => setCoverLetter(e.target.value)}
                  rows="6"
                  className="w-full p-4 bg-slate-50 dark:bg-slate-800/50 border border-slate-200 dark:border-slate-800 rounded-2xl focus:outline-none focus:ring-2 focus:ring-blue-600/20 focus:border-blue-600 transition-all text-slate-600 dark:text-slate-300 resize-none"
                  placeholder="Giới thiệu về bản thân và tại sao bạn là người phù hợp nhất cho dự án này..."
                  required
                ></textarea>
              </div>
            </div>

            {/* Actions */}
            <div className="flex gap-3 pt-4">
              <button
                type="button"
                onClick={onClose}
                className="flex-1 py-4 font-bold text-slate-600 hover:text-slate-900 border-2 border-slate-100 hover:border-slate-200 rounded-2xl transition-all"
              >
                Hủy bỏ
              </button>
              <button
                type="submit"
                disabled={submitting}
                className="flex-1 py-4 bg-blue-600 hover:bg-blue-700 text-white font-black rounded-2xl flex items-center justify-center gap-2 shadow-lg shadow-blue-600/20 active:scale-95 transition-all disabled:opacity-50"
              >
                {submitting ? (
                  <div className="w-5 h-5 border-2 border-white border-t-transparent rounded-full animate-spin"></div>
                ) : (
                  <>
                    <Send size={18} /> Gửi báo giá
                  </>
                )}
              </button>
            </div>
          </form>
        </div>
      </div>
    </div>
  );
};

export default ProposalModal;
