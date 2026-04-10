import React from 'react';
import PolicyLayout from './PolicyLayout';

const CookiePolicy = () => {
  return (
    <PolicyLayout title="Chính sách Cookie" lastUpdated="14/03/2026">
      <section className="space-y-6">
        <div>
          <h2 className="text-xl font-bold text-slate-900 dark:text-white mb-3">1. Cookie là gì?</h2>
          <p className="text-slate-600 dark:text-slate-400 leading-relaxed">
            Cookie là các tệp văn bản nhỏ được lưu trữ trên thiết bị của bạn khi bạn truy cập website. Chúng giúp chúng tôi nhận diện bạn và ghi nhớ các tùy chọn của bạn để cải thiện trải nghiệm sử dụng.
          </p>
        </div>

        <div>
          <h2 className="text-xl font-bold text-slate-900 dark:text-white mb-3">2. Tại sao chúng tôi sử dụng Cookie?</h2>
          <p className="text-slate-600 dark:text-slate-400 leading-relaxed">
            Chúng tôi sử dụng Cookie để:
          </p>
          <ul className="list-disc pl-5 mt-2 space-y-2 text-slate-600 dark:text-slate-400">
            <li>Duy trì trạng thái đăng nhập của bạn.</li>
            <li>Ghi nhớ cài đặt ngôn ngữ và giao diện (Sáng/Tối).</li>
            <li>Phân tích lưu lượng truy cập để cải thiện hiệu năng hệ thống.</li>
            <li>Hỗ trợ các tính năng AI gợi ý công việc phù hợp.</li>
          </ul>
        </div>

        <div>
          <h2 className="text-xl font-bold text-slate-900 dark:text-white mb-3">3. Quản lý Cookie</h2>
          <p className="text-slate-600 dark:text-slate-400 leading-relaxed">
            Bạn có thể kiểm soát và quản lý Cookie thông qua cài đặt trình duyệt của mình. Lưu ý rằng việc tắt một số loại Cookie có thể ảnh hưởng đến một số tính năng của FreelancerAI.
          </p>
        </div>
      </section>
    </PolicyLayout>
  );
};

export default CookiePolicy;
