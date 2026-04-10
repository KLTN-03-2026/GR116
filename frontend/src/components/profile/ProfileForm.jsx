import React, { useState, useEffect } from 'react';
import api from '../../services/api';
import { toast } from 'react-hot-toast';
import {
  Save, MapPin, DollarSign, User, Award, BookOpen, Clock,
  CheckCircle, Plus, X, Globe, Github, Linkedin, Link2, Zap, Trash2, AlertTriangle
} from 'lucide-react';
import { confirmToast } from '../../utils/toast';

const SKILL_SUGGESTIONS = ['React', 'Vue.js', 'Node.js', 'Python', 'TypeScript', 'MongoDB', 'PostgreSQL', 'AWS', 'Docker', 'GraphQL', 'Next.js', 'Tailwind CSS', 'FastAPI', 'Machine Learning'];

const ProfileForm = () => {
  const [formData, setFormData] = useState({
    bio: '',
    skills: [],
    skillInput: '',
    experience: [], // Array of { title, description }
    location: '',
    rateHourly: '',
    currency: 'USD',
    portfolioLinks: [],
    portfolioInput: '',
    availability: 'available',
  });
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    const fetchProfile = async () => {
      try {
        const res = await api.get('/profiles/');
        if (res.data) {
          setFormData(prev => ({
            ...prev,
            bio: res.data.bio || '',
            skills: Array.isArray(res.data.skills) ? res.data.skills : [],
            experience: Array.isArray(res.data.experience) ? res.data.experience : [],
            location: res.data.location || '',
            rateHourly: res.data.rateHourly || '',
            currency: res.data.currency || 'USD',
            portfolioLinks: Array.isArray(res.data.portfolioLinks) ? res.data.portfolioLinks : [],
            availability: res.data.availability || 'available',
          }));
        }
      } catch (err) {
        console.error('Failed to fetch profile');
      }
    };
    fetchProfile();
  }, []);

  const handleChange = (e) => {
    setFormData({ ...formData, [e.target.name]: e.target.value });
  };

  const addSkill = (skill) => {
    const s = skill.trim();
    if (s && !formData.skills.includes(s)) {
      setFormData({ ...formData, skills: [...formData.skills, s], skillInput: '' });
    }
  };

  const removeSkill = (skill) => {
    setFormData({ ...formData, skills: formData.skills.filter(s => s !== skill) });
  };

  const addPortfolio = () => {
    const url = formData.portfolioInput.trim();
    if (url && !formData.portfolioLinks.includes(url)) {
      setFormData({ ...formData, portfolioLinks: [...formData.portfolioLinks, url], portfolioInput: '' });
    }
  };
  const removePortfolio = (url) => {
    setFormData({ ...formData, portfolioLinks: formData.portfolioLinks.filter(u => u !== url) });
  };

  const addExperience = () => {
    setFormData({ 
      ...formData, 
      experience: [...formData.experience, { title: '', description: '' }] 
    });
  };

  const updateExperience = (index, field, value) => {
    const newExp = [...formData.experience];
    newExp[index][field] = value;
    setFormData({ ...formData, experience: newExp });
  };

  const removeExperience = (index) => {
    setFormData({ 
      ...formData, 
      experience: formData.experience.filter((_, i) => i !== index) 
    });
  };

  const handleDeleteProfile = () => {
    confirmToast(
      'Xóa hồ sơ cá nhân',
      'Hành động này sẽ xóa toàn bộ thông tin hồ sơ của bạn. Bạn có chắc chắn muốn tiếp tục? (Tài khoản đăng nhập vẫn được giữ nguyên)',
      async () => {
        try {
          await api.delete('/profiles/');
          toast.success('Đã xóa hồ sơ thành công.');
          window.location.reload();
        } catch (err) {
          toast.error('Lỗi khi xóa hồ sơ.');
        }
      }
    );
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    try {
      await api.put('/profiles/', {
        bio: formData.bio,
        skills: formData.skills,
        experience: formData.experience,
        location: formData.location,
        rateHourly: parseFloat(formData.rateHourly) || 0,
        currency: formData.currency,
        portfolioLinks: formData.portfolioLinks,
        availability: formData.availability,
      });
      toast.success('Cập nhật hồ sơ thành công!');
    } catch (err) {
      toast.error('Lỗi khi cập nhật. Vui lòng thử lại.');
    } finally {
      setLoading(false);
    }
  };

  const availabilityOptions = [
    { value: 'available', label: 'Sẵn sàng nhận việc', color: 'bg-green-500' },
    { value: 'busy', label: 'Đang bận', color: 'bg-yellow-500' },
    { value: 'unavailable', label: 'Không nhận việc', color: 'bg-red-500' },
  ];

  return (
    <form onSubmit={handleSubmit} className="space-y-6 animate-in fade-in duration-300">
      {/* Availability + Rate Row */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        {/* Availability */}
        <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl p-6">
          <h3 className="text-sm font-bold text-slate-900 dark:text-white mb-4 flex items-center gap-2">
            <Zap size={16} className="text-green-500" /> Trạng thái làm việc
          </h3>
          <div className="space-y-2">
            {availabilityOptions.map(opt => (
              <label key={opt.value} className="flex items-center gap-3 cursor-pointer group">
                <input
                  type="radio"
                  name="availability"
                  value={opt.value}
                  checked={formData.availability === opt.value}
                  onChange={handleChange}
                  className="sr-only"
                />
                <div className={`w-4 h-4 rounded-full border-2 flex items-center justify-center transition-all ${formData.availability === opt.value ? `border-blue-600 bg-blue-600` : 'border-slate-300 dark:border-slate-700'}`}>
                  {formData.availability === opt.value && <div className="w-1.5 h-1.5 rounded-full bg-white"></div>}
                </div>
                <div className="flex items-center gap-2">
                  <span className={`w-2 h-2 rounded-full ${opt.color}`}></span>
                  <span className="text-sm font-medium text-slate-700 dark:text-slate-300 group-hover:text-blue-600 transition-colors">{opt.label}</span>
                </div>
              </label>
            ))}
          </div>
        </div>

        {/* Rate + Location */}
        <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl p-6 space-y-4">
          <h3 className="text-sm font-bold text-slate-900 dark:text-white mb-2 flex items-center gap-2">
            <DollarSign size={16} className="text-blue-500" /> Thông tin cơ bản
          </h3>
          <div className="flex gap-2">
            <div className="relative flex-1">
              <DollarSign size={14} className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" />
              <input type="number" name="rateHourly" placeholder="Mức giá"
                className="w-full pl-9 pr-4 py-2.5 bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-xl text-slate-900 dark:text-white placeholder-slate-400 focus:ring-2 focus:ring-blue-600 outline-none text-sm"
                value={formData.rateHourly} onChange={handleChange} />
            </div>
            <select 
              name="currency" 
              value={formData.currency} 
              onChange={handleChange}
              className="px-3 py-2.5 bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-xl text-slate-900 dark:text-white outline-none focus:ring-2 focus:ring-blue-600 text-sm font-bold"
            >
              <option value="USD">USD</option>
              <option value="VND">VND</option>
            </select>
          </div>
          <div className="relative">
            <MapPin size={14} className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" />
            <input type="text" name="location" placeholder="Vị trí (VD: Hà Nội, Việt Nam)"
              className="w-full pl-9 pr-4 py-2.5 bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-xl text-slate-900 dark:text-white placeholder-slate-400 focus:ring-2 focus:ring-blue-600 outline-none text-sm"
              value={formData.location} onChange={handleChange} />
          </div>
        </div>
      </div>

      {/* Bio */}
      <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl p-6">
        <h3 className="text-sm font-bold text-slate-900 dark:text-white mb-4 flex items-center gap-2">
          <User size={16} className="text-blue-500" /> Giới thiệu bản thân
        </h3>
        <textarea name="bio" rows={4}
          placeholder="Mô tả ngắn gọn về bản thân, chuyên môn và điểm mạnh của bạn. Đây là phần đầu tiên client nhìn thấy."
          className="w-full p-4 bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-xl text-slate-900 dark:text-white placeholder-slate-400 focus:ring-2 focus:ring-blue-600 outline-none resize-none text-sm leading-relaxed"
          value={formData.bio} onChange={handleChange} />
        <p className="text-xs text-slate-400 mt-2 text-right">{formData.bio.length}/500 ký tự</p>
      </div>

      {/* Skills */}
      <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl p-6">
        <h3 className="text-sm font-bold text-slate-900 dark:text-white mb-4 flex items-center gap-2">
          <Award size={16} className="text-purple-500" /> Kỹ năng chuyên môn
        </h3>
        <div className="flex gap-2 mb-3">
          <input type="text" name="skillInput" value={formData.skillInput}
            placeholder="Thêm kỹ năng..."
            onChange={handleChange}
            onKeyDown={(e) => { if (e.key === 'Enter') { e.preventDefault(); addSkill(formData.skillInput); } }}
            className="flex-1 px-4 py-2.5 bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-xl text-slate-900 dark:text-white placeholder-slate-400 focus:ring-2 focus:ring-blue-600 outline-none text-sm"
          />
          <button type="button" onClick={() => addSkill(formData.skillInput)}
            className="px-4 py-2.5 bg-blue-600 text-white rounded-xl font-bold text-sm hover:bg-blue-700 transition-all flex items-center gap-1">
            <Plus size={14} /> Thêm
          </button>
        </div>

        {/* Skill tags */}
        <div className="flex flex-wrap gap-2 mb-4">
          {formData.skills.map(skill => (
            <span key={skill} className="flex items-center gap-1 px-3 py-1 bg-blue-50 dark:bg-blue-900/30 border border-blue-200 dark:border-blue-800 text-blue-700 dark:text-blue-300 rounded-xl text-xs font-bold">
              {skill}
              <button type="button" onClick={() => removeSkill(skill)} className="text-blue-400 hover:text-red-500 transition-colors">
                <X size={12} />
              </button>
            </span>
          ))}
          {formData.skills.length === 0 && <p className="text-xs text-slate-400 italic">Chưa có kỹ năng nào được thêm</p>}
        </div>

        {/* Suggestions */}
        <div>
          <p className="text-xs text-slate-400 font-medium mb-2">Gợi ý phổ biến:</p>
          <div className="flex flex-wrap gap-1.5">
            {SKILL_SUGGESTIONS.filter(s => !formData.skills.includes(s)).map(s => (
              <button key={s} type="button" onClick={() => addSkill(s)}
                className="px-2.5 py-1 bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-lg text-xs font-medium text-slate-600 dark:text-slate-400 hover:border-blue-400 hover:text-blue-600 transition-all">
                + {s}
              </button>
            ))}
          </div>
        </div>
      </div>

      {/* Experience List */}
      <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl p-6">
        <div className="flex items-center justify-between mb-4">
          <h3 className="text-sm font-bold text-slate-900 dark:text-white flex items-center gap-2">
            <BookOpen size={16} className="text-orange-500" /> Kinh nghiệm & Dự án tiêu biểu
          </h3>
          <button 
            type="button" 
            onClick={addExperience}
            className="flex items-center gap-1 text-xs font-bold text-blue-600 hover:text-blue-700 transition-colors"
          >
            <Plus size={14} /> Thêm dự án
          </button>
        </div>
        
        <div className="space-y-4">
          {formData.experience.map((exp, idx) => (
            <div key={idx} className="p-4 bg-slate-50 dark:bg-slate-800 rounded-2xl border border-slate-100 dark:border-slate-700 relative group">
              <button 
                type="button" 
                onClick={() => removeExperience(idx)}
                className="absolute top-4 right-4 p-1.5 text-slate-400 hover:text-red-500 opacity-0 group-hover:opacity-100 transition-all"
              >
                <X size={14} />
              </button>
              <div className="space-y-3">
                <input 
                  type="text" 
                  placeholder="Tên dự án hoặc Công ty"
                  value={exp.title}
                  onChange={(e) => updateExperience(idx, 'title', e.target.value)}
                  className="w-full bg-transparent border-b border-slate-200 dark:border-slate-700 py-1 text-sm font-bold text-slate-900 dark:text-white focus:border-blue-600 outline-none transition-colors"
                />
                <textarea 
                  rows={2}
                  placeholder="Mô tả ngắn gọn về vai trò và kết quả của bạn..."
                  value={exp.description}
                  onChange={(e) => updateExperience(idx, 'description', e.target.value)}
                  className="w-full bg-transparent text-xs text-slate-600 dark:text-slate-400 focus:ring-0 outline-none resize-none leading-relaxed"
                />
              </div>
            </div>
          ))}
          {formData.experience.length === 0 && (
            <div className="text-center py-6 border-2 border-dashed border-slate-200 dark:border-slate-800 rounded-2xl">
              <p className="text-xs text-slate-400 italic">Chưa có dự án nào được thêm. Hãy thêm để làm nổi bật hồ sơ của bạn!</p>
            </div>
          )}
        </div>
      </div>

      {/* Portfolio Links */}
      <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl p-6">
        <h3 className="text-sm font-bold text-slate-900 dark:text-white mb-4 flex items-center gap-2">
          <Link2 size={16} className="text-teal-500" /> Portfolio / Liên kết
        </h3>
        <div className="flex gap-2 mb-4">
          <input type="url" name="portfolioInput" value={formData.portfolioInput}
            placeholder="https://github.com/username hoặc https://portfolio.com"
            onChange={handleChange}
            onKeyDown={(e) => { if (e.key === 'Enter') { e.preventDefault(); addPortfolio(); } }}
            className="flex-1 px-4 py-2.5 bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-xl text-slate-900 dark:text-white placeholder-slate-400 focus:ring-2 focus:ring-blue-600 outline-none text-sm"
          />
          <button type="button" onClick={addPortfolio}
            className="px-4 py-2.5 bg-teal-600 text-white rounded-xl font-bold text-sm hover:bg-teal-700 transition-all flex items-center gap-1">
            <Plus size={14} /> Thêm
          </button>
        </div>
        <div className="space-y-2">
          {formData.portfolioLinks.map((url, idx) => (
            <div key={idx} className="flex items-center gap-3 p-3 bg-slate-50 dark:bg-slate-800 rounded-xl border border-slate-100 dark:border-slate-700">
              <Globe size={14} className="text-slate-400 flex-shrink-0" />
              <a href={url} target="_blank" rel="noopener noreferrer"
                className="flex-1 text-sm text-blue-600 hover:underline font-medium truncate">{url}</a>
              <button type="button" onClick={() => removePortfolio(url)} className="text-slate-400 hover:text-red-500 transition-colors">
                <X size={14} />
              </button>
            </div>
          ))}
          {formData.portfolioLinks.length === 0 && <p className="text-xs text-slate-400 italic">Chưa có liên kết nào</p>}
        </div>
      </div>

      {/* Submit & Delete */}
      <div className="flex flex-col sm:flex-row gap-4 pt-4">
        <button type="submit" disabled={loading}
          className="flex-1 py-3.5 bg-blue-600 text-white rounded-2xl font-bold hover:bg-blue-700 active:scale-95 transition-all flex items-center justify-center gap-2 disabled:opacity-70 text-sm">
          {loading
            ? <div className="w-5 h-5 border-2 border-white border-t-transparent rounded-full animate-spin"></div>
            : <><Save size={18} /> Lưu hồ sơ</>}
        </button>
        
        <button 
          type="button" 
          onClick={handleDeleteProfile}
          className="px-6 py-3.5 bg-slate-100 dark:bg-slate-800 text-slate-500 hover:text-red-500 hover:bg-red-50 dark:hover:bg-red-900/20 rounded-2xl font-bold transition-all flex items-center justify-center gap-2 text-sm"
        >
          <Trash2 size={18} /> Xóa hồ sơ
        </button>
      </div>
    </form>
  );
};

export default ProfileForm;
