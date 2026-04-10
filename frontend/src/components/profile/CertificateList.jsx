import React, { useState, useEffect } from 'react';
import api from '../../services/api';
import { toast } from 'react-hot-toast';
import { Award, Upload, Trash2, CheckCircle, Clock, FileText, AlertCircle } from 'lucide-react';

const BACKEND_URL = import.meta.env.VITE_API_URL
  ? import.meta.env.VITE_API_URL.replace('/api/v1', '')
  : 'http://localhost:5000';

const CertificateList = ({ viewOnly = false, profileId = null }) => {
  const [certificates, setCertificates] = useState([]);
  const [loading, setLoading] = useState(false);
  const [uploading, setUploading] = useState(false);
  const [title, setTitle] = useState('');
  const [file, setFile] = useState(null);

  useEffect(() => {
    fetchCertificates();
  }, [profileId, viewOnly]);

  const fetchCertificates = async () => {
    try {
      const endpoint = viewOnly && profileId 
        ? `/certificates/user/${profileId}` 
        : '/certificates/me';
      const res = await api.get(endpoint);
      setCertificates(res.data);
    } catch (err) {
      console.error('Failed to fetch certificates');
    }
  };

  const handleUpload = async (e) => {
    e.preventDefault();
    if (!file || !title) return toast('Vui lòng chọn file và nhập tên chứng chỉ', { icon: 'ℹ️' });

    setUploading(true);
    const formData = new FormData();
    formData.append('title', title);
    formData.append('certificate', file);

    try {
      await api.post('/certificates', formData, {
        headers: { 'Content-Type': 'multipart/form-data' }
      });
      setTitle('');
      setFile(null);
      fetchCertificates();
      toast.success('Tải lên chứng chỉ thành công! Vui lòng chờ Admin duyệt.');
    } catch (err) {
      toast.error('Tải lên thất bại. Vui lòng thử lại sau.');
    } finally {
      setUploading(false);
    }
  };

  return (
    <div className="space-y-8">
      {/* Upload Section (Owner only) */}
      {!viewOnly && (
        <div className="card-premium p-8 dark:bg-slate-900 border-2 border-dashed border-blue-200 dark:border-blue-900/30">
          <h3 className="text-xl font-bold flex items-center gap-2 mb-6">
            <Upload size={20} className="text-blue-600" /> Tải lên chứng chỉ mới
          </h3>
          <form onSubmit={handleUpload} className="grid grid-cols-1 md:grid-cols-2 gap-6">
            <div className="space-y-4">
              <input
                type="text"
                placeholder="Tên chứng chỉ (ví dụ: AWS Solutions Architect)"
                className="w-full px-4 py-3 bg-slate-50 dark:bg-slate-800 border-none rounded-xl text-slate-900 dark:text-white placeholder-slate-400 focus:ring-2 focus:ring-blue-600 outline-none transition-all"
                value={title}
                onChange={(e) => setTitle(e.target.value)}
              />
              <div className="relative group h-32 flex flex-col items-center justify-center border-2 border-dashed border-slate-200 dark:border-slate-800 rounded-2xl hover:bg-slate-50 dark:hover:bg-slate-800 transition-all cursor-pointer">
                <input
                  type="file"
                  className="absolute inset-0 opacity-0 cursor-pointer"
                  onChange={(e) => setFile(e.target.files[0])}
                />
                <FileText className="text-slate-400 mb-2" />
                <p className="text-sm font-bold text-slate-500">{file ? file.name : 'Nhấn để chọn file (PDF, Image)'}</p>
              </div>
            </div>
            <div className="flex flex-col justify-end">
              <button
                type="submit"
                disabled={uploading}
                className="w-full h-12 bg-blue-600 text-white rounded-xl font-bold hover:bg-blue-700 transition-all flex items-center justify-center gap-2 disabled:opacity-50"
              >
                {uploading ? 'Đang xử lý...' : 'Xác nhận tải lên'}
              </button>
              <p className="text-[10px] text-slate-400 mt-4 leading-relaxed">
                * Chứng chỉ của bạn sẽ được đội ngũ Admin kiểm duyệt trong vòng 24h. 
                Sau khi duyệt thành công, icon "Verified" sẽ xuất hiện trên hồ sơ.
              </p>
            </div>
          </form>
        </div>
      )}

      {/* List Section */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        {certificates
          .filter(cert => !viewOnly || cert.status === 'approved')
          .map((cert) => (
            <div key={cert.id} className="card-premium p-6 flex items-start gap-4 hover:border-blue-500 transition-colors">
              <div className={`p-3 rounded-2xl ${
                cert.status === 'approved' ? 'bg-green-50 text-green-600' : 
                cert.status === 'pending' ? 'bg-yellow-50 text-yellow-600' : 'bg-red-50 text-red-600'
              }`}>
                <Award size={24} />
              </div>
              <div className="flex-grow">
                <h4 className="font-bold text-slate-900 dark:text-white">{cert.title}</h4>
                <div className="flex items-center gap-2 mt-1">
                  {cert.status === 'approved' ? (
                    <span className="text-xs font-black text-green-600 flex items-center gap-1 uppercase tracking-widest"><CheckCircle size={12} /> Đã xác thực</span>
                  ) : cert.status === 'pending' ? (
                    <span className="text-xs font-black text-yellow-600 flex items-center gap-1 uppercase tracking-widest"><Clock size={12} /> Đang chờ duyệt</span>
                  ) : (
                    <span className="text-xs font-black text-red-600 flex items-center gap-1 uppercase tracking-widest"><AlertCircle size={12} /> Bị từ chối</span>
                  )}
                </div>
                <a href={`${BACKEND_URL}${cert.fileUrl}`} target="_blank" rel="noreferrer" className="text-blue-600 text-xs font-bold hover:underline mt-2 inline-block">Xem tài liệu</a>
              </div>
            </div>
          ))}

        {((viewOnly && certificates.filter(c => c.status === 'approved').length === 0) || (!viewOnly && certificates.length === 0)) && (
          <div className="col-span-full py-20 text-center opacity-50 grayscale">
            <FileText size={48} className="mx-auto mb-4" />
            <p className="font-bold">Chưa có chứng chỉ nào được tải lên</p>
          </div>
        )}
      </div>
    </div>
  );
};

export default CertificateList;
