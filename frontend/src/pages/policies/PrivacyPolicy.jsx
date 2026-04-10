import React from 'react';
import PolicyLayout from './PolicyLayout';

const PrivacyPolicy = () => {
  return (
    <PolicyLayout title="Chính sách bảo mật" lastUpdated="14/03/2026">
      <section className="space-y-6">
        <div>
          <h2 className="text-xl font-bold text-slate-900 dark:text-white mb-3">1. Thu thập thông tin</h2>
          <p className="text-slate-600 dark:text-slate-400 leading-relaxed">
            Chúng tôi thu thập các thông tin cá nhân mà bạn cung cấp trực tiếp cho chúng tôi, bao gồm họ tên, địa chỉ email, thông tin hồ sơ nghề nghiệp và nội dung giao tiếp với các thành viên khác trên nền tảng FreelancerAI.
          </p>
        </div>

        <div>
          <h2 className="text-xl font-bold text-slate-900 dark:text-white mb-3">2. Sử dụng thông tin</h2>
          <p className="text-slate-600 dark:text-slate-400 leading-relaxed">
            Thông tin của bạn được sử dụng để:
          </p>
          <ul className="list-disc pl-5 mt-2 space-y-2 text-slate-600 dark:text-slate-400">
            <li>Cung cấp và duy trì dịch vụ Matching AI.</li>
            <li>Cá nhân hóa trải nghiệm người dùng.</li>
            <li>Xác minh danh tính và đảm bảo an toàn thanh toán.</li>
            <li>Gửi các thông báo quan trọng về tài khoản và công việc.</li>
          </ul>
        </div>

        <div>
          <h2 className="text-xl font-bold text-slate-900 dark:text-white mb-3">3. Bảo mật dữ liệu</h2>
          <p className="text-slate-600 dark:text-slate-400 leading-relaxed">
            FreelancerAI áp dụng các biện pháp bảo mật hiện đại để bảo vệ thông tin cá nhân của bạn khỏi việc truy cập, sử dụng hoặc tiết lộ trái phép. Dữ liệu nhạy cảm như thông tin thanh toán được mã hóa theo tiêu chuẩn ngành.
          </p>
        </div>

        <div>
          <h2 className="text-xl font-bold text-slate-900 dark:text-white mb-3">4. Quyền của người dùng</h2>
          <p className="text-slate-600 dark:text-slate-400 leading-relaxed">
            Bạn có quyền truy cập, chỉnh sửa hoặc yêu cầu xóa dữ liệu cá nhân của mình bất kỳ lúc nào thông qua cài đặt tài khoản hoặc bằng cách liên hệ với đội ngũ hỗ trợ của chúng tôi.
          </p>
        </div>
      </section>
    </PolicyLayout>
  );
};

export default PrivacyPolicy;
