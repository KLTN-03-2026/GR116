import React, { useState } from 'react';
import api from '../../services/api';
import { toastSuccess, toastError, confirmToast } from '../../utils/toast';

const InviteButton = ({ jobId, freelancerId }) => {
  const [invited, setInvited] = useState(false);
  const [loading, setLoading] = useState(false);

  const handleInvite = () => {
    confirmToast(
      'Gửi lời mời cá nhân hóa',
      'Hệ thống AI sẽ soạn thảo một tin nhắn riêng cho freelancer này. Bạn có muốn tiếp tục?',
      async () => {
        setLoading(true);
        try {
          // 1. Generate personalize message via AI
          const aiRes = await api.post('/invitations/generate-message', { jobId, freelancerId });
          const personalizedMessage = aiRes.data.message;

          // 2. Send invitation with that message
          await api.post('/invitations', {
            jobId,
            freelancerId,
            message: personalizedMessage
          });
          
          setInvited(true);
          toastSuccess('Đã gửi lời mời cá nhân hóa thành công!');
        } catch (err) {
          toastError(err.response?.data?.message || 'Lỗi khi xử lý lời mời AI.');
        } finally {
          setLoading(false);
        }
      }
    );
  };

  return (
    <button
      onClick={handleInvite}
      disabled={invited || loading}
      className={`px-4 py-2 rounded-lg font-bold transition whitespace-nowrap ${
        invited 
        ? 'bg-gray-100 text-gray-400 cursor-not-allowed' 
        : 'bg-blue-600 text-white hover:bg-blue-700 shadow'
      }`}
    >
      {loading ? 'Đang gửi...' : invited ? 'Đã mời' : 'Gửi lời mời'}
    </button>
  );
};

export default InviteButton;
