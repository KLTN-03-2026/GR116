const { User, Profile, Job, sequelize } = require('./src/models');
const bcrypt = require('bcryptjs');
require('dotenv').config();

const seedData = async () => {
  const transaction = await sequelize.transaction();
  try {
    console.log('--- Bắt đầu Seed dữ liệu "xịn" ---');
    const password = await bcrypt.hash('password123', 10);

    // 1. Tạo Clients
    const clients = await User.bulkCreate([
      { fullName: 'Lê Minh TechWave', email: 'minh.tech@gmail.com', password, role: 'client' },
      { fullName: 'Hoàng Anh EcoGrow', email: 'anh.eco@gmail.com', password, role: 'client' },
      { fullName: 'Trần Game Nexus', email: 'nexus.game@gmail.com', password, role: 'client' }
    ], { transaction, returning: true });

    // 2. Tạo Freelancers
    const freelancers = await User.bulkCreate([
      { fullName: 'Nguyễn Blockchain', email: 'alice.chain@gmail.com', password, role: 'freelancer' },
      { fullName: 'Phạm Machine Learning', email: 'david.ai@gmail.com', password, role: 'freelancer' },
      { fullName: 'Trịnh UI/UX Design', email: 'sophia.ux@gmail.com', password, role: 'freelancer' },
      { fullName: 'Vũ Fullstack Dev', email: 'vu.dev@gmail.com', password, role: 'freelancer' }
    ], { transaction, returning: true });

    // 3. Tạo Profiles cho Freelancers
    await Profile.bulkCreate([
      {
        userId: freelancers[0].id,
        bio: 'Chuyên gia Smart Contract với 5 năm kinh nghiệm mảng DeFi và NFT. Đã từng audit nhiều dự án lớn trên Ethereum và Solana.',
        skills: ['Solidity', 'Rust', 'Web3.js', 'Blockchain Security'],
        location: 'Hà Nội',
        rateHourly: 50,
        isVerified: true
      },
      {
        userId: freelancers[1].id,
        bio: 'Kỹ sư AI tập trung vào xử lý ngôn ngữ tự nhiên (NLP) và Computer Vision. Thành thạo PyTorch, TensorFlow và triển khai mô hình lên Cloud.',
        skills: ['Python', 'PyTorch', 'TensorFlow', 'FastAPI', 'Docker'],
        location: 'TP. Hồ Chí Minh',
        rateHourly: 45,
        isVerified: true
      },
      {
        userId: freelancers[2].id,
        bio: 'Nhà thiết kế tập trung vào trải nghiệm người dùng. Theo đuổi phong cách tối giản, Glassmorphism và tối ưu hóa chuyển đổi qua UX Research.',
        skills: ['Figma', 'Adobe XD', 'Prototyping', 'User Research', 'Tailwind CSS'],
        location: 'Đà Nẵng',
        rateHourly: 35,
        isVerified: false
      },
      {
        userId: freelancers[3].id,
        bio: 'Fullstack developer chuyên về hệ sinh thái JavaScript. Xây dựng ứng dụng từ ý tưởng đến khi ra mắt với hiệu năng cao và bảo mật.',
        skills: ['React', 'Node.js', 'PostgreSQL', 'Next.js', 'Redis'],
        location: 'Cần Thơ',
        rateHourly: 40,
        isVerified: true
      }
    ], { transaction });

    // 4. Tạo Profiles cho Clients (Stats)
    await Profile.bulkCreate([
        { userId: clients[0].id, clientRating: 4.9, totalSpent: 12500, isVerified: true, location: 'Hà Nội' },
        { userId: clients[1].id, clientRating: 5.0, totalSpent: 3400, isVerified: true, location: 'TP. Hồ Chí Minh' },
        { userId: clients[2].id, clientRating: 4.7, totalSpent: 5000, isVerified: false, location: 'Remote' }
    ], { transaction });

    // 5. Tạo Jobs "Xịn"
    await Job.bulkCreate([
      {
        clientId: clients[0].id,
        title: 'Xây dựng trung tâm xử lý dữ liệu AI cho doanh nghiệp',
        description: 'Chúng tôi cần một chuyên gia AI để thiết kế và triển khai hạ tầng xử lý dữ liệu lớn cho hệ thống CRM. Yêu cầu kiến thức sâu về Python, SQL và Distributed Systems.',
        requiredSkills: ['Python', 'SQL', 'Deep Learning', 'Cloud Architecture'],
        budgetMin: 2000,
        budgetMax: 5000,
        duration: 'long',
        skillLevel: 'expert',
        status: 'open',
        location: 'Hà Nội'
      },
      {
        clientId: clients[2].id,
        title: 'Thiết kế Mobile App phong cách Dark-mode Premium cho Game Store',
        description: 'Dự án yêu cầu thiết kế bộ UI Kit hoàn chỉnh cho ứng dụng cửa hàng trò chơi điện tử. Phong cách hướng tới sự hiện đại, sử dụng nhiều hiệu ứng gradient và blur.',
        requiredSkills: ['Figma', 'UI/UX', 'Mobile Design'],
        budgetMin: 800,
        budgetMax: 1500,
        duration: 'short',
        skillLevel: 'intermediate',
        status: 'open',
        location: 'Remote'
      },
      {
        clientId: clients[0].id,
        title: 'Phát triển Smart Contract cho sàn đấu giá NFT bất động sản',
        description: 'Cần lập trình viên Solidity để viết bộ hợp đồng đấu giá, quản lý quyền sở hữu NFT dRWA. Yêu cầu kiến thức về ERC-721 và ERC-1155.',
        requiredSkills: ['Solidity', 'Smart Contract', 'NFT'],
        budgetMin: 1500,
        budgetMax: 3000,
        duration: 'medium',
        skillLevel: 'expert',
        status: 'open',
        location: 'Remote'
      },
      {
        clientId: clients[1].id,
        title: 'Tối ưu hóa SEO và tốc độ cho Website nông nghiệp xanh',
        description: 'Tối ưu hóa Core Web Vitals cho một website Next.js. Đảm bảo đạt điểm 90+ trên Lighthouse và cải thiện cấu trúc Schema.org.',
        requiredSkills: ['Next.js', 'SEO', 'Performance Optimization'],
        budgetMin: 300,
        budgetMax: 700,
        duration: 'short',
        skillLevel: 'intermediate',
        status: 'pending',
        location: 'TP. Hồ Chí Minh'
      },
      {
        clientId: clients[2].id,
        title: 'Xây dựng Backend cho hệ thống Chat thời gian thực',
        description: 'Sử dụng Node.js, Socket.io và Redis để xây dựng engine chat hỗ trợ 10,000 người dùng đồng thời.',
        requiredSkills: ['Node.js', 'Socket.io', 'Redis', 'WebSockets'],
        budgetMin: 1200,
        budgetMax: 2500,
        duration: 'medium',
        skillLevel: 'expert',
        status: 'in_progress',
        location: 'Remote'
      }
    ], { transaction });

    await transaction.commit();
    console.log('--- Seed dữ liệu hoàn tất! ---');
    console.log('Tất cả tài khoản đều có mật khẩu là: password123');
    process.exit(0);
  } catch (error) {
    await transaction.rollback();
    console.error('Lỗi khi seed dữ liệu:', error);
    process.exit(1);
  }
};

seedData();
