import i18n from 'i18next';
import { initReactI18next } from 'react-i18next';

const resources = {
  vi: {
    translation: {
      "welcome": "Chào mừng bạn đến với hệ thống Matching Freelancer",
      "jobs": "Công việc",
      "profiles": "Hồ sơ",
      "contracts": "Hợp đồng",
      "post_job": "Đăng việc",
      "manage_jobs": "Quản lý công việc",
      "login": "Đăng nhập",
      "register": "Đăng ký",
      "logout": "Đăng xuất",
      "home": {
        "hero_title": "Kết nối tương lai",
        "hero_subtitle": "Trí tuệ Nhân tạo dẫn lối",
        "hero_desc": "Nền tảng tìm kiếm và kết nối Freelancer thế hệ mới. Chúng tôi sử dụng Gemini AI để tìm thấy đối tác hoàn hảo cho bạn chỉ trong vài giây.",
        "explore_now": "Khám phá ngay",
        "post_now": "Đăng bảng tin",
        "ai_match": {
          "title": "Quy trình AI Thông minh",
          "step1": "Phân tích yêu cầu",
          "step2": "Quét hồ sơ năng lực",
          "step3": "Kết nối đối tác tối ưu"
        },
        "featured": {
          "title": "Freelancer Tiêu biểu",
          "subtitle": "Được AI đánh giá cao nhất về độ chuyên nghiệp"
        },
        "values": {
          "title": "Giá trị Nền tảng",
          "v1": "Bảo mật tuyệt đối",
          "v1_desc": "Thanh toán an toàn qua VNPAY escrow.",
          "v2": "Độ chính xác AI",
          "v2_desc": "Matching dựa trên kỹ năng thực tế.",
          "v3": "Minh bạch 100%",
          "v3_desc": "Mọi hợp đồng đều được mã hóa."
        },
        "journeys": {
          "client": "Dành cho Nhà tuyển dụng",
          "freelancer": "Dành cho Freelancer",
          "step_c1": "Đăng yêu cầu dự án",
          "step_c2": "AI lọc ứng viên",
          "step_c3": "Bắt đầu làm việc",
          "step_f1": "Cập nhật Portfolio",
          "step_f2": "Nhận lời mời từ AI",
          "step_f3": "Xây dựng sự nghiệp"
        },
        "testimonials": {
            "title": "Cộng đồng nói gì về chúng tôi"
        },
        "faq": {
          "title": "Câu hỏi thường gặp",
          "q1": "AI matching hoạt động như thế nào?",
          "a1": "Chúng tôi sử dụng mô hình Gemini để phân tích ngữ nghĩa của mô tả công việc và đối chiếu với kỹ năng trong hồ sơ của bạn.",
          "q2": "Thanh toán có an toàn không?",
          "a2": "Hệ thống tích hợp cổng VNPAY, tiền chỉ được thanh toán khi milestone được xác nhận hoàn thành."
        },
        "cta": {
          "title": "Sẵn sàng nâng tầm dự án của bạn?",
          "button": "Bắt đầu miễn phí"
        }
      },
      "admin": {
        "dashboard": "Bảng điều khiển",
        "users": "Quản lý người dùng",
        "jobs": "Quản lý công việc",
        "payments": "Lịch sử giao dịch",
        "verification": "Xét duyệt kỹ năng",
        "reports": "Báo cáo vi phạm",
        "logs": "Nhật ký hệ thống"
      },
      "payment": {
        "success": "Thanh toán thành công",
        "failed": "Thanh toán thất bại",
        "processing": "Đang xử lý thanh toán..."
      },
      "jobs_page": {
        "hero_title": "Thị trường việc làm",
        "hero_subtitle": "Tìm kiếm cơ hội tuyệt vời tiếp theo của bạn với sự hỗ trợ từ AI",
        "stats_total": "Công việc đang mở",
        "stats_active": "Đang hoạt động",
        "post_new": "Đăng việc ngay",
        "filter_title": "Bộ lọc nâng cao",
        "filter_ai": "Tìm kiếm bằng AI",
        "filter_query_placeholder": "Bạn muốn làm gì hôm nay?",
        "filter_location": "Vị trí",
        "filter_budget": "Ngân sách tối thiểu",
        "filter_apply": "Áp dụng AI",
        "filter_clear": "Xóa bộ lọc",
        "sort_label": "Sắp xếp theo",
        "sort_newest": "Mới nhất",
        "sort_budget": "Ngân sách cao nhất",
        "sort_deadline": "Sắp hết hạn",
        "no_results": "Không tìm thấy công việc phù hợp",
        "view_detail": "Chi tiết công việc",
        "posted": "Đăng cách đây"
      },
      "common": {
        "loading": "Đang tải...",
        "error": "Đã có lỗi xảy ra",
        "confirm": "Xác nhận",
        "cancel": "Hủy bỏ"
      }
    }
  },
  en: {
    translation: {
      "welcome": "Welcome to Freelancer Matching System",
      "jobs": "Jobs",
      "profiles": "Profiles",
      "contracts": "Contracts",
      "post_job": "Post Job",
      "manage_jobs": "Manage Jobs",
      "login": "Login",
      "register": "Register",
      "logout": "Logout",
      "home": {
        "hero_title": "Connecting the Future",
        "hero_subtitle": "AI-Driven Partnerships",
        "hero_desc": "The next-generation platform for connecting with Freelancers. We use Gemini AI to find your perfect partner in seconds.",
        "explore_now": "Explore Now",
        "post_now": "Post a Job",
        "ai_match": {
          "title": "Smart AI Workflow",
          "step1": "Requirement Analysis",
          "step2": "Skill Profile Scan",
          "step3": "Optimal Matchmaking"
        },
        "featured": {
          "title": "Featured Freelancers",
          "subtitle": "Top-rated by AI for professionalism and skill"
        },
        "values": {
          "title": "Platform Values",
          "v1": "Total Security",
          "v1_desc": "Secure payments via VNPAY escrow.",
          "v2": "AI Accuracy",
          "v2_desc": "Matching based on real skill data.",
          "v3": "100% Transparency",
          "v3_desc": "Every contract is encrypted."
        },
        "journeys": {
          "client": "For Employers",
          "freelancer": "For Freelancers",
          "step_c1": "Post Project Requirements",
          "step_c2": "AI Screens Candidates",
          "step_c3": "Start Working",
          "step_f1": "Update Your Portfolio",
          "step_f2": "Get AI Invitations",
          "step_f3": "Build Your Career"
        },
        "testimonials": {
            "title": "What the community says"
        },
        "faq": {
          "title": "Frequently Asked Questions",
          "q1": "How does AI matching work?",
          "a1": "We use Gemini models to analyze the semantics of job descriptions and match them against your profile's listed skills.",
          "q2": "Is the payment secure?",
          "a2": "Integrated with VNPAY, funds are only released when milestones are confirmed as complete."
        },
        "cta": {
          "title": "Ready to elevate your project?",
          "button": "Get Started for Free"
        }
      },
      "admin": {
        "dashboard": "Dashboard",
        "users": "User Management",
        "jobs": "Job Management",
        "payments": "Transaction History",
        "verification": "Skill Verification",
        "reports": "Report Handling",
        "logs": "System Logs"
      },
      "payment": {
        "success": "Payment Successful",
        "failed": "Payment Failed",
        "processing": "Processing payment..."
      },
      "jobs_page": {
        "hero_title": "Job Market",
        "hero_subtitle": "Find your next great opportunity with AI assistance",
        "stats_total": "Open Jobs",
        "stats_active": "Active Now",
        "post_new": "Post a Job",
        "filter_title": "Advanced Filters",
        "filter_ai": "AI Intelligent Search",
        "filter_query_placeholder": "What do you want to work on?",
        "filter_location": "Location",
        "filter_budget": "Min Budget",
        "filter_apply": "Apply AI",
        "filter_clear": "Clear All",
        "sort_label": "Sort by",
        "sort_newest": "Newest First",
        "sort_budget": "Highest Budget",
        "sort_deadline": "Nearest Deadline",
        "no_results": "No jobs found",
        "view_detail": "Job Details",
        "posted": "Posted"
      },
      "common": {
        "loading": "Loading...",
        "error": "An error occurred",
        "confirm": "Confirm",
        "cancel": "Cancel"
      }
    }
  }
};

i18n
  .use(initReactI18next)
  .init({
    resources,
    lng: "vi",
    interpolation: {
      escapeValue: false
    }
  });

export default i18n;
