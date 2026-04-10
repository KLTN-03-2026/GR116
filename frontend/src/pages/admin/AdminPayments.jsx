import React, { useState, useEffect } from 'react';
import api from '../../services/api';
import { toast } from 'react-hot-toast';
import DataTable from '../../components/admin/DataTable';
import { CheckCircle, XCircle, RefreshCw } from 'lucide-react';

const AdminPayments = () => {
  const [payments, setPayments] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchPayments = async () => {
      try {
        const res = await api.get('/admin/payments');
        setPayments(res.data);
      } catch {
        toast.error('Không thể tải lịch sử thanh toán');
      } finally {
        setLoading(false);
      }
    };
    fetchPayments();
  }, []);

  const columns = [
    {
      header: 'ID Hợp đồng',
      accessor: 'id',
      render: (val) => <span className="font-mono text-xs text-slate-400">#{String(val).slice(0, 8)}</span>,
    },
    {
      header: 'Freelancer ID',
      accessor: 'freelancerId',
      render: (val) => <span className="font-mono text-xs text-slate-500">{val ? String(val).slice(0, 8) : '—'}</span>,
    },
    {
      header: 'Client ID',
      accessor: 'clientId',
      render: (val) => <span className="font-mono text-xs text-slate-500">{val ? String(val).slice(0, 8) : '—'}</span>,
    },
    {
      header: 'Số tiền',
      accessor: 'budget',
      render: (val) => (
        <span className="font-bold text-slate-900">
          {Number(val || 0).toLocaleString('vi-VN')} VND
        </span>
      ),
    },
    {
      header: 'Trạng thái',
      accessor: 'status',
      render: (val) => (
        <span className={`inline-flex items-center gap-1.5 px-2.5 py-1 rounded-lg text-xs font-bold
          ${val === 'paid' ? 'bg-green-50 text-green-700' : 'bg-red-50 text-red-700'}`}>
          {val === 'paid'
            ? <><CheckCircle size={12} /> Thành công</>
            : <><XCircle size={12} /> Thất bại</>}
        </span>
      ),
    },
    {
      header: 'Thời gian',
      accessor: 'updatedAt',
      render: (val) => <span className="text-xs text-slate-400">{new Date(val).toLocaleString('vi-VN')}</span>,
    },
  ];

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-black text-white">Lịch sử thanh toán</h1>
          <p className="text-sm text-slate-500 mt-1">Theo dõi tất cả giao dịch qua hệ thống</p>
        </div>
      </div>

      <DataTable
        title={`${payments.length} giao dịch`}
        columns={columns}
        data={payments}
        loading={loading}
        searchPlaceholder="Tìm theo ID, trạng thái..."
        rowKey="id"
      />
    </div>
  );
};

export default AdminPayments;
