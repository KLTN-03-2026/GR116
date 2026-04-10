const { User, Job, Certificate, Report, Proposal, Favorite, sequelize } = require('./src/models');
require('dotenv').config();

const seedAdvancedData = async () => {
    try {
        console.log('--- Bắt đầu Seed dữ liệu Nâng cao (Xét duyệt, Báo cáo, Matching) ---');

        // 1. Lấy dữ liệu hiện có
        const freelancers = await User.findAll({ where: { role: 'freelancer' }, limit: 5 });
        const clients = await User.findAll({ where: { role: 'client' }, limit: 5 });
        const jobs = await Job.findAll({ limit: 5 });

        if (freelancers.length === 0 || jobs.length === 0) {
            console.error('Lỗi: Hãy chạy seedInterestingData.js trước để có dữ liệu gốc.');
            process.exit(1);
        }

        // 2. Seed Certificates (Xét duyệt)
        console.log('-> Đang tạo Chứng chỉ chờ duyệt...');
        await Certificate.bulkCreate([
            {
                userId: freelancers[0].id,
                title: 'AWS Certified Solutions Architect - Associate',
                fileUrl: '/uploads/proofs/aws-cert.pdf',
                status: 'pending'
            },
            {
                userId: freelancers[1].id,
                title: 'Google Professional Machine Learning Engineer',
                fileUrl: '/uploads/proofs/google-ml.png',
                status: 'pending'
            },
            {
                userId: freelancers[2].id,
                title: 'Meta Front-End Developer Professional Certificate',
                fileUrl: '/uploads/proofs/meta-fe.pdf',
                status: 'approved'
            }
        ]);

        // 3. Seed Reports (Báo cáo)
        console.log('-> Đang tạo Báo cáo mẫu...');
        await Report.bulkCreate([
            {
                reporterId: freelancers[0].id,
                targetType: 'job',
                targetId: jobs[0].id,
                reason: 'Mô tả công việc có dấu hiệu lừa đảo, yêu cầu liên hệ qua Telegram cá nhân.',
                status: 'pending'
            },
            {
                reporterId: clients[0].id,
                targetType: 'user',
                targetId: freelancers[3].id,
                reason: 'Hồ sơ cá nhân chứa thông tin không chính xác về kinh nghiệm làm việc.',
                status: 'pending'
            }
        ]);

        // 4. Seed Proposals (Matching / Đề xuất)
        console.log('-> Đang tạo Đề xuất công việc (Matching)...');
        await Proposal.bulkCreate([
            {
                freelancerId: freelancers[0].id,
                jobId: jobs[2].id, // NFT Auction job
                bidAmount: 2800,
                coverLetter: 'Chào bạn, tôi là một chuyên gia về Solidity và đã từng triển khai nhiều sàn NFT tương tự. Tôi có thể hoàn thành dự án này trong 2 tuần.',
                status: 'pending'
            },
            {
                freelancerId: freelancers[1].id,
                jobId: jobs[0].id, // AI Data center job
                bidAmount: 4500,
                coverLetter: 'Tôi đã xem thông tin dự án và rất quan tâm. Tôi có kinh nghiệm triển khai LLM và tối ưu hệ thống dữ liệu lớn trên AWS.',
                status: 'pending'
            },
            {
                freelancerId: freelancers[3].id,
                jobId: jobs[4].id, // Real-time chat job
                bidAmount: 2000,
                coverLetter: 'Tôi đã xây dựng nhiều hệ thống chat bằng Socket.io và Redis. Tôi có thể đảm bảo hiệu năng cho 10k người dùng.',
                status: 'accepted'
            }
        ]);

        // 5. Seed Favorites (Watchlist)
        console.log('-> Đang tạo Danh sách quan tâm mẫu...');
        await Favorite.bulkCreate([
            { userId: clients[0].id, targetId: freelancers[0].id, type: 'freelancer' },
            { userId: clients[0].id, targetId: freelancers[1].id, type: 'freelancer' },
            { userId: freelancers[0].id, targetId: jobs[0].id, type: 'job' }
        ]);

        console.log('--- Seed dữ liệu Nâng cao hoàn tất! ---');
        process.exit(0);
    } catch (error) {
        console.error('Lỗi khi seed dữ liệu nâng cao:', error);
        process.exit(1);
    }
};

seedAdvancedData();
