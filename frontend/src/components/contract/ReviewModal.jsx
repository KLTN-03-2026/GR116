import React, { useState } from 'react';
import { X, Star, Send } from 'lucide-react';
import api from '../../services/api';
import { toast } from 'react-hot-toast';

const ReviewModal = ({ isOpen, onClose, contract, onReviewSuccess }) => {
  const [rating, setRating] = useState(5);
  const [hover, setHover] = useState(0);
  const [comment, setComment] = useState('');
  const [loading, setLoading] = useState(false);

  if (!isOpen || !contract) return null;

  // Determine who is being reviewed
  // If the current user is the client, they review the freelancer.
  // If the current user is the freelancer, they review the client.
  const isClient = contract.userRole === 'client'; // This should be passed or determined
  const revieweeId = contract.userRole === 'client' ? contract.freelancerId : contract.clientId;
  const revieweeName = contract.userRole === 'client' ? 'Freelancer' : 'Khách hàng';

  const handleSubmit = async () => {
    if (rating < 1) return toast.error('Vui lòng chọn số sao đánh giá');
    
    setLoading(true);
    try {
      await api.post('/reviews', {
        jobId: contract.jobId,
        revieweeId,
        rating,
        comment
      });
      toast.success('Gửi đánh giá thành công!');
      if (onReviewSuccess) onReviewSuccess();
      onClose();
    } catch (err) {
      toast.error(err.response?.data?.message || 'Lỗi khi gửi đánh giá');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="fixed inset-0 z-[60] flex items-center justify-center p-4 bg-slate-900/60 backdrop-blur-sm animate-in fade-in duration-300">
      <div className="bg-white dark:bg-slate-900 w-full max-w-md rounded-[32px] shadow-2xl flex flex-col overflow-hidden border border-slate-100 dark:border-slate-800 scale-in-center">
        <div className="p-6 border-b border-slate-100 dark:border-slate-800 flex justify-between items-center">
          <h2 className="text-xl font-black text-slate-900 dark:text-white">Đánh giá {revieweeName}</h2>
          <button onClick={onClose} className="p-2 hover:bg-slate-100 dark:hover:bg-slate-800 rounded-xl transition-colors">
            <X size={20} className="text-slate-400" />
          </button>
        </div>

        <div className="p-8 space-y-8">
          <div className="text-center space-y-4">
            <p className="text-sm text-slate-500 font-medium">Trải nghiệm của bạn với dự án này thế nào?</p>
            <div className="flex justify-center gap-2">
              {[1, 2, 3, 4, 5].map((star) => (
                <button
                  key={star}
                  type="button"
                  onClick={() => setRating(star)}
                  onMouseEnter={() => setHover(star)}
                  onMouseLeave={() => setHover(0)}
                  className="transition-transform active:scale-90"
                >
                  <Star
                    size={36}
                    className={`${
                      (hover || rating) >= star 
                        ? 'text-yellow-400 fill-yellow-400' 
                        : 'text-slate-200 dark:text-slate-700'
                    } transition-colors`}
                  />
                </button>
              ))}
            </div>
            <p className="text-xs font-bold text-yellow-600 uppercase tracking-widest">
              {rating === 5 ? 'Tuyệt vời' : rating === 4 ? 'Rất tốt' : rating === 3 ? 'Tạm ổn' : rating === 2 ? 'Kém' : 'Rất tệ'}
            </p>
          </div>

          <div className="space-y-2">
            <label className="text-xs font-black text-slate-400 uppercase tracking-widest ml-1">Nhận xét chi tiết</label>
            <textarea
              value={comment}
              onChange={(e) => setComment(e.target.value)}
              placeholder="Chia sẻ thêm về chất lượng công việc, giao tiếp..."
              className="w-full h-32 p-4 bg-slate-50 dark:bg-slate-800 border-none rounded-2xl text-sm focus:ring-2 focus:ring-blue-500 transition-all"
            />
          </div>

          <button
            onClick={handleSubmit}
            disabled={loading}
            className="w-full bg-blue-600 text-white py-4 rounded-2xl font-black text-lg hover:bg-blue-700 disabled:opacity-50 transition shadow-xl shadow-blue-500/20 flex items-center justify-center gap-3"
          >
            {loading ? (
              <div className="w-6 h-6 border-3 border-white border-t-transparent rounded-full animate-spin"></div>
            ) : (
              <><Send size={20} /> GỬI ĐÁNH GIÁ</>
            )}
          </button>
        </div>
      </div>
    </div>
  );
};

export default ReviewModal;
