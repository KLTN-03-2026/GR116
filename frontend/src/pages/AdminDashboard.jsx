import React, { useState, useEffect } from 'react';
import api from '../services/api';
import DashboardAnalytics from '../components/admin/DashboardAnalytics';
import MarketAnalysis from '../components/admin/MarketAnalysis';
import { useNavigate } from 'react-router-dom';
import { Users, Briefcase, CreditCard, Activity, ArrowUpRight, TrendingUp, ChevronRight, Zap, BarChart3 } from 'lucide-react';

const AdminDashboard = () => {
  const navigate = useNavigate();
  const [stats, setStats] = useState(null);
  const [logs, setLogs] = useState([]);
  const [loading, setLoading] = useState(true);
  const [activeTab, setActiveTab] = useState('overview');

  useEffect(() => {
    const fetchData = async () => {
      try {
        const [statsRes, logsRes] = await Promise.all([
          api.get('/admin/stats'),
          api.get('/admin/logs')
        ]);
        setStats(statsRes.data);
        setLogs(logsRes.data.slice(0, 5));
      } catch (err) {
        console.error(err);
      } finally {
        setLoading(false);
      }
    };
    fetchData();
  }, []);

  if (loading) return (
    <div className="flex items-center justify-center min-h-[400px]">
      <div className="w-10 h-10 border-4 border-blue-600 border-t-transparent rounded-full animate-spin" />
    </div>
  );

  const cards = [
    { 
      name: 'Người dùng', 
      value: stats?.totalUsers, 
      subValue: `${stats?.activeUsers || 0} active (24h)`,
      icon: Users, color: 'text-blue-500', bg: 'bg-blue-500/10' 
    },
    { 
      name: 'Lượt Matching', 
      value: stats?.totalMatching, 
      subValue: 'Proposals & Invites',
      icon: Zap, color: 'text-orange-500', bg: 'bg-orange-500/10' 
    },
    { 
      name: 'Hợp đồng', 
      value: stats?.activeContracts, 
      subValue: `Tổng ${stats?.totalContracts || 0}`,
      icon: CreditCard, color: 'text-green-500', bg: 'bg-green-500/10' 
    },
    { 
      name: 'Việc làm', 
      value: stats?.totalJobs, 
      subValue: 'Đã đăng tải',
      icon: Briefcase, color: 'text-purple-500', bg: 'bg-purple-500/10' 
    },
  ];

  return (
    <div className="space-y-10 w-full mx-auto pb-20">
      {/* Welcome Header */}
      <div className="flex flex-col md:flex-row md:items-end justify-between gap-6 border-b border-slate-800 pb-8">
        <div>
          <h1 className="text-4xl font-black text-white tracking-tight">Hệ thống Quản trị</h1>
          <p className="text-slate-500 mt-1 font-medium">Chào mừng trở lại! Đây là tổng quan về nền tảng hôm nay.</p>
        </div>
        
        {/* Navigation Tabs */}
        <div className="bg-slate-900 border border-slate-800 p-1.5 rounded-2xl flex gap-1">
           <button 
             onClick={() => setActiveTab('overview')}
             className={`px-6 py-2.5 rounded-xl text-xs font-black uppercase tracking-widest transition-all ${activeTab === 'overview' ? 'bg-blue-600 text-white shadow-lg shadow-blue-600/20' : 'text-slate-500 hover:text-slate-300'}`}
           >
             Tổng quan
           </button>
           <button 
             onClick={() => setActiveTab('market')}
             className={`px-6 py-2.5 rounded-xl text-xs font-black uppercase tracking-widest transition-all flex items-center gap-2 ${activeTab === 'market' ? 'bg-blue-600 text-white shadow-lg shadow-blue-600/20' : 'text-slate-500 hover:text-slate-300'}`}
           >
             <BarChart3 size={14} /> Thị trường AI
           </button>
        </div>
      </div>
      
      {activeTab === 'overview' ? (
        <div className="space-y-10 animate-in fade-in duration-500">
          {/* Stats Grid */}
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
            {cards.map((card, idx) => (
              <div key={idx} className="bg-slate-900 p-6 rounded-2xl border border-slate-800 transition-all hover:border-slate-700 group relative overflow-hidden shadow-sm">
                 <div className="relative z-10">
                  <div className={`${card.bg} ${card.color} p-2.5 rounded-xl w-fit mb-4`}>
                    <card.icon size={22} />
                  </div>
                  <p className="text-slate-500 text-[10px] font-bold uppercase tracking-widest mb-1">{card.name}</p>
                  <div className="flex items-baseline gap-2">
                    <span className="text-2xl font-black text-white">{card.value ?? 0}</span>
                    <span className="text-slate-400 text-[10px] font-medium italic">
                      {card.subValue}
                    </span>
                  </div>
                </div>
                {/* Subtle background decoration */}
                <div className={`absolute -right-4 -bottom-4 w-20 h-20 ${card.bg} rounded-full blur-3xl opacity-20`} />
              </div>
            ))}
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
            {/* Analytics Chart */}
            <div className="lg:col-span-2 bg-slate-900 border border-slate-800 rounded-2xl p-6">
              <div className="flex items-center justify-between mb-8">
                 <h3 className="font-bold text-white flex items-center gap-2 text-lg">
                  <TrendingUp size={18} className="text-blue-500" /> Biểu đồ phát triển
                </h3>
              </div>
              <DashboardAnalytics />
            </div>

            {/* Recent Activities */}
            <div className="bg-slate-900 border border-slate-800 rounded-2xl p-6 flex flex-col">
              <h3 className="text-lg font-bold text-white mb-6 flex items-center gap-2">
                <Activity className="text-orange-500" size={18} /> Hoạt động mới
              </h3>
              <div className="space-y-6 flex-1">
                {logs.map((log, idx) => (
                  <div key={log.id} className="flex gap-4 relative">
                    {idx !== logs.length - 1 && <div className="absolute left-2.5 top-7 bottom-0 w-px bg-slate-800"></div>}
                    <div className="w-5 h-5 rounded-full bg-slate-800 flex items-center justify-center flex-shrink-0 relative z-10 mt-1">
                      <div className="w-1.5 h-1.5 rounded-full bg-blue-500"></div>
                    </div>
                    <div>
                      <p className="text-sm font-bold text-slate-200">{log.action}</p>
                      <p className="text-xs text-slate-500 mt-0.5 line-clamp-1">{log.details}</p>
                      <p className="text-[10px] text-slate-600 mt-1 font-bold uppercase">
                        {new Date(log.createdAt).toLocaleTimeString('vi-VN')}
                      </p>
                    </div>
                  </div>
                ))}
                {logs.length === 0 && <p className="text-slate-600 text-sm italic py-4">Chưa có hoạt động.</p>}
              </div>
              <button 
                onClick={() => navigate('/admin/logs')}
                className="w-full mt-8 py-3 bg-slate-800 hover:bg-slate-700 text-slate-400 rounded-xl text-xs font-bold transition-all uppercase tracking-widest flex items-center justify-center gap-2 border border-slate-700/50"
              >
                Xem log chi tiết <ChevronRight size={14} />
              </button>
            </div>
          </div>
        </div>
      ) : (
        <MarketAnalysis />
      )}
    </div>
  );
};

export default AdminDashboard;
