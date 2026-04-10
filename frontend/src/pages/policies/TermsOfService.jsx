import React from 'react';
import PolicyLayout from './PolicyLayout';

const TermsOfService = () => {
  return (
    <PolicyLayout title="Điều khoản sử dụng" lastUpdated="14/03/2026">
      <section className="space-y-6">
        <div>
          <h2 className="text-xl font-bold text-slate-900 dark:text-white mb-3">1. Chấp nhận điều khoản</h2>
          <p className="text-slate-600 dark:text-slate-400 leading-relaxed">
            Bằng việc truy cập và sử dụng FreelancerAI, bạn đồng ý tuân thủ các điều khoản và điều kiện được quy định tại đây. Nếu bạn không đồng ý, vui lòng không sử dụng dịch vụ của chúng tôi.
          </p>
        </div>

        <div>
          <h2 className="text-xl font-bold text-slate-900 dark:text-white mb-3">2. Trách nhiệm người dùng</h2>
          <p className="text-slate-600 dark:text-slate-400 leading-relaxed">
            Người dùng có trách nhiệm cung cấp thông tin chính xác và duy trì tính bảo mật của mật khẩu tài khoản. Bạn đồng ý không sử dụng nền tảng cho bất kỳ mục đích bất hợp pháp hoặc gian lận nào.
          </p>
        </div>

        <div>
          <h2 className="text-xl font-bold text-slate-900 dark:text-white mb-3">3. Thanh toán và Phí dịch vụ</h2>
          <p className="text-slate-600 dark:text-slate-400 leading-relaxed">
            FreelancerAI có thể thu phí dịch vụ cho các giao dịch thành công trên nền tảng. Các khoản phí này sẽ được thông báo rõ ràng trước khi giao dịch được thực hiện. Chúng tôi sử dụng các cổng thanh toán an toàn để đảm bảo quyền lợi cho cả Freelancer và Client.
          </p>
        </div>

        <div>
          <h2 className="text-xl font-bold text-slate-900 dark:text-white mb-3">4. Giải quyết tranh chấp</h2>
          <p className="text-slate-600 dark:text-slate-400 leading-relaxed">
            Trong trường hợp xảy ra tranh chấp giữa Freelancer và Client, FreelancerAI sẽ hỗ trợ hòa giải dựa trên các bằng chứng và lịch sử làm việc được ghi nhận trên hệ thống. Quyết định cuối cùng sẽ được đưa ra dựa trên chính sách bảo vệ quyền lợi người dùng.
          </p>
        </div>
      </section>
    </PolicyLayout>
  );
};

export default TermsOfService;
