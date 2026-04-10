const Feedback = require('../models/Feedback');

const submitFeedback = async (req, res) => {
  try {
    const { suggestionId, isHelpful, comment } = req.body;
    const feedback = await Feedback.create({
      userId: req.user.id,
      suggestionId,
      isHelpful,
      comment
    });
    res.status(201).json(feedback);
  } catch (error) {
    res.status(500).json({ message: 'Lỗi hệ thống.' });
  }
};

module.exports = { submitFeedback };
