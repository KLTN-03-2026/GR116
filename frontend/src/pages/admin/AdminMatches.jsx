import React, { useState, useEffect } from 'react';
import api from '../../services/api';
import { toast } from 'react-hot-toast';
import DataTable from '../../components/admin/DataTable';
import { Zap, Send, Clock, CheckCircle, XCircle, User } from 'lucide-react';

const typeStyle = {
  proposal: 'bg-blue-100 text-blue-700 border-blue-200',
  invitation: 'bg-purple-100 text-purple-700 border-purple-200',
};

const statusStyle = {
  pending: 'text-yellow-500',
  accepted: 'text-green-500',
  rejected: 'text-red-500',
  withdrawn: 'text-slate-400',
};

const AdminMatches = () => {
  const [matches, setMatches] = useState([]);
  const [loading, setLoading] = useState(true);

  const getAvatarUrl = (path) => {
    if (!path) return null;
    if (path.startsWith('http')) return path;
    return `http://localhost:5000${path}`;
  };

  const fetchMatches = async () => {
    setLoading(true);
    try {
      const res = await api.get('/admin/matches');
      setMatches(res.data);
    } catch (err) {
      toast.error('Không thể tải danh sách Matching');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchMatches();
  }, []);

  const columns = [
    {
      header: 'Loại',
      accessor: 'type',
      render: (val) => (
        <span className={`px-2 py-0.5 rounded-md text-[10px] font-black uppercase border ${typeStyle[val]}`}>
          {val === 'proposal' ? 'Ứng tuyển' : 'Mời chào'}
        </span>
      ),
    },
    {
      header: 'Freelancer',
      accessor: 'freelancer',
      render: (val) => (
        <div className="flex items-center gap-2">
          <div className="w-7 h-7 rounded-lg bg-slate-800 border border-slate-700 flex items-center justify-center overflow-hidden">
             {val?.avatar ? <img src={getAvatarUrl(val.avatar)} className="w-full h-full object-cover" alt="" /> : <User size={12} />}
          </div>
          <span className="text-xs font-bold text-slate-200">{val?.fullName || 'N/A'}</span>
        </div>
      ),
    },
    {
      header: 'Công việc',
      accessor: 'job',
      render: (val) => (
        <div className="max-w-xs truncate text-xs text-slate-400 font-medium">
          {val?.title || 'Công việc đã xóa'}
        </div>
      ),
    },
    {
      header: 'Trạng thái',
      accessor: 'status',
      render: (val) => (
        <div className={`flex items-center gap-1.5 text-[10px] font-bold uppercase ${statusStyle[val] || 'text-slate-500'}`}>
           {val === 'accepted' ? <CheckCircle size={10} /> : val === 'rejected' ? <XCircle size={10} /> : <Clock size={10} />}
           {val}
        </div>
      ),
    },
    {
      header: 'Thời gian',
      accessor: 'createdAt',
      render: (val) => (
        <span className="text-[10px] text-slate-500 font-mono">
          {new Date(val).toLocaleString('vi-VN')}
        </span>
      ),
    }
  ];

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-black text-white flex items-center gap-3">
            <Zap className="text-orange-500" fill="currentColor" size={24} /> Nhật ký Matching
          </h1>
          <p className="text-sm text-slate-500 mt-1 font-medium">Theo dõi các tương tác kết nối giữa Client và Freelancer</p>
        </div>
        <div className="flex gap-4">
           <div className="bg-slate-900 border border-slate-800 rounded-xl px-4 py-2 flex items-center gap-4">
              <div className="text-center">
                <p className="text-[10px] font-bold text-slate-500 uppercase tracking-widest leading-none mb-1">Ứng tuyển</p>
                <p className="text-sm font-bold text-blue-500 leading-none">{matches.filter(m => m.type === 'proposal').length}</p>
              </div>
              <div className="w-px h-6 bg-slate-800"></div>
              <div className="text-center">
                <p className="text-[10px] font-bold text-slate-500 uppercase tracking-widest leading-none mb-1">Mời chào</p>
                <p className="text-sm font-bold text-purple-500 leading-none">{matches.filter(m => m.type === 'invitation').length}</p>
              </div>
           </div>
        </div>
      </div>

      <DataTable
        columns={columns}
        data={matches}
        loading={loading}
        rowKey={(row) => `${row.type}-${row.id}`}
        searchPlaceholder="Tìm freelancer, công việc..."
      />
    </div>
  );
};

export default AdminMatches;
