const { User, AdminLog, sequelize } = require('./src/models');
require('dotenv').config();

const seedLogs = async () => {
    try {
        console.log('--- Bắt đầu Seed Nhật ký Quản trị (Admin Logs) ---');

        // 1. Lấy tài khoản Admin
        const admin = await User.findOne({ where: { email: 'admin@gmail.com' } });

        if (!admin) {
            console.error('Lỗi: Không tìm thấy tài khoản admin@gmail.com. Hãy chạy seedAdmin.js trước.');
            process.exit(1);
        }

        // 2. Tạo Logs mẫu
        console.log('-> Đang tạo các bản ghi hoạt động...');
        await AdminLog.bulkCreate([
            {
                adminId: admin.id,
                action: 'APPROVE_CERTIFICATE',
                details: 'Đã phê duyệt chứng chỉ AWS Certified Cloud Practitioner cho người dùng Phạm Machine Learning.',
                createdAt: new Date(Date.now() - 3600000 * 2) // 2 hours ago
            },
            {
                adminId: admin.id,
                action: 'DELETE_JOB',
                details: 'Gỡ bài đăng "Tuyển dụng lương 50tr/ngày" do vi phạm chính sách cộng đồng (spam/lừa đảo).',
                createdAt: new Date(Date.now() - 3600000 * 5) // 5 hours ago
            },
            {
                adminId: admin.id,
                action: 'RESOLVE_REPORT',
                details: 'Đã xử lý báo cáo về dự án NFT Auction. Kết quả: Nhắc nhở client cập nhật lại mô tả rõ ràng.',
                createdAt: new Date(Date.now() - 3600000 * 12) // 12 hours ago
            },
            {
                adminId: admin.id,
                action: 'UPDATE_SETTINGS',
                details: 'Thay đổi cấu hình hệ thống: Cập nhật phí dịch vụ từ 10% xuống 8% cho chiến dịch khuyến mãi tháng 4.',
                createdAt: new Date(Date.now() - 86400000) // 1 day ago
            },
            {
                adminId: admin.id,
                action: 'BLOCK_USER',
                details: 'Đã khóa tài khoản "Scammer123" sau khi nhận được 5 báo cáo vi phạm từ các freelancer khác nhau.',
                createdAt: new Date(Date.now() - 86400000 * 2) // 2 days ago
            },
            {
                adminId: admin.id,
                action: 'VERIFY_CLIENT',
                details: 'Xác minh doanh nghiệp cho TechWave Solutions sau khi kiểm tra giấy phép kinh doanh hợp lệ.',
                createdAt: new Date(Date.now() - 86400000 * 3) // 3 days ago
            }
        ]);

        console.log('--- Seed Nhật ký Quản trị hoàn tất! ---');
        process.exit(0);
    } catch (error) {
        console.error('Lỗi khi seed nhật ký quản trị:', error);
        process.exit(1);
    }
};

seedLogs();
