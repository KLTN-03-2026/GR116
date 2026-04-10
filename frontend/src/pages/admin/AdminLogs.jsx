import React, { useState, useEffect } from 'react';
import api from '../../services/api';
import { toast } from 'react-hot-toast';
import DataTable from '../../components/admin/DataTable';
import { Terminal } from 'lucide-react';

const actionColor = {
  VERIFY_CERTIFICATE: 'bg-blue-100 text-blue-700',
  RESOLVE_REPORT:     'bg-yellow-100 text-yellow-700',
  MODERATE_JOB:       'bg-purple-100 text-purple-700',
};

const AdminLogs = () => {
  const [logs, setLogs] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchLogs = async () => {
      try {
        const res = await api.get('/admin/logs');
        setLogs(res.data);
      } catch {
        toast.error('Không thể tải audit logs');
      } finally {
        setLoading(false);
      }
    };
    fetchLogs();
  }, []);

  const columns = [
    {
      header: 'Thời gian',
      accessor: 'createdAt',
      render: (val) => (
        <div>
          <div className="text-xs font-semibold text-slate-700">{new Date(val).toLocaleDateString('vi-VN')}</div>
          <div className="text-xs text-slate-400">{new Date(val).toLocaleTimeString('vi-VN')}</div>
        </div>
      ),
    },
    {
      header: 'Admin ID',
      accessor: 'adminId',
      render: (val) => (
        <span className="font-mono text-xs text-blue-600 bg-blue-50 px-2 py-1 rounded">
          {val ? String(val).slice(0, 8) : '—'}
        </span>
      ),
    },
    {
      header: 'Hành động',
      accessor: 'action',
      render: (val) => (
        <span className={`px-2.5 py-1 rounded-lg text-xs font-bold ${actionColor[val] ?? 'bg-slate-100 text-slate-600'}`}>
          {val}
        </span>
      ),
    },
    {
      header: 'Chi tiết',
      accessor: 'details',
      render: (val) => <span className="text-xs text-slate-600 max-w-xs truncate block">{val}</span>,
      sortable: false,
    },
    {
      header: 'Target ID',
      accessor: 'targetId',
      render: (val) => val
        ? <span className="font-mono text-xs text-slate-400 bg-slate-50 px-2 py-1 rounded">{String(val).slice(0, 8)}</span>
        : '—',
    },
  ];

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-black text-white flex items-center gap-2">
          <Terminal size={22} /> Audit Logs
        </h1>
        <p className="text-sm text-slate-500 mt-1">Nhật ký toàn bộ hoạt động quản trị</p>
      </div>

      <DataTable
        title={`${logs.length} bản ghi`}
        columns={columns}
        data={logs}
        loading={loading}
        searchPlaceholder="Tìm theo action, chi tiết..."
        rowKey="id"
      />
    </div>
  );
};

export default AdminLogs;
