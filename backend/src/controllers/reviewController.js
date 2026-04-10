const Review = require('../models/Review');
const Profile = require('../models/Profile');
const Contract = require('../models/Contract');
const { sequelize } = require('../config/database');
const { Op } = require('sequelize');

const createReview = async (req, res) => {
  const t = await sequelize.transaction();
  try {
    const { revieweeId, jobId, rating, comment } = req.body;
    const reviewerId = req.user.id;

    // 1. Check if contract exists and is COMPLETED
    const contract = await Contract.findOne({
      where: {
        jobId,
        status: 'completed',
        [Op.or]: [
          { freelancerId: reviewerId, clientId: revieweeId },
          { clientId: reviewerId, freelancerId: revieweeId }
        ]
      }
    });

    if (!contract) {
      return res.status(403).json({ 
        message: 'Bạn chỉ có thể đánh giá sau khi hợp đồng đã hoàn thành dự án này.' 
      });
    }

    // 2. Prevent duplicate reviews
    const existingReview = await Review.findOne({
      where: { reviewerId, jobId }
    });
    if (existingReview) {
      return res.status(400).json({ message: 'Bạn đã gửi đánh giá cho dự án này rồi.' });
    }
    
    // 3. Create Review
    const review = await Review.create({
      reviewerId,
      revieweeId,
      jobId,
      rating: parseInt(rating),
      comment
    }, { transaction: t });

    // 4. Update aggregate rating in Profile using Transaction
    const reviews = await Review.findAll({ 
      where: { revieweeId },
      transaction: t 
    });
    
    const avgRating = reviews.reduce((acc, curr) => acc + curr.rating, 0) / reviews.length;

    // Update both fields for safety (Profile model has both)
    await Profile.update(
      { 
        averageRating: avgRating,
        clientRating: avgRating // If the reviewee is a client, this also updates correctly
      }, 
      { where: { userId: revieweeId }, transaction: t }
    );

    await t.commit();
    res.status(201).json({ message: 'Gửi đánh giá thành công!', review, averageRating: avgRating });
  } catch (error) {
    console.error('Review Error:', error);
    if (t) await t.rollback();
    res.status(500).json({ message: 'Lỗi hệ thống khi gửi đánh giá.' });
  }
};

const getReviews = async (req, res) => {
    try {
        const { userId } = req.params;
        const reviews = await Review.findAll({ 
          where: { revieweeId: userId },
          order: [['createdAt', 'DESC']]
        });
        res.json(reviews);
    } catch (error) {
        res.status(500).json({ message: 'Lỗi hệ thống.' });
    }
};

module.exports = { createReview, getReviews };
