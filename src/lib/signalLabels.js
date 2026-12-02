// Tên dễ hiểu của từng tín hiệu để hiện cho người dùng. Mã id (vay_ho, otp...) chỉ dùng nội bộ.
// Tín hiệu mới chưa có tên ở đây thì UI hiện "Tín hiệu khác", không bao giờ hiện mã.
const LABELS = {
  vay_ho: 'Nhờ vay hộ, nhận tiền hộ',
  thuong_qr: 'Hứa hoa hồng, quét mã QR',
  otp: 'Đòi mã OTP, mã xác thực',
  giai_ngan: 'Giải ngân, xác minh tài khoản',
  gia_momo_bank: 'Tự xưng nhân viên ngân hàng, ví',
  tien_treo: 'Tiền bị treo, tài khoản bị khóa',
  login_la: 'Giục đăng nhập qua link',
  link_rut_gon: 'Link rút gọn',
  link_gia_mao: 'Tên miền đáng ngờ',
  gap: 'Giục gấp, bảo giữ bí mật',
  bao_mat: 'Hỏi mật khẩu, giấy tờ',
  nho_chuyen_tien: 'Nhờ chuyển tiền giúp',
  hua_tra: 'Hứa trả lại ngay',
  ke_kho_tien: 'Kể khó, đang cần tiền',
  de_doa_no: 'Đe dọa bôi nhọ, đòi nợ',
  gia_danh_co_quan: 'Tự xưng công an, cơ quan pháp luật',
  chuyen_tien_tam_giu: 'Đòi chuyển tiền vào tài khoản "tạm giữ"',
  cai_app_la: 'Dụ cài ứng dụng, chia sẻ màn hình',
  loi_nhuan_cao: 'Hứa lợi nhuận cao, trúng thưởng',
  nap_tien_truoc: 'Đòi nạp tiền, đóng phí trước',
  cho_thue_tai_khoan: 'Nhờ nhận tiền hộ, mượn tài khoản',
}
export function signalLabel(id) {
  return LABELS[id] || 'Tín hiệu khác'
}
