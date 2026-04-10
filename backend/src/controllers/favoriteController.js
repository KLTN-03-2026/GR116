const Favorite = require('../models/Favorite');
const Job = require('../models/Job');
const User = require('../models/User');
const Profile = require('../models/Profile');

const toggleFavorite = async (req, res) => {
  try {
    const { targetId, type } = req.body;
    const existing = await Favorite.findOne({
      where: { userId: req.user.id, targetId, type }
    });

    if (existing) {
      await existing.destroy();
      return res.json({ message: 'Đã xóa khỏi danh sách yêu thích.', isFavorite: false });
    }

    const favorite = await Favorite.create({
      userId: req.user.id,
      targetId,
      type
    });
    res.json({ message: 'Đã thêm vào danh sách yêu thích.', isFavorite: true });
  } catch (error) {
    res.status(500).json({ message: 'Lỗi hệ thống.' });
  }
};

const getMyFavorites = async (req, res) => {
    try {
        const favorites = await Favorite.findAll({ where: { userId: req.user.id } });
        
        // Enrich data manualy or via associations
        const enriched = await Promise.all(favorites.map(async (fav) => {
            const item = fav.get({ plain: true });
            if (fav.type === 'job') {
                item.job = await Job.findByPk(fav.targetId, {
                  attributes: ['id', 'title', 'budgetMin', 'budgetMax', 'currency', 'location', 'createdAt']
                });
            } else if (fav.type === 'freelancer') {
                item.freelancer = await User.findByPk(fav.targetId, {
                  attributes: ['id', 'fullName', 'avatar'],
                  include: [{ model: Profile, as: 'profile', attributes: ['rateHourly', 'currency', 'location', 'skills'] }]
                });
            }
            return item;
        }));

        res.json(enriched);
    } catch (error) {
        console.error('Get Favorites Error:', error);
        res.status(500).json({ message: 'Lỗi hệ thống.' });
    }
};

module.exports = { toggleFavorite, getMyFavorites };
