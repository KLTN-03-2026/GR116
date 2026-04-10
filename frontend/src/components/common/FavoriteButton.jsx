import React, { useState, useEffect } from 'react';
import { Star } from 'lucide-react';
import api from '../../services/api';
import { toast } from 'react-hot-toast';

const FavoriteButton = ({ targetId, type, initialIsFavorite = false, className = '' }) => {
  const [isFavorite, setIsFavorite] = useState(initialIsFavorite);
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    setIsFavorite(initialIsFavorite);
  }, [initialIsFavorite]);

  const toggleFavorite = async (e) => {
    e.preventDefault();
    e.stopPropagation();
    
    setLoading(true);
    try {
      const res = await api.post('/favorites/toggle', { targetId, type });
      setIsFavorite(res.data.isFavorite);
      toast.success(res.data.message);
    } catch (err) {
      console.error('Toggle Favorite Error:', err);
      toast.error('Không thể thực hiện yêu cầu.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <button
      onClick={toggleFavorite}
      disabled={loading}
      className={`p-2 rounded-xl transition-all duration-300 ${
        isFavorite 
          ? 'bg-yellow-50 dark:bg-yellow-900/20 text-yellow-500 border border-yellow-200 dark:border-yellow-900/30' 
          : 'bg-white dark:bg-slate-900 text-slate-400 border border-slate-200 dark:border-slate-800 hover:border-yellow-200 dark:hover:border-yellow-900/30 hover:text-yellow-500'
      } ${className} ${loading ? 'opacity-50 cursor-not-allowed' : ''}`}
      title={isFavorite ? 'Xóa khỏi yêu thích' : 'Thêm vào yêu thích'}
    >
      <Star size={18} className={isFavorite ? 'fill-yellow-500' : ''} />
    </button>
  );
};

export default FavoriteButton;
