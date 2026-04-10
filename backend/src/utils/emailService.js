const nodemailer = require('nodemailer');
const dotenv = require('dotenv');

dotenv.config();

const transporter = nodemailer.createTransport({
  host: process.env.MAIL_HOST || 'smtp.gmail.com',
  port: process.env.MAIL_PORT || 587,
  secure: process.env.MAIL_PORT == 465, // true for 465, false for other ports
  auth: {
    user: process.env.MAIL_USERNAME,
    pass: process.env.MAIL_PASSWORD,
  },
});

const sendEmail = async (to, subject, text, html) => {
  try {
    const info = await transporter.sendMail({
      from: `"${process.env.MAIL_FROM_NAME || 'Freelancer AI'}" <${process.env.MAIL_FROM_ADDRESS}>`,
      to,
      subject,
      text,
      html,
    });
    console.log('✉️ Email sent: %s', info.messageId);
    return info;
  } catch (error) {
    console.error('❌ Error sending email:', error);
    return null;
  }
};

const getInvitationTemplate = (clientName, jobTitle, message) => {
  return `
    <div style="font-family: Arial, sans-serif; max-width: 600px; margin: auto; padding: 20px; border: 1px solid #e0e0e0; border-radius: 10px;">
      <h2 style="color: #2563eb;">Bạn nhận được lời mời làm việc mới!</h2>
      <p>Xin chào,</p>
      <p><b>${clientName}</b> vừa gửi cho bạn một lời mời tham gia dự án <b>${jobTitle}</b>.</p>
      <div style="background-color: #f3f4f6; padding: 15px; border-radius: 8px; margin: 20px 0;">
        <p style="font-style: italic; color: #4b5563;">"${message}"</p>
      </div>
      <p>Hãy đăng nhập vào hệ thống để xem chi tiết và phản hồi ngay nhé!</p>
      <a href="http://localhost:5173/invitations" style="display: inline-block; padding: 12px 24px; background-color: #2563eb; color: #ffffff; text-decoration: none; border-radius: 5px; font-weight: bold;">Xem lời mời ngay</a>
    </div>
  `;
};

const getNewJobMatchTemplate = (freelancerName, jobTitle, budget) => {
  return `
    <div style="font-family: Arial, sans-serif; max-width: 600px; margin: auto; padding: 20px; border: 1px solid #e0e0e0; border-radius: 10px;">
      <h2 style="color: #10b981;">Việc làm mới phù hợp với kỹ năng của bạn!</h2>
      <p>Chào <b>${freelancerName}</b>,</p>
      <p>Hệ thống AI của chúng tôi vừa tìm thấy một công việc mới rất phù hợp với hồ sơ của bạn:</p>
      <div style="padding: 15px; border-left: 4px solid #10b981; background-color: #f9fafb; margin: 20px 0;">
        <h3 style="margin-top: 0;">${jobTitle}</h3>
        <p><b>Ngân sách:</b> ${budget} VND</p>
      </div>
      <p>Đừng bỏ lỡ cơ hội này, hãy ứng tuyển ngay!</p>
      <a href="http://localhost:5173/jobs" style="display: inline-block; padding: 12px 24px; background-color: #10b981; color: #ffffff; text-decoration: none; border-radius: 5px; font-weight: bold;">Xem chi tiết công việc</a>
    </div>
  `;
};

const getForgotPasswordTemplate = (userName, resetLink) => {
  return `
    <div style="font-family: Arial, sans-serif; max-width: 600px; margin: auto; padding: 20px; border: 1px solid #e0e0e0; border-radius: 10px;">
      <h2 style="color: #2563eb;">Yêu cầu đặt lại mật khẩu!</h2>
      <p>Chào <b>${userName}</b>,</p>
      <p>Chúng tôi đã nhận được yêu cầu đặt lại mật khẩu cho tài khoản của bạn tại Freelancer AI.</p>
      <div style="background-color: #f3f4f6; padding: 15px; border-radius: 8px; margin: 20px 0; text-align: center;">
        <p style="color: #4b5563;">Vui lòng nhấp vào nút bên dưới để đổi mật khẩu mới (Liên kết có hiệu lực trong 1 giờ):</p>
        <a href="${resetLink}" style="display: inline-block; padding: 12px 24px; background-color: #2563eb; color: #ffffff; text-decoration: none; border-radius: 5px; font-weight: bold; margin-top: 10px;">Đặt lại mật khẩu</a>
      </div>
      <p>Nếu bạn không yêu cầu điều này, hãy bỏ qua email này. Mật khẩu của bạn sẽ được giữ nguyên.</p>
      <p>Trân trọng,<br>Đội ngũ Freelancer AI</p>
    </div>
  `;
};

const getNewProposalTemplate = (clientName, freelancerName, jobTitle, bidAmount, coverLetter) => {
  return `
    <div style="font-family: Arial, sans-serif; max-width: 600px; margin: auto; padding: 20px; border: 1px solid #e0e0e0; border-radius: 10px;">
      <h2 style="color: #2563eb;">Có báo giá mới cho dự án của bạn!</h2>
      <p>Chào <b>${clientName}</b>,</p>
      <p>Freelancer <b>${freelancerName}</b> vừa gửi một báo giá cho dự án <b>${jobTitle}</b> của bạn.</p>
      <div style="background-color: #f3f4f6; padding: 15px; border-radius: 8px; margin: 20px 0;">
        <p><b>Số tiền báo giá:</b> ${bidAmount.toLocaleString()} VND</p>
        <p><b>Lời nhắn:</b></p>
        <p style="font-style: italic; color: #4b5563;">"${coverLetter}"</p>
      </div>
      <p>Hãy đăng nhập vào hệ thống để xem chi tiết hồ sơ và phản hồi ngay nhé!</p>
      <a href="http://localhost:5173/my-jobs" style="display: inline-block; padding: 12px 24px; background-color: #2563eb; color: #ffffff; text-decoration: none; border-radius: 5px; font-weight: bold;">Quản lý công việc của tôi</a>
    </div>
  `;
};

module.exports = { 
  sendEmail, 
  getInvitationTemplate, 
  getNewJobMatchTemplate, 
  getForgotPasswordTemplate,
  getNewProposalTemplate
};
