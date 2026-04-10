import React, { useState, useEffect } from 'react';
import api from '../services/api';
import { confirmToast, toastSuccess, toastError } from '../utils/toast';


const InvitationListPage = () => {
  const [invitations, setInvitations] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchInvitations = async () => {
      try {
        const res = await api.get('/invitations/me');
        setInvitations(res.data);
      } catch (err) {
        console.error(err);
      } finally {
        setLoading(false);
      }
    };
    fetchInvitations();
  }, []);

  const handleResponse = (id, status) => {
    const action = status === 'accepted' ? 'chấp nhận' : 'từ chối';
    
    confirmToast(
      'Xác nhận hành động', 
      `Bạn có chắc chắn muốn ${action} lời mời này?`,
      async () => {
        try {
          await api.put(`/invitations/${id}/respond`, { status });
          setInvitations(invitations.map(inv => inv.id === id ? { ...inv, status } : inv));
          toastSuccess(`Đã ${action} lời mời thành công.`);
        } catch (err) {
          toastError('Lỗi khi thực hiện phản hồi lời mời.');
        }
      }
    );
  };

  return (
    <div className="container mx-auto py-10 px-4 font-inter">
      <h1 className="text-3xl font-bold mb-8">Lời mời công việc</h1>
      {loading ? (
        <div className="text-center py-10">Đang tải lời mời...</div>
      ) : invitations.length === 0 ? (
        <div className="text-center py-10 text-gray-500">Bạn chưa có lời mời nào.</div>
      ) : (
        <div className="space-y-4">
          {invitations.map((inv) => (
            <div key={inv.id} className="bg-white p-6 rounded-xl border flex flex-col md:flex-row justify-between items-start md:items-center gap-4">
              <div>
                <h3 className="text-xl font-bold text-gray-900">{inv.job?.title}</h3>
                <p className="text-sm text-gray-500 mb-2">Từ: {inv.client?.fullName}</p>
                <p className="text-gray-600 bg-gray-50 p-3 rounded-lg text-sm italic italic">"{inv.message}"</p>
              </div>
              <div className="flex gap-2">
                {inv.status === 'pending' ? (
                  <>
                    <button 
                      onClick={() => handleResponse(inv.id, 'accepted')}
                      className="bg-green-600 text-white px-4 py-2 rounded-lg hover:bg-green-700 transition font-bold"
                    >
                      Chấp nhận
                    </button>
                    <button 
                      onClick={() => handleResponse(inv.id, 'rejected')}
                      className="bg-red-50 text-red-600 px-4 py-2 rounded-lg hover:bg-red-100 transition font-bold"
                    >
                      Từ chối
                    </button>
                  </>
                ) : (
                  <span className={`px-4 py-2 rounded-lg font-bold ${inv.status === 'accepted' ? 'bg-green-50 text-green-700' : 'bg-red-50 text-red-700'}`}>
                    {inv.status === 'accepted' ? 'Đã chấp nhận' : 'Đã từ chối'}
                  </span>
                )}
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
};

export default InvitationListPage;
