import React, { useEffect, useState } from 'react';
import { useSearchParams, useNavigate } from 'react-router-dom';
import { CheckCircle2, XCircle, ArrowLeft, ShieldCheck, Receipt, ExternalLink } from 'lucide-react';
import { motion } from 'framer-motion';

const PaymentReturnPage = () => {
    const [searchParams] = useSearchParams();
    const [status, setStatus] = useState('processing');
    const navigate = useNavigate();

    const orderId = searchParams.get('vnp_TxnRef');
    const amount = searchParams.get('vnp_Amount');
    const bankCode = searchParams.get('vnp_BankCode');
    const transactionNo = searchParams.get('vnp_TransactionNo');

    useEffect(() => {
        const vnp_ResponseCode = searchParams.get('vnp_ResponseCode');
        if (vnp_ResponseCode === '00') {
            setStatus('success');
        } else {
            setStatus('failed');
        }
    }, [searchParams]);

    const containerVariants = {
        hidden: { opacity: 0, y: 20 },
        visible: { opacity: 1, y: 0, transition: { duration: 0.6, ease: "easeOut" } }
    };

    return (
        <div className="min-h-[80vh] flex items-center justify-center p-6 bg-slate-50 dark:bg-slate-950 font-inter">
            <motion.div 
                initial="hidden"
                animate="visible"
                variants={containerVariants}
                className="max-w-2xl w-full"
            >
                {status === 'processing' ? (
                    <div className="text-center">
                        <div className="w-16 h-16 border-4 border-blue-600 border-t-transparent rounded-full animate-spin mx-auto mb-4"></div>
                        <p className="text-slate-500 font-bold">Đang xác thực giao dịch...</p>
                    </div>
                ) : (
                    <div className="bg-white dark:bg-slate-900 rounded-[48px] shadow-2xl shadow-slate-200/50 dark:shadow-none border border-slate-100 dark:border-slate-800 overflow-hidden relative">
                        {/* Background Decor */}
                        <div className={`absolute top-0 left-0 w-full h-2 ${status === 'success' ? 'bg-green-500' : 'bg-red-500'}`}></div>
                        
                        <div className="p-8 md:p-12">
                            <div className="flex flex-col items-center text-center mb-10">
                                <div className={`w-24 h-24 rounded-[32px] flex items-center justify-center mb-6 ${
                                    status === 'success' ? 'bg-green-50 text-green-600' : 'bg-red-50 text-red-600'
                                }`}>
                                    {status === 'success' ? <CheckCircle2 size={48} /> : <XCircle size={48} />}
                                </div>
                                <h1 className="text-4xl font-black text-slate-900 dark:text-white mb-2 tracking-tight">
                                    {status === 'success' ? 'Thanh toán thành công' : 'Thanh toán thất bại'}
                                </h1>
                                <p className="text-slate-500 dark:text-slate-400 font-medium">
                                    {status === 'success' 
                                        ? 'Giao dịch của bạn đã được xác thực an toàn bởi VNPAY.' 
                                        : 'Đã xảy ra lỗi hoặc giao dịch đã bị hủy bỏ.'}
                                </p>
                            </div>

                            {/* Transaction Details Card */}
                            <div className="bg-slate-50 dark:bg-slate-800/50 rounded-3xl p-6 md:p-8 border border-slate-100 dark:border-slate-800 mb-10">
                                <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                                    <div className="space-y-4">
                                        <div>
                                            <p className="text-[10px] font-black text-slate-400 uppercase tracking-widest mb-1">Mã hợp đồng</p>
                                            <p className="font-bold text-slate-900 dark:text-white flex items-center gap-2">
                                                <Receipt size={14} className="text-blue-500"/> #{orderId?.slice(0, 8)}
                                            </p>
                                        </div>
                                        <div>
                                            <p className="text-[10px] font-black text-slate-400 uppercase tracking-widest mb-1">Số tiền thanh toán</p>
                                            <p className="font-black text-slate-900 dark:text-white text-xl">
                                                {(parseInt(amount) / 100).toLocaleString('vi-VN')} VND
                                            </p>
                                        </div>
                                    </div>
                                    <div className="space-y-4">
                                        <div>
                                            <p className="text-[10px] font-black text-slate-400 uppercase tracking-widest mb-1">Ngân hàng</p>
                                            <p className="font-bold text-slate-900 dark:text-white">{bankCode || 'VNPAY'}</p>
                                        </div>
                                        <div>
                                            <p className="text-[10px] font-black text-slate-400 uppercase tracking-widest mb-1">Mã giao dịch</p>
                                            <p className="font-bold text-slate-900 dark:text-white">{transactionNo || 'N/A'}</p>
                                        </div>
                                    </div>
                                </div>
                                <div className="mt-8 pt-6 border-t border-slate-200 dark:border-slate-700 flex items-center gap-2 text-xs font-bold text-slate-400">
                                    <ShieldCheck size={14} className="text-green-500"/> Thanh toán được bảo mật bởi hệ thống Escrow
                                </div>
                            </div>

                            <div className="flex flex-col sm:flex-row gap-4">
                                <button 
                                    onClick={() => navigate('/contracts')}
                                    className="flex-1 bg-slate-900 dark:bg-white text-white dark:text-slate-900 py-4 rounded-2xl font-black hover:bg-slate-800 dark:hover:bg-slate-100 transition shadow-xl flex items-center justify-center gap-2 group"
                                >
                                    <ArrowLeft size={18} className="group-hover:-translate-x-1 transition-transform"/> Quản lý hợp đồng
                                </button>
                                {status === 'success' && (
                                    <button 
                                        onClick={() => navigate('/messages')}
                                        className="flex-1 bg-blue-600 text-white py-4 rounded-2xl font-black hover:bg-blue-700 transition shadow-xl shadow-blue-500/20 flex items-center justify-center gap-2"
                                    >
                                        Nhắn tin cho Freelancer <ExternalLink size={16}/>
                                    </button>
                                )}
                            </div>
                        </div>
                    </div>
                )}
            </motion.div>
        </div>
    );
};

export default PaymentReturnPage;
