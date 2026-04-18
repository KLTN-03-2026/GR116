import React, { useState, useEffect } from 'react';
import api from '../../services/api';
import { TrendingUp, DollarSign, BarChart3, AlertCircle, Info, BrainCircuit } from 'lucide-react';
import ReactMarkdown from 'react-markdown';

const MarketAnalysis = () => {
    const [data, setData] = useState(null);
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        const fetchAnalysis = async () => {
            try {
                const res = await api.get('/admin/market-analysis');
                setData(res.data);
            } catch (err) {
                console.error(err);
            } finally {
                setLoading(false);
            }
        };
        fetchAnalysis();
    }, []);

    if (loading) return (
        <div className="py-20 flex justify-center">
            <div className="w-8 h-8 border-4 border-blue-600 border-t-transparent rounded-full animate-spin" />
        </div>
    );

    if (!data) return null;

    return (
        <div className="space-y-8 animate-in fade-in slide-in-from-bottom-4 duration-700">
            <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
                {/* Skills Demand Table */}
                <div className="bg-slate-900/50 border border-slate-800 rounded-2xl p-6 backdrop-blur-sm">
                    <h4 className="text-white font-bold mb-6 flex items-center gap-2">
                        <BarChart3 size={18} className="text-blue-500" /> Nhu cầu kỹ năng (Top Demand)
                    </h4>
                    <div className="space-y-4">
                        {data.topSkills.map((skill, idx) => (
                            <div key={idx} className="space-y-1.5">
                                <div className="flex justify-between text-xs font-bold uppercase tracking-wider">
                                    <span className="text-slate-400">{skill.name}</span>
                                    <span className="text-blue-500">{skill.count} Jobs</span>
                                </div>
                                <div className="h-1.5 bg-slate-800 rounded-full overflow-hidden">
                                    <div 
                                        className="h-full bg-blue-600 rounded-full transition-all duration-1000" 
                                        style={{ width: `${(skill.count / data.topSkills[0].count) * 100}%` }}
                                    />
                                </div>
                            </div>
                        ))}
                    </div>
                </div>

                {/* Market Summary */}
                <div className="flex flex-col gap-6">
                    <div className="bg-gradient-to-br from-blue-600 to-indigo-700 p-6 rounded-2xl shadow-lg shadow-blue-500/10">
                        <div className="flex items-center gap-4">
                            <div className="bg-white/10 p-3 rounded-xl backdrop-blur-md">
                                <DollarSign className="text-white" size={24} />
                            </div>
                            <div>
                                <p className="text-blue-100 text-[10px] font-bold uppercase tracking-widest mb-1">Budget Trung bình</p>
                                <h4 className="text-3xl font-black text-white">{Number(data.avgBudget).toLocaleString()} $</h4>
                            </div>
                        </div>
                    </div>

                    <div className="bg-slate-900/50 border border-slate-800 p-6 rounded-2xl">
                        <div className="flex items-center gap-4 mb-4">
                            <div className="bg-orange-500/10 p-2.5 rounded-xl text-orange-500">
                                <TrendingUp size={20} />
                            </div>
                            <div>
                                <p className="text-slate-500 text-[10px] font-bold uppercase tracking-widest">Tổng công việc</p>
                                <h4 className="text-xl font-black text-white">{data.totalActiveJobs} tin đang mở</h4>
                            </div>
                        </div>
                    </div>
                </div>
            </div>

            {/* AI Insights Section */}
            <div className="bg-slate-900 border-2 border-slate-800 rounded-[32px] p-8 relative overflow-hidden group">
                {/* Decoration */}
                <div className="absolute top-0 right-0 w-64 h-64 bg-blue-600/5 rounded-full blur-3xl -mr-32 -mt-32 group-hover:bg-blue-600/10 transition-colors" />
                
                <div className="relative z-10">
                    <div className="flex items-center gap-3 mb-6">
                        <div className="p-3 bg-blue-600 rounded-2xl shadow-lg shadow-blue-600/20 text-white">
                            <BrainCircuit size={24} />
                        </div>
                        <div>
                            <h4 className="text-xl font-black text-white tracking-tight">AI Market Intelligence</h4>
                            <p className="text-xs text-slate-500 font-bold uppercase tracking-widest">Dự báo và Phân tích chuyên sâu</p>
                        </div>
                    </div>

                    <div className="prose prose-invert prose-slate max-w-none text-slate-300 font-medium leading-relaxed">
                        <ReactMarkdown>
                            {data.aiPrediction}
                        </ReactMarkdown>
                    </div>

                    <div className="mt-8 flex items-center gap-2 text-xs font-bold text-slate-500 bg-slate-800/50 w-fit px-4 py-2 rounded-xl border border-slate-700/50">
                        <Info size={14} className="text-blue-500" />
                        Bản tin được cập nhật tự động dựa trên biến động dữ liệu thực tế.
                    </div>
                </div>
            </div>
        </div>
    );
};

export default MarketAnalysis;
