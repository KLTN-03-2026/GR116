import React, { useState, useEffect } from 'react';
import api from '../../services/api';
import { toast } from 'react-hot-toast';
import DataTable from '../../components/admin/DataTable';
import { CheckCircle, XCircle, FileText, ExternalLink } from 'lucide-react';

const BACKEND_URL = import.meta.env.VITE_API_URL
  ? import.meta.env.VITE_API_URL.replace('/api/v1', '')
  : 'http://localhost:5000';

const AdminVerification = () => {
  const [certs, setCerts] = useState([]);
  const [loading, setLoading] = useState(true);

  const fetchCerts = async () => {
    setLoading(true);
    try {
      const res = await api.get('/admin/certificates');
      setCerts(res.data);
    } catch {
      toast.error('Không thể tải danh sách chứng chỉ');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => { fetchCerts(); }, []);

  const handleVerify = async (id, status) => {
    try {
      await api.put(`/admin/certificates/${id}/verify`, { status });
      toast.success(status === 'approved' ? 'Đã duyệt chứng chỉ' : 'Đã từ chối chứng chỉ');
      fetchCerts();
    } catch {
      toast.error('Thao tác thất bại');
    }
  };

  const columns = [
    {
      header: 'Chứng chỉ',
      accessor: 'title',
      render: (val) => <span className="font-semibold text-slate-200">{val}</span>,
    },
    {
      header: 'Người dùng',
      accessor: 'user',
      render: (val) => (
        <div>
          <div className="font-medium text-slate-200">{val?.fullName ?? '—'}</div>
          <div className="text-xs text-slate-400">{val?.email ?? ''}</div>
        </div>
      ),
      sortable: false,
    },
    {
      header: 'File đính kèm',
      accessor: 'fileUrl',
      render: (val) => val ? (
        <a
          href={`${BACKEND_URL}${val}`}
          target="_blank"
          rel="noreferrer"
          className="inline-flex items-center gap-1.5 text-blue-600 hover:underline text-xs font-semibold"
        >
          <FileText size={14} /> Xem tài liệu <ExternalLink size={12} />
        </a>
      ) : '—',
      sortable: false,
    },
    {
      header: 'Trạng thái',
      accessor: 'status',
      render: (val) => (
        <span className={`px-2.5 py-1 rounded-lg text-xs font-bold uppercase
          ${val === 'approved' ? 'bg-green-100 text-green-700'
          : val === 'rejected' ? 'bg-red-100 text-red-700'
          : 'bg-yellow-100 text-yellow-700'}`}>
          {val === 'approved' ? 'Đã duyệt' : val === 'rejected' ? 'Từ chối' : 'Chờ duyệt'}
        </span>
      ),
    },
    {
      header: 'Ngày gửi',
      accessor: 'createdAt',
      render: (val) => <span className="text-xs text-slate-400">{new Date(val).toLocaleDateString('vi-VN')}</span>,
    },
  ];

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-black text-white">Xét duyệt Chứng chỉ</h1>
        <p className="text-sm text-slate-500 mt-1">Xem xét và phê duyệt chứng chỉ của freelancer</p>
      </div>

      <DataTable
        title={`${certs.length} chứng chỉ`}
        columns={columns}
        data={certs}
        loading={loading}
        searchPlaceholder="Tìm theo tên chứng chỉ, người dùng..."
        rowKey="id"
        actions={(row) => row.status === 'pending' ? (
          <div className="flex items-center gap-1 justify-end">
            <button
              onClick={() => handleVerify(row.id, 'approved')}
              title="Duyệt"
              className="p-1.5 rounded-lg text-green-600 hover:bg-green-50 transition-all"
            ><CheckCircle size={17} /></button>
            <button
              onClick={() => handleVerify(row.id, 'rejected')}
              title="Từ chối"
              className="p-1.5 rounded-lg text-red-500 hover:bg-red-50 transition-all"
            ><XCircle size={17} /></button>
          </div>
        ) : null}
      />
    </div>
  );
};

export default AdminVerification;
