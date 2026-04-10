import React, { useState, useEffect } from 'react';
import { useParams } from 'react-router-dom';
import ProfileForm from '../components/profile/ProfileForm';
import CertificateList from '../components/profile/CertificateList';
import api from '../services/api';
import { toast } from 'react-hot-toast';
import {
  User, ShieldCheck, FileText, MapPin, DollarSign, Star,
  Briefcase, CheckCircle, Clock, TrendingUp, Edit3, Eye,
  Award, Upload, Camera, BookOpen, Globe, Link2
} from 'lucide-react';
import useAuthStore from '../stores/useAuthStore';

const AVATAR_COLORS = ['from-blue-500 to-indigo-600', 'from-purple-500 to-pink-600', 'from-emerald-500 to-teal-600', 'from-orange-500 to-red-600'];

const getAvatarUrl = (url) => {
  if (!url) return null;
  if (url.startsWith('http')) return url;
  return `http://localhost:5000${url}`;
};

const StatCard = ({ icon, label, value, sub, color = 'blue' }) => {
  const colors = {
    blue: 'text-blue-600 bg-blue-50 dark:bg-blue-900/20',
    green: 'text-green-600 bg-green-50 dark:bg-green-900/20',
    purple: 'text-purple-600 bg-purple-50 dark:bg-purple-900/20',
    orange: 'text-orange-600 bg-orange-50 dark:bg-orange-900/20',
  };
  return (
    <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl p-5 flex items-center gap-4">
      <div className={`p-3 rounded-xl ${colors[color]}`}>{icon}</div>
      <div>
        <p className="text-2xl font-black text-slate-900 dark:text-white leading-none">{value}</p>
        <p className="text-xs font-bold text-slate-500 mt-0.5">{label}</p>
        {sub && <p className="text-[10px] text-slate-400 mt-0.5">{sub}</p>}
      </div>
    </div>
  );
};

const ProfilePage = () => {
  const { id } = useParams();
  const [activeTab, setActiveTab] = useState('edit');
  const { user: currentUser, updateUser } = useAuthStore();
  const [profile, setProfile] = useState(null);
  const [stats, setStats] = useState({ proposals: 0, contracts: 0, completedJobs: 0 });
  const [avatarLoading, setAvatarLoading] = useState(false);

  const isMyProfile = !id || id === currentUser?.id;
  const displayUser = isMyProfile ? currentUser : profile?.user;

  useEffect(() => {
    const load = async () => {
      try {
        const endpoint = isMyProfile ? '/profiles/' : `/profiles/${id}`;
        const res = await api.get(endpoint);
        setProfile(res.data);
      } catch (err) {
        console.error('Failed to load profile:', err);
        toast.error('Không thể tải hồ sơ người dùng.');
      }

      try {
        const analyticsEndpoint = isMyProfile ? '/profiles/analytics/me' : `/profiles/analytics?userId=${id}`;
        const analyticsRes = await api.get(analyticsEndpoint);
        setStats(analyticsRes.data);
      } catch (err) {
        console.error('Failed to load analytics:', err);
      }
    };
    load();
  }, [id, isMyProfile]);

  const handleAvatarChange = async (e) => {
    const file = e.target.files[0];
    if (!file) return;
    const formData = new FormData();
    formData.append('avatar', file);
    setAvatarLoading(true);
    try {
      const res = await api.post('/profiles/avatar', formData, {
        headers: { 'Content-Type': 'multipart/form-data' }
      });
      if (res.data?.avatar) {
        updateUser({ avatar: getAvatarUrl(res.data.avatar) });
        toast.success('Cập nhật ảnh đại diện thành công!');
      }
    } catch (err) {
      console.error('Avatar upload error:', err?.response?.data || err.message);
      toast.error('Không thể cập nhật ảnh. Hãy đảm bảo file là ảnh hợp lệ.');
    } finally {
      setAvatarLoading(false);
    }
  };

  const availabilityConfig = {
    available: { label: 'Sẵn sàng nhận việc', color: 'bg-green-500', text: 'text-green-700 dark:text-green-400' },
    busy: { label: 'Đang bận', color: 'bg-yellow-500', text: 'text-yellow-700 dark:text-yellow-400' },
    unavailable: { label: 'Không nhận việc', color: 'bg-red-500', text: 'text-red-700 dark:text-red-400' },
  };
  // availability is now stored as a string: 'available' | 'busy' | 'unavailable'
  const availKey = profile?.availability || 'available';
  const avail = availabilityConfig[availKey] ?? availabilityConfig['available'];

  const tabs = [
    { id: 'edit', label: 'Chỉnh sửa hồ sơ', icon: <Edit3 size={16} /> },
    { id: 'certificates', label: 'Chứng chỉ & Xác thực', icon: <ShieldCheck size={16} /> },
  ];

  return (
    <div className="min-h-screen bg-slate-50 dark:bg-slate-950 py-8 px-4 sm:px-6 lg:px-8">
      <div className="max-w-5xl mx-auto space-y-6">

        {/* Hero Card */}
        <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-3xl overflow-hidden shadow-sm">
          {/* Profile Info */}
          <div className="px-8 py-8">
            <div className="flex flex-col sm:flex-row items-start sm:items-center gap-6 mb-6">
              {/* Avatar */}
              <div className="relative flex-shrink-0">
                <div className="w-24 h-24 rounded-3xl border-4 border-slate-100 dark:border-slate-800 overflow-hidden bg-gradient-to-br from-blue-500 to-indigo-600 flex items-center justify-center shadow-lg">
                  {displayUser?.avatar ? (
                    <img src={getAvatarUrl(displayUser.avatar)} alt="avatar" className="w-full h-full object-cover" />
                  ) : (
                    <span className="text-white font-black text-3xl">{displayUser?.fullName?.[0]?.toUpperCase() || 'U'}</span>
                  )}
                </div>
                {isMyProfile && (
                  <label className="absolute -bottom-2 -right-2 w-8 h-8 bg-blue-600 hover:bg-blue-700 text-white rounded-xl flex items-center justify-center cursor-pointer transition-all shadow-md">
                    {avatarLoading
                      ? <div className="w-3.5 h-3.5 border-2 border-white border-t-transparent rounded-full animate-spin"></div>
                      : <Camera size={14} />}
                    <input type="file" accept="image/*" className="sr-only" onChange={handleAvatarChange} />
                  </label>
                )}
              </div>

              {/* Name + Info */}
              <div className="flex-grow">
                <div className="flex flex-col sm:flex-row sm:items-center gap-3">
                  <div>
                    <div className="flex items-center gap-2">
                      <h1 className="text-2xl font-black text-slate-900 dark:text-white leading-tight">{displayUser?.fullName}</h1>
                      {profile?.averageRating > 0 && (
                        <div className="flex items-center gap-1 bg-yellow-50 dark:bg-yellow-900/20 px-2 py-0.5 rounded-lg border border-yellow-100 dark:border-yellow-900/30">
                          <Star size={14} className="text-yellow-500 fill-yellow-500" />
                          <span className="text-xs font-black text-yellow-700 dark:text-yellow-400">{Number(profile.averageRating).toFixed(1)}</span>
                        </div>
                      )}
                    </div>
                    <p className="text-slate-500 dark:text-slate-400 text-sm">{displayUser?.email}</p>
                  </div>
                  <div className="flex items-center gap-2 sm:ml-auto flex-wrap">
                    {/* Availability badge */}
                    <span className={`flex items-center gap-1.5 px-3 py-1 rounded-xl text-xs font-bold ${avail.text} bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700`}>
                      <span className={`w-2 h-2 rounded-full ${avail.color}`}></span>
                      {avail.label}
                    </span>
                    {/* Role badge */}
                    <span className="px-3 py-1 bg-blue-600 text-white rounded-xl text-xs font-bold uppercase">{displayUser?.role}</span>
                  </div>
                </div>

                {/* Location + Rate */}
                {(profile?.location || profile?.rateHourly) && (
                  <div className="flex items-center gap-4 mt-2 text-sm text-slate-500 dark:text-slate-400">
                    {profile?.location && (
                      <span className="flex items-center gap-1"><MapPin size={13} /> {profile.location}</span>
                    )}
                    {profile?.rateHourly && (
                      <span className="flex items-center gap-1">
                        <DollarSign size={13} /> {parseFloat(profile.rateHourly).toLocaleString()} {profile.currency || 'USD'}/giờ
                      </span>
                    )}
                  </div>
                )}

                {/* Skills preview */}
                {profile?.skills?.length > 0 && (
                  <div className="flex flex-wrap gap-1.5 mt-3">
                    {profile.skills.slice(0, 6).map(skill => (
                      <span key={skill} className="px-2.5 py-0.5 bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-300 text-xs font-bold rounded-lg border border-slate-200 dark:border-slate-700">{skill}</span>
                    ))}
                    {profile.skills.length > 6 && <span className="px-2.5 py-0.5 text-slate-400 text-xs font-medium">+{profile.skills.length - 6} kỹ năng</span>}
                  </div>
                )}
              </div>
            </div>

            {/* Bio snippet */}
            {profile?.bio && (
              <p className="text-slate-600 dark:text-slate-400 text-sm leading-relaxed border-t border-slate-100 dark:border-slate-800 pt-5">
                {profile.bio}
              </p>
            )}
          </div>
        </div>

        {/* Stats Row */}
        <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
          {displayUser?.role === 'freelancer' ? (
            <>
              <StatCard icon={<TrendingUp size={20} />} label="Tỷ lệ thành công" value={`${stats.successRate || 0}%`} sub="hợp đồng / đề xuất" color="blue" />
              <StatCard icon={<DollarSign size={20} />} label="Thu nhập dự tính" value={`$${Number(stats.earningsEstimated || 0).toLocaleString()}`} sub="từ các hợp đồng" color="green" />
              <StatCard icon={<Briefcase size={20} />} label="Hợp đồng active" value={stats.activeContracts || 0} sub="đang thực hiện" color="purple" />
              <StatCard icon={<FileText size={20} />} label="Lịch sử Matching" value={stats.matchHistory || 0} sub="proposal + invite" color="orange" />
            </>
          ) : (
            <>
              <StatCard icon={<TrendingUp size={20} />} label="Tỷ lệ tuyển dụng" value={`${stats.hiringRate || 0}%`} sub="job đã có freelancer" color="blue" />
              <StatCard icon={<DollarSign size={20} />} label="Chi phí trung bình" value={`$${Number(stats.avgCost || 0).toLocaleString()}`} sub="mỗi dự án" color="green" />
              <StatCard icon={<Briefcase size={20} />} label="Hợp đồng active" value={stats.activeContracts || 0} sub="đang thực hiện" color="purple" />
              <StatCard icon={<FileText size={20} />} label="Công việc đã đăng" value={stats.jobsPosted || 0} sub="tổng số bài đăng" color="orange" />
            </>
          )}
        </div>

        {/* Experience List Preview */}
        {profile?.experience?.length > 0 && (
          <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-3xl p-8">
            <h3 className="text-lg font-black text-slate-900 dark:text-white mb-6 flex items-center gap-2">
              <BookOpen size={20} className="text-orange-500" /> Kinh nghiệm & Dự án tiêu biểu
            </h3>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              {profile.experience.map((exp, idx) => (
                <div key={idx} className="group p-5 bg-slate-50 dark:bg-slate-800/50 border border-slate-100 dark:border-slate-800 rounded-2xl hover:border-orange-500/30 transition-all">
                  <h4 className="font-bold text-slate-900 dark:text-white mb-2 group-hover:text-orange-500 transition-colors">{exp.title}</h4>
                  <p className="text-xs text-slate-500 dark:text-slate-400 leading-relaxed whitespace-pre-wrap">{exp.description}</p>
                </div>
              ))}
            </div>
          </div>
        )}

        {/* Portfolio Preview */}
        {profile?.portfolioLinks?.length > 0 && (
          <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-3xl p-8">
            <h3 className="text-lg font-black text-slate-900 dark:text-white mb-6 flex items-center gap-2">
              <Globe size={20} className="text-teal-500" /> Portfolio & Liên kết
            </h3>
            <div className="flex flex-wrap gap-3">
                {profile.portfolioLinks.map((url, idx) => {
                  let hostname = 'Link';
                  try {
                    hostname = new URL(url).hostname;
                  } catch (e) {}
                  return (
                    <a key={idx} href={url} target="_blank" rel="noopener noreferrer" 
                      className="flex items-center gap-2 px-4 py-2 bg-slate-50 dark:bg-slate-800 border border-slate-100 dark:border-slate-800 rounded-xl text-sm text-blue-600 hover:text-blue-700 hover:border-blue-200 transition-all">
                      <Link2 size={14} /> {hostname}
                    </a>
                  );
                })}
            </div>
          </div>
        )}

        {/* Tabs / Profile View */}
        <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl overflow-hidden">
          {isMyProfile ? (
            <>
              <div className="flex border-b border-slate-100 dark:border-slate-800 px-6">
                {tabs.map(tab => (
                  <button key={tab.id} onClick={() => setActiveTab(tab.id)}
                    className={`flex items-center gap-2 px-4 py-4 text-sm font-bold transition-all relative ${
                      activeTab === tab.id
                        ? 'text-blue-600 dark:text-blue-400'
                        : 'text-slate-400 hover:text-slate-600 dark:hover:text-slate-300'
                    }`}>
                    {tab.icon} {tab.label}
                    {activeTab === tab.id && <div className="absolute bottom-0 left-0 w-full h-0.5 bg-blue-600 rounded-t-full"></div>}
                  </button>
                ))}
              </div>

              <div className="p-6 animate-in fade-in duration-200">
                {activeTab === 'edit' ? <ProfileForm /> : <CertificateList />}
              </div>
            </>
          ) : (
            <div className="p-8 space-y-6">
               <h3 className="text-xl font-black text-slate-900 dark:text-white flex items-center gap-2">
                 <ShieldCheck size={20} className="text-blue-600" /> Thông tin xác thực & Chứng chỉ
               </h3>
               <CertificateList viewOnly={true} profileId={id} />
               {!profile?.certificates?.length && (
                  <p className="text-slate-400 text-sm italic">Người dùng chưa cập nhật chứng chỉ.</p>
               )}
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

export default ProfilePage;
