import React, { useState, useEffect } from 'react';
import api from '../services/api';
import useAuthStore from '../stores/useAuthStore';
import { confirmToast, toastSuccess, toastError, toastLoading } from '../utils/toast';
import { CreditCard, FileText, CheckCircle, Clock, AlertCircle, Edit3, Star } from 'lucide-react';
import ContractReviewModal from '../components/contract/ContractReviewModal';
import ReviewModal from '../components/contract/ReviewModal';
import MilestoneManager from '../components/contract/MilestoneManager';

const ContractManagementPage = () => {
  const [contracts, setContracts] = useState([]);
  const [loading, setLoading] = useState(true);
  const [selectedContractId, setSelectedContractId] = useState(null);
  const [selectedContract, setSelectedContract] = useState(null);
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [isReviewModalOpen, setIsReviewModalOpen] = useState(false);
  const user = useAuthStore(state => state.user);

  const fetchContracts = async () => {
    setLoading(true);
    try {
      const res = await api.get('/contracts/me');
      setContracts(res.data);
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchContracts();
  }, []);

  const handlePayment = async (id) => {
    try {
      const res = await api.post('/vnpay/create_payment_url', { orderId: id });
      if (res.data.paymentUrl) {
        window.location.href = res.data.paymentUrl;
      }
    } catch (err) {
      toastError('Không thể khởi tạo thanh toán. Vui lòng thử lại.');
    }
  };

  const handleSign = (id) => {
    confirmToast(
      'Ký hợp đồng',
      'Xác nhận bạn đã đọc kỹ và đồng ý với các điều khoản trong hợp đồng này?',
      async () => {
        try {
          await api.put(`/contracts/${id}/sign`);
          setContracts(contracts.map(c => c.id === id ? { ...c, status: 'signed' } : c));
          toastSuccess('Hợp đồng đã được ký thành công!');
        } catch (err) {
          toastError('Lỗi khi ký hợp đồng. Vui lòng thử lại sau.');
        }
      }
    );
  };

  const handleComplete = async (id) => {
    confirmToast(
      'Hoàn thành dự án',
      'Xác nhận dự án đã hoàn thành và bạn hài lòng với kết quả?',
      async () => {
        try {
          await api.put(`/contracts/${id}/complete`);
          fetchContracts();
          toastSuccess('Dự án đã được đánh dấu hoàn thành!');
        } catch (err) {
          toastError(err.response?.data?.message || 'Lỗi khi hoàn thành dự án');
        }
      }
    );
  };

  return (
    <div className="container mx-auto py-10 px-4 font-inter">
      <h1 className="text-3xl font-bold mb-8">Quản lý hợp đồng</h1>
      {loading ? (
        <div className="text-center py-10">Đang tải hợp đồng...</div>
      ) : contracts.length === 0 ? (
        <div className="text-center py-10 text-gray-500">Chưa có hợp đồng nào.</div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
          {contracts.map((contract) => (
            <div key={contract.id} className="bg-white dark:bg-slate-900 p-8 rounded-[32px] border border-slate-100 dark:border-slate-800 shadow-xl shadow-slate-200/50 dark:shadow-none flex flex-col h-full hover:scale-[1.02] transition-all group overflow-hidden relative">
              <div className="flex justify-between items-start mb-6">
                <div>
                  <h3 className="text-sm font-black text-slate-400 uppercase tracking-widest mb-1">Hợp đồng</h3>
                  <p className="text-lg font-black text-slate-900 dark:text-white">#{contract.id.slice(0, 8)}</p>
                </div>
                <div className={`p-2 rounded-xl ${
                  contract.status === 'completed' ? 'bg-indigo-50 text-indigo-600' :
                  contract.status === 'paid' ? 'bg-green-50 text-green-600' : 
                  contract.status === 'signed' ? 'bg-blue-50 text-blue-600' : 'bg-yellow-50 text-yellow-600'
                }`}>
                  {contract.status === 'completed' ? <Star size={20}/> :
                   contract.status === 'paid' ? <CheckCircle size={20}/> : 
                   contract.status === 'signed' ? <Clock size={20}/> : <AlertCircle size={20}/>}
                </div>
              </div>

              <div className="space-y-4 mb-8">
                <div className="bg-slate-50 dark:bg-slate-800/50 p-4 rounded-2xl">
                  <p className="text-xs text-slate-400 font-bold uppercase mb-1">Dự án</p>
                  <p className="text-sm font-bold text-slate-700 dark:text-slate-200 line-clamp-1">{contract.job?.title}</p>
                </div>
                <div className="bg-blue-50/50 dark:bg-blue-900/10 p-4 rounded-2xl border border-blue-100/50 dark:border-blue-900/20">
                  <p className="text-xs text-blue-400 font-bold uppercase mb-1">Ngân sách (Escrow)</p>
                  <p className="text-xl font-black text-blue-600">${contract.budget}</p>
                </div>

                {(contract.status === 'signed' || contract.status === 'paid' || contract.status === 'completed') && (
                  <div className="pt-4 border-t border-slate-100 dark:border-slate-800">
                    <MilestoneManager 
                      contract={contract} 
                      userRole={user?.role} 
                      onUpdate={fetchContracts} 
                    />
                  </div>
                )}
              </div>
              
              <div className="mt-auto space-y-3 pt-6 border-t border-slate-50 dark:border-slate-800">
                {contract.contractFileUrl && (
                  <a 
                    href={`http://localhost:5000${contract.contractFileUrl}`} 
                    target="_blank" 
                    rel="noreferrer"
                    className="flex items-center justify-center gap-2 w-full py-3 text-slate-500 hover:text-blue-600 font-bold text-sm transition-colors"
                  >
                    <FileText size={16}/> Xem chi tiết PDF
                  </a>
                )}

                {contract.status === 'sent' && user?.role === 'freelancer' && (
                  <button 
                    onClick={() => {
                        setSelectedContractId(contract.id);
                        setIsModalOpen(true);
                    }}
                    className="w-full bg-slate-900 dark:bg-white text-white dark:text-slate-900 py-4 rounded-2xl font-black hover:bg-slate-800 dark:hover:bg-slate-100 transition shadow-lg flex items-center justify-center gap-2"
                  >
                    <Edit3 size={18}/> Review & Ký hợp đồng
                  </button>
                )}

                {(contract.status === 'sent' || contract.status === 'signed' || contract.status === 'paid') && (
                  <button 
                    onClick={() => {
                        setSelectedContractId(contract.id);
                        setIsModalOpen(true);
                    }}
                    className="w-full bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-300 py-3 rounded-2xl font-bold hover:bg-slate-200 transition text-sm flex items-center justify-center gap-2"
                  >
                    <FileText size={16}/> Xem chi tiết thỏa thuận
                  </button>
                )}

                {contract.status === 'signed' && user?.role === 'client' && (
                  <button 
                    onClick={() => handlePayment(contract.id)}
                    className="w-full bg-blue-600 text-white py-4 rounded-2xl font-black hover:bg-blue-700 transition shadow-xl shadow-blue-500/20 flex items-center justify-center gap-2"
                  >
                    <CreditCard size={18}/> Thanh toán Ngân sách
                  </button>
                )}

                {contract.status === 'paid' && (
                  <>
                    <div className="w-full bg-green-50 dark:bg-green-900/10 text-green-600 py-4 rounded-2xl font-black text-center text-sm border border-green-100 dark:border-green-900/20 flex items-center justify-center gap-2 mb-3">
                      <CheckCircle size={16}/> Sẵn sàng thực hiện dự án
                    </div>
                    {user?.role === 'client' && (
                      <button 
                        onClick={() => handleComplete(contract.id)}
                        className="w-full bg-indigo-600 text-white py-4 rounded-2xl font-black hover:bg-indigo-700 transition shadow-xl shadow-indigo-500/20 flex items-center justify-center gap-2"
                      >
                        <CheckCircle size={18}/> XÁC NHẬN HOÀN THÀNH
                      </button>
                    )}
                  </>
                )}

                {contract.status === 'completed' && (
                  <button 
                    onClick={() => {
                        setSelectedContract({...contract, userRole: user?.role});
                        setIsReviewModalOpen(true);
                    }}
                    className="w-full bg-orange-500 text-white py-4 rounded-2xl font-black hover:bg-orange-600 transition shadow-xl shadow-orange-500/20 flex items-center justify-center gap-2"
                  >
                    <Star size={18}/> VIẾT ĐÁNH GIÁ
                  </button>
                )}
              </div>
            </div>
          ))}
        </div>
      )}

      <ContractReviewModal 
        isOpen={isModalOpen}
        onClose={() => setIsModalOpen(false)}
        contractId={selectedContractId}
        userRole={user?.role}
        onUpdate={fetchContracts}
      />

      <ReviewModal 
        isOpen={isReviewModalOpen}
        onClose={() => setIsReviewModalOpen(false)}
        contract={selectedContract}
        onReviewSuccess={fetchContracts}
      />
    </div>
  );
};

export default ContractManagementPage;
