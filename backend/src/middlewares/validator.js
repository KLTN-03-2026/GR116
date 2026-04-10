const { body, validationResult } = require('express-validator');

const validate = (req, res, next) => {
    const errors = validationResult(req);
    if (errors.isEmpty()) {
        return next();
    }
    const extractedErrors = [];
    errors.array().map(err => extractedErrors.push({ [err.path]: err.msg }));

    return res.status(400).json({
        errors: extractedErrors,
    });
};

const registerValidationRules = () => {
    return [
        body('fullName').notEmpty().withMessage('Tên không được để trống'),
        body('email').isEmail().withMessage('Email không hợp lệ'),
        body('password').isLength({ min: 6 }).withMessage('Mật khẩu phải từ 6 ký tự trở lên'),
    ];
};

const loginValidationRules = () => {
    return [
        body('email').isEmail().withMessage('Email không hợp lệ'),
        body('password').notEmpty().withMessage('Mật khẩu không được để trống'),
    ];
};

const jobValidationRules = () => {
    return [
        body('title').notEmpty().withMessage('Tiêu đề công việc là bắt buộc'),
        body('description').isLength({ min: 20 }).withMessage('Mô tả phải từ 20 ký tự trở lên'),
        body('budgetMin').isNumeric().withMessage('Ngân sách tối thiểu phải là số'),
        body('budgetMax').isNumeric().withMessage('Ngân sách tối đa phải là số'),
        body('requiredSkills').isArray({ min: 1 }).withMessage('Phải có ít nhất một kỹ năng'),
    ];
};

const profileValidationRules = () => {
    return [
        body('bio').optional({ nullable: true, checkFalsy: true }).isString().withMessage('Tiểu sử không hợp lệ'),
        body('skills').optional({ nullable: true }).isArray().withMessage('Kỹ năng phải là danh sách'),
        body('experience').optional({ nullable: true }).isArray().withMessage('Kinh nghiệm phải là danh sách'),
        body('portfolioLinks').optional({ nullable: true }).isArray().withMessage('Link portfolio phải là danh sách'),
        body('rateHourly').optional({ nullable: true }).isNumeric().withMessage('Mức giá phải là số'),
        body('location').optional({ nullable: true, checkFalsy: true }).isString().withMessage('Vị trí không hợp lệ'),
        body('availability').optional().isIn(['available', 'busy', 'unavailable']).withMessage('Trạng thái không hợp lệ'),
    ];
};

module.exports = {
    registerValidationRules,
    loginValidationRules,
    jobValidationRules,
    profileValidationRules,
    validate,
};
