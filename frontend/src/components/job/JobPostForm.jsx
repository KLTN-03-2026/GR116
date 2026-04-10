import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { toast } from 'react-hot-toast';
import { Plus, X, DollarSign, MapPin, Clock, Zap, Briefcase } from 'lucide-react';
import api from '../../services/api';

const SKILL_SUGGESTIONS = ['React', 'Node.js', 'Python', 'TypeScript', 'Tailwind CSS', 'Next.js', 'PostgreSQL', 'AWS', 'Docker', 'GraphQL', 'FastAPI', 'Machine Learning'];

const JobPostForm = () => {
  const [formData, setFormData] = useState({
    title: '',
    description: '',
    requiredSkills: [],
    skillInput: '',
    budgetMin: '',
    budgetMax: '',
    currency: 'USD',
    deadline: '',
    location: 'Remote',
    skillLevel: 'intermediate',
    duration: 'medium',
    paymentType: 'fixed'
  });
  const [loading, setLoading] = useState(false);
  const navigate = useNavigate();

  const handleChange = (e) => {
    setFormData({ ...formData, [e.target.name]: e.target.value });
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    try {
      await api.post('/jobs', {
        ...formData,
        requiredSkills: formData.requiredSkills,
        budgetMin: parseFloat(formData.budgetMin),
        budgetMax: parseFloat(formData.budgetMax)
      });
      toast.success('Đăng tin thành công!');
      navigate('/jobs');
    } catch (err) {
      console.error('Job Post Error:', err.response?.data);
      const errorMsg = err.response?.data?.errors 
        ? err.response.data.errors.map(e => Object.values(e)[0]).join(', ')
        : (err.response?.data?.message || 'Lỗi khi đăng tin. Vui lòng kiểm tra lại dữ liệu.');
      toast.error(errorMsg);
    } finally {
      setLoading(false);
    }
  };
  const addSkill = (skill) => {
    const s = skill.trim();
    if (s && !formData.requiredSkills.includes(s)) {
      setFormData({ 
        ...formData, 
        requiredSkills: [...formData.requiredSkills, s], 
        skillInput: '' 
      });
    }
  };

  const removeSkill = (skill) => {
    setFormData({ 
      ...formData, 
      requiredSkills: formData.requiredSkills.filter(s => s !== skill) 
    });
  };

  return (
    <div className="max-w-4xl mx-auto pb-20 font-inter">
      <div className="mb-10 text-center">
        <h1 className="text-4xl font-black text-slate-900 dark:text-white tracking-tight mb-2">Đăng tuyển công việc</h1>
        <p className="text-slate-500 max-w-lg mx-auto">Mô tả chi tiết dự án của bạn để AI có thể giúp kết nối với những Freelancer phù hợp nhất.</p>
      </div>

      <form onSubmit={handleSubmit} className="space-y-8">
        {/* Section: Basic Info */}
        <div className="card-clean p-8 space-y-6">
          <div className="flex items-center gap-2 mb-2">
            <div className="w-1.5 h-6 bg-blue-600 rounded-full"></div>
            <h3 className="font-bold text-lg text-slate-900 dark:text-white uppercase tracking-wider text-sm">Thông tin cơ bản</h3>
          </div>

          <div className="space-y-6">
            <div>
              <label className="block text-xs font-bold text-slate-500 uppercase tracking-widest mb-2">Tiêu đề dự án</label>
              <input
                type="text"
                name="title"
                required
                className="w-full px-5 py-3 bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-800 rounded-xl focus:border-blue-500 outline-none transition-all dark:text-white text-lg font-bold"
                placeholder="Ví dụ: React Developer cho dự án E-commerce"
                value={formData.title}
                onChange={handleChange}
              />
            </div>

            <div>
              <label className="block text-xs font-bold text-slate-500 uppercase tracking-widest mb-2">Mô tả dự án</label>
              <textarea
                name="description"
                required
                rows="8"
                className="w-full px-5 py-3 bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-800 rounded-xl focus:border-blue-500 outline-none transition-all dark:text-white text-base leading-relaxed"
                placeholder="Mô tả các yêu cầu, trách nhiệm, phạm vi công việc..."
                value={formData.description}
                onChange={handleChange}
              ></textarea>
            </div>
          </div>
        </div>

        {/* Section: Project Details */}
        <div className="card-clean p-8 space-y-8">
          <div className="flex items-center gap-2 mb-2">
            <div className="w-1.5 h-6 bg-green-500 rounded-full"></div>
            <h3 className="font-bold text-lg text-slate-900 dark:text-white uppercase tracking-wider text-sm">Chi tiết & Phân loại</h3>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-x-10 gap-y-8">
            {/* Skills Tag Input */}
            <div className="space-y-3">
              <label className="block text-xs font-bold text-slate-500 uppercase tracking-widest">Kỹ năng yêu cầu</label>
              <div className="flex gap-2">
                <input
                  type="text"
                  name="skillInput"
                  className="flex-1 px-4 py-2.5 bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-800 rounded-xl focus:border-blue-500 outline-none transition-all dark:text-white text-sm"
                  placeholder="Thêm kỹ năng (VD: React)..."
                  value={formData.skillInput}
                  onChange={handleChange}
                  onKeyDown={(e) => {
                    if (e.key === 'Enter') {
                      e.preventDefault();
                      addSkill(formData.skillInput);
                    }
                  }}
                />
                <button
                  type="button"
                  onClick={() => addSkill(formData.skillInput)}
                  className="px-4 bg-slate-100 dark:bg-slate-900 text-slate-600 dark:text-slate-400 rounded-xl hover:bg-blue-600 hover:text-white transition-all"
                >
                  <Plus size={18} />
                </button>
              </div>
              
              <div className="flex flex-wrap gap-2">
                {formData.requiredSkills.map(skill => (
                  <span key={skill} className="flex items-center gap-1.5 px-3 py-1.5 bg-blue-50 dark:bg-blue-900/30 border border-blue-200 dark:border-blue-800 text-blue-700 dark:text-blue-300 rounded-xl text-xs font-bold">
                    {skill}
                    <button type="button" onClick={() => removeSkill(skill)} className="hover:text-red-500 transition-colors">
                      <X size={12} />
                    </button>
                  </span>
                ))}
              </div>

              <div className="flex flex-wrap gap-1.5">
                {SKILL_SUGGESTIONS.filter(s => !formData.requiredSkills.includes(s)).slice(0, 8).map(s => (
                  <button 
                    key={s} 
                    type="button" 
                    onClick={() => addSkill(s)}
                    className="px-2.5 py-1 text-[10px] font-bold text-slate-400 bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-800 rounded-lg hover:border-blue-500 hover:text-blue-600 transition-all"
                  >
                    + {s}
                  </button>
                ))}
              </div>
            </div>

            <div className="space-y-1.5">
              <label className="text-xs font-bold text-slate-500 uppercase tracking-widest">Trình độ yêu cầu</label>
              <select
                name="skillLevel"
                className="w-full px-4 py-2.5 bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-800 rounded-xl focus:border-blue-500 outline-none transition-all dark:text-white text-sm"
                value={formData.skillLevel}
                onChange={handleChange}
              >
                <option value="entry">Entry Level (Cơ bản)</option>
                <option value="intermediate">Intermediate (Trung cấp)</option>
                <option value="expert">Expert (Chuyên gia)</option>
              </select>
            </div>

            <div className="space-y-1.5">
              <label className="text-xs font-bold text-slate-500 uppercase tracking-widest">Thời hạn dự án</label>
              <select
                name="duration"
                className="w-full px-4 py-2.5 bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-800 rounded-xl focus:border-blue-500 outline-none transition-all dark:text-white text-sm"
                value={formData.duration}
                onChange={handleChange}
              >
                <option value="short">Short-term (Dưới 1 tháng)</option>
                <option value="medium">Medium-term (1 đến 3 tháng)</option>
                <option value="long">Long-term (Trên 3 tháng)</option>
              </select>
            </div>

            <div className="space-y-1.5">
              <label className="text-xs font-bold text-slate-500 uppercase tracking-widest">Hình thức thanh toán</label>
              <select
                name="paymentType"
                className="w-full px-4 py-2.5 bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-800 rounded-xl focus:border-blue-500 outline-none transition-all dark:text-white text-sm"
                value={formData.paymentType}
                onChange={handleChange}
              >
                <option value="fixed">Gói cố định (Fixed Price)</option>
                <option value="hourly">Trả theo giờ (Hourly Rate)</option>
              </select>
            </div>

            <div className="space-y-1.5">
              <label className="text-xs font-bold text-slate-500 uppercase tracking-widest">Khoảng ngân sách</label>
              <div className="flex gap-2">
                <div className="relative flex-1">
                  <span className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400 text-xs font-bold">MIN</span>
                  <input
                    type="number"
                    name="budgetMin"
                    required
                    className="w-full pl-12 pr-4 py-2.5 bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-800 rounded-xl focus:border-blue-500 outline-none transition-all dark:text-white text-sm"
                    value={formData.budgetMin}
                    onChange={handleChange}
                  />
                </div>
                <div className="relative flex-1">
                  <span className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400 text-xs font-bold">MAX</span>
                  <input
                    type="number"
                    name="budgetMax"
                    required
                    className="w-full pl-12 pr-4 py-2.5 bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-800 rounded-xl focus:border-blue-500 outline-none transition-all dark:text-white text-sm"
                    value={formData.budgetMax}
                    onChange={handleChange}
                  />
                </div>
                <select 
                  name="currency" 
                  value={formData.currency} 
                  onChange={handleChange}
                  className="px-3 py-2.5 bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-800 rounded-xl text-slate-900 dark:text-white outline-none focus:ring-2 focus:ring-blue-600 text-sm font-bold"
                >
                  <option value="USD">USD</option>
                  <option value="VND">VND</option>
                </select>
              </div>
            </div>

            <div className="space-y-1.5">
              <label className="text-xs font-bold text-slate-500 uppercase tracking-widest">Địa điểm làm việc</label>
              <div className="relative">
                <MapPin size={14} className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" />
                <input
                  type="text"
                  name="location"
                  required
                  className="w-full pl-9 pr-4 py-2.5 bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-800 rounded-xl focus:border-blue-500 outline-none transition-all dark:text-white text-sm"
                  placeholder="Ví dụ: Remote hoặc Hà Nội, Việt Nam"
                  value={formData.location}
                  onChange={handleChange}
                />
              </div>
            </div>

            <div className="space-y-1.5">
              <label className="text-xs font-bold text-slate-500 uppercase tracking-widest">Hạn chót ứng tuyển</label>
              <input
                type="date"
                name="deadline"
                required
                className="w-full px-4 py-2.5 bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-800 rounded-xl focus:border-blue-500 outline-none transition-all dark:text-white text-sm"
                value={formData.deadline}
                onChange={handleChange}
              />
            </div>
          </div>
        </div>

        <div className="flex justify-end pt-6">
          <button
            type="submit"
            disabled={loading}
            className="px-10 py-4 bg-blue-600 text-white rounded-2xl font-bold hover:bg-blue-700 active:scale-95 transition-all shadow-xl shadow-blue-500/20 disabled:opacity-50"
          >
            {loading ? (
              <div className="w-6 h-6 border-4 border-white border-t-transparent rounded-full animate-spin"></div>
            ) : (
              'Đăng tin tuyển dụng ngay'
            )}
          </button>
        </div>
      </form>
    </div>
  );
};


export default JobPostForm;

