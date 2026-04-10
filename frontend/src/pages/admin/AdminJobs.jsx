import React, { useState, useEffect } from 'react';
import api from '../../services/api';
import { toast } from 'react-hot-toast';
import DataTable from '../../components/admin/DataTable';
import { CheckCircle, XCircle, RefreshCw, MapPin, DollarSign } from 'lucide-react';

const STATUS_OPTIONS = ['all', 'pending', 'open', 'in_progress', 'completed', 'cancelled'];

const statusStyle = {
  open:        'bg-green-100 text-green-700',
  pending:     'bg-yellow-100 text-yellow-700',
  in_progress: 'bg-blue-100 text-blue-700',
  completed:   'bg-slate-100 text-slate-600',
  cancelled:   'bg-red-100 text-red-700',
};

const AdminJobs = () => {
  const [jobs, setJobs] = useState([]);
  const [loading, setLoading] = useState(true);
  const [filter, setFilter] = useState('all');

  const fetchJobs = async () => {
    setLoading(true);
    try {
      const res = await api.get('/jobs');
      setJobs(res.data);
    } catch {
      toast.error('Không thể tải danh sách công việc');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => { fetchJobs(); }, []);

  const handleModerate = async (jobId, status) => {
    try {
      await api.put(`/admin/jobs/${jobId}/moderate`, { status });
      toast.success(`Đã cập nhật trạng thái → ${status}`);
      fetchJobs();
    } catch {
      toast.error('Thao tác thất bại');
    }
  };

  const filtered = filter === 'all' ? jobs : jobs.filter(j => j.status === filter);

  const columns = [
    {
      header: 'Tiêu đề công việc',
      accessor: 'title',
      render: (val, row) => (
        <div>
          <div className="font-bold text-slate-100 max-w-xs truncate">{val}</div>
          <div className="flex items-center gap-1 text-[10px] font-bold text-slate-500 uppercase mt-1">
            <MapPin size={10} /> {row.location || 'Remote'}
          </div>
        </div>
      ),
    },
    {
      header: 'Ngân sách',
      accessor: 'budgetMin', // Use budgetMin as a baseline for sort
      render: (_, row) => (
        <div className="flex flex-col">
          <span className="flex items-center gap-1 font-black text-emerald-500 text-sm">
            <DollarSign size={13} />
            {Number(row.budgetMin).toLocaleString()} - {Number(row.budgetMax).toLocaleString()}
          </span>
          <span className="text-[10px] text-slate-500 font-bold uppercase">{row.currency || 'USD'}</span>
        </div>
      ),
    },
    {
      header: 'Trạng thái',
      accessor: 'status',
      render: (val) => (
        <span className={`px-2.5 py-1 rounded-lg text-xs font-bold uppercase ${statusStyle[val] ?? 'bg-slate-100 text-slate-500'}`}>
          {val}
        </span>
      ),
    },
    {
      header: 'Hạn chót',
      accessor: 'deadline',
      render: (val) => <span className="text-xs text-slate-500">{val ? new Date(val).toLocaleDateString('vi-VN') : '—'}</span>,
    },
    {
      header: 'Đăng ngày',
      accessor: 'createdAt',
      render: (val) => <span className="text-xs text-slate-400">{new Date(val).toLocaleDateString('vi-VN')}</span>,
    },
  ];

  const FilterBar = (
    <div className="flex gap-1.5 flex-wrap">
      {STATUS_OPTIONS.map(s => (
        <button
          key={s}
          onClick={() => setFilter(s)}
          className={`px-3 py-1.5 rounded-xl text-xs font-bold uppercase tracking-wide transition-all
            ${filter === s ? 'bg-blue-600 text-white' : 'bg-slate-100 text-slate-500 hover:bg-slate-200'}`}
        >
          {s === 'all' ? 'Tất cả' : s}
        </button>
      ))}
    </div>
  );

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-black text-white">Quản lý công việc</h1>
          <p className="text-sm text-slate-500 mt-1">Duyệt, gỡ và theo dõi việc đăng trên hệ thống</p>
        </div>
        <button onClick={fetchJobs} className="flex items-center gap-2 px-4 py-2 bg-slate-800 border border-slate-700 rounded-xl text-sm font-semibold hover:border-blue-500 transition-all text-slate-200">
          <RefreshCw size={15} /> Làm mới
        </button>
      </div>

      <DataTable
        key={filter}
        title={`${filtered.length} công việc`}
        columns={columns}
        data={filtered}
        loading={loading}
        searchPlaceholder="Tìm theo tiêu đề, địa điểm..."
        toolbar={FilterBar}
        rowKey="id"
        actions={(row) => (
          <div className="flex items-center gap-1 justify-end">
            {row.status === 'pending' && (
              <button
                onClick={() => handleModerate(row.id, 'open')}
                title="Duyệt bài"
                className="p-1.5 rounded-lg text-green-600 hover:bg-green-50 transition-all"
              ><CheckCircle size={17} /></button>
            )}
            {(row.status === 'pending' || row.status === 'open') && (
              <button
                onClick={() => handleModerate(row.id, 'cancelled')}
                title="Gỡ / Từ chối"
                className="p-1.5 rounded-lg text-red-500 hover:bg-red-50 transition-all"
              ><XCircle size={17} /></button>
            )}
          </div>
        )}
      />
    </div>
  );
};

export default AdminJobs;
