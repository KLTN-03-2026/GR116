import React, { useState, useEffect } from 'react';
import api from '../../services/api';
import { toast } from 'react-hot-toast';
import DataTable from '../../components/admin/DataTable';
import { UserX, UserCheck, Shield, RefreshCw } from 'lucide-react';

const roleColor = {
  admin: 'bg-purple-100 text-purple-700',
  client: 'bg-blue-100 text-blue-700',
  freelancer: 'bg-green-100 text-green-700',
};

const AdminUsers = () => {
  const [users, setUsers] = useState([]);
  const [loading, setLoading] = useState(true);

  const fetchUsers = async () => {
    setLoading(true);
    try {
      const res = await api.get('/admin/users');
      setUsers(res.data);
    } catch (err) {
      toast.error('Không thể tải danh sách người dùng');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => { fetchUsers(); }, []);

  const handleToggleLock = async (userId, isActive) => {
    try {
      await api.put(`/admin/users/${userId}/toggle-lock`);
      toast.success(isActive ? 'Đã khóa tài khoản' : 'Đã mở khóa tài khoản');
      fetchUsers();
    } catch {
      toast.error('Thao tác thất bại');
    }
  };

  const columns = [
    {
      header: 'Người dùng',
      accessor: 'fullName',
      render: (val, row) => (
        <div className="flex items-center gap-3">
          <div className={`w-9 h-9 rounded-xl flex items-center justify-center font-bold text-white text-sm flex-shrink-0
            ${row.role === 'admin' ? 'bg-purple-600' : row.role === 'client' ? 'bg-blue-600' : 'bg-green-600'}`}>
            {val?.[0]?.toUpperCase() ?? '?'}
          </div>
          <div>
            <div className="flex items-center gap-1.5 font-semibold text-slate-900">
              {val}
              {row.role === 'admin' && <Shield size={12} className="text-purple-500" />}
            </div>
            <div className="text-xs text-slate-400">{row.email}</div>
          </div>
        </div>
      ),
    },
    {
      header: 'Role',
      accessor: 'role',
      render: (val) => (
        <span className={`px-2.5 py-1 rounded-lg text-xs font-bold uppercase ${roleColor[val] ?? 'bg-slate-100 text-slate-600'}`}>
          {val}
        </span>
      ),
    },
    {
      header: 'Trạng thái',
      accessor: 'isActive',
      render: (val) => (
        <span className={`inline-flex items-center gap-1.5 px-2.5 py-1 rounded-lg text-xs font-bold
          ${val ? 'bg-green-50 text-green-700' : 'bg-red-50 text-red-700'}`}>
          <span className={`w-1.5 h-1.5 rounded-full ${val ? 'bg-green-500' : 'bg-red-500'}`} />
          {val ? 'Hoạt động' : 'Bị khóa'}
        </span>
      ),
    },
    {
      header: 'Ngày tham gia',
      accessor: 'createdAt',
      render: (val) => <span className="text-slate-500 text-xs">{new Date(val).toLocaleDateString('vi-VN')}</span>,
    },
  ];

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-black text-white">Quản lý người dùng</h1>
          <p className="text-sm text-slate-500 mt-1">Khóa/mở khóa và phân quyền tài khoản</p>
        </div>
        <button onClick={fetchUsers} className="flex items-center gap-2 px-4 py-2 bg-slate-800 border border-slate-700 rounded-xl text-sm font-semibold hover:border-blue-500 transition-all text-slate-200">
          <RefreshCw size={15} /> Làm mới
        </button>
      </div>

      <DataTable
        columns={columns}
        data={users}
        loading={loading}
        searchPlaceholder="Tìm theo tên, email..."
        rowKey="id"
        actions={(row) => (
          <button
            onClick={() => handleToggleLock(row.id, row.isActive)}
            title={row.isActive ? 'Khóa tài khoản' : 'Mở khóa'}
            className={`p-2 rounded-xl transition-all ${row.isActive
              ? 'text-red-500 hover:bg-red-50 hover:text-red-700'
              : 'text-green-500 hover:bg-green-50 hover:text-green-700'}`}
          >
            {row.isActive ? <UserX size={18} /> : <UserCheck size={18} />}
          </button>
        )}
      />
    </div>
  );
};

export default AdminUsers;
