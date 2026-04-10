import React, { useState, useEffect } from 'react';
import api from '../../services/api';
import { toast } from 'react-hot-toast';
import DataTable from '../../components/admin/DataTable';
import { CheckCircle, XCircle } from 'lucide-react';

const AdminReports = () => {
  const [reports, setReports] = useState([]);
  const [loading, setLoading] = useState(true);

  const fetchReports = async () => {
    setLoading(true);
    try {
      const res = await api.get('/admin/moderation-queue');
      setReports(res.data.reports || []);
    } catch {
      toast.error('Không thể tải danh sách báo cáo');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => { fetchReports(); }, []);

  const handleResolve = async (id, status) => {
    try {
      await api.put(`/admin/reports/${id}/resolve`, { status });
      toast.success(status === 'resolved' ? 'Đã xử lý báo cáo' : 'Đã bỏ qua báo cáo');
      fetchReports();
    } catch {
      toast.error('Thao tác thất bại');
    }
  };

  const columns = [
    {
      header: 'Mã báo cáo',
      accessor: 'id',
      render: (val) => <span className="font-mono text-xs text-slate-400">#{String(val).slice(0, 8)}</span>,
    },
    {
      header: 'Loại đối tượng',
      accessor: 'targetType',
      render: (val) => (
        <span className="px-2.5 py-1 rounded-lg text-xs font-bold bg-slate-100 text-slate-600 capitalize">{val}</span>
      ),
    },
    {
      header: 'Target ID',
      accessor: 'targetId',
      render: (val) => <span className="font-mono text-xs text-slate-500">{val ? String(val).slice(0, 8) : '—'}</span>,
    },
    {
      header: 'Nội dung',
      accessor: 'reason',
      render: (val) => <span className="text-sm text-slate-700 max-w-xs truncate block">{val}</span>,
      sortable: false,
    },
    {
      header: 'Trạng thái',
      accessor: 'status',
      render: (val) => (
        <span className={`px-2.5 py-1 rounded-lg text-xs font-bold uppercase
          ${val === 'pending' ? 'bg-yellow-100 text-yellow-700'
          : val === 'resolved' ? 'bg-green-100 text-green-700'
          : 'bg-slate-100 text-slate-500'}`}>
          {val === 'pending' ? 'Chờ xử lý' : val === 'resolved' ? 'Đã xử lý' : 'Bỏ qua'}
        </span>
      ),
    },
    {
      header: 'Ngày báo cáo',
      accessor: 'createdAt',
      render: (val) => <span className="text-xs text-slate-400">{new Date(val).toLocaleDateString('vi-VN')}</span>,
    },
  ];

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-black text-white">Báo cáo vi phạm</h1>
        <p className="text-sm text-slate-500 mt-1">Xem xét và xử lý các báo cáo từ người dùng</p>
      </div>

      <DataTable
        title={`${reports.length} báo cáo`}
        columns={columns}
        data={reports}
        loading={loading}
        searchPlaceholder="Tìm theo loại, nội dung..."
        rowKey="id"
        actions={(row) => row.status === 'pending' ? (
          <div className="flex items-center gap-1 justify-end">
            <button
              onClick={() => handleResolve(row.id, 'resolved')}
              title="Xử lý"
              className="p-1.5 rounded-lg text-green-600 hover:bg-green-50 transition-all"
            ><CheckCircle size={17} /></button>
            <button
              onClick={() => handleResolve(row.id, 'dismissed')}
              title="Bỏ qua"
              className="p-1.5 rounded-lg text-slate-400 hover:bg-slate-100 transition-all"
            ><XCircle size={17} /></button>
          </div>
        ) : null}
      />
    </div>
  );
};

export default AdminReports;
