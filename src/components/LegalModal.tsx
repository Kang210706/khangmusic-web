import { useEffect } from 'react';
import { FileText, Mail, ShieldCheck, X } from 'lucide-react';
import { siteConfig } from '../config/siteConfig';

export type LegalTab = 'privacy' | 'terms';

export function LegalModal({
  activeTab,
  onTabChange,
  onClose,
}: {
  activeTab: LegalTab;
  onTabChange: (tab: LegalTab) => void;
  onClose: () => void;
}) {
  useEffect(() => {
    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', onKey);
    return () => {
      document.body.style.overflow = prevOverflow;
      window.removeEventListener('keydown', onKey);
    };
  }, [onClose]);

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-label={
        activeTab === 'privacy'
          ? 'Chính sách bảo mật dữ liệu cá nhân'
          : 'Điều khoản sử dụng'
      }
      onClick={onClose}
      className="fixed inset-0 z-[60] flex items-center justify-center bg-black/85 p-3 sm:p-5"
    >
      <div
        onClick={(e) => e.stopPropagation()}
        className="relative flex max-h-[88dvh] w-full max-w-2xl flex-col overflow-hidden rounded-[22px] border border-white/15 bg-[#0D111A] text-left shadow-2xl shadow-black/70"
      >
        {/* Header */}
        <div className="flex items-start justify-between gap-3 border-b border-white/[0.08] px-5 py-4 sm:px-6">
          <div className="flex items-center gap-3">
            <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl border border-sky-400/30 bg-sky-500/15 text-[#38BDF8]">
              {activeTab === 'privacy' ? (
                <ShieldCheck className="h-4 w-4" />
              ) : (
                <FileText className="h-4 w-4" />
              )}
            </div>
            <div>
              <h2 className="text-base font-bold text-[#F8FAFC]">
                {activeTab === 'privacy'
                  ? 'Chính sách bảo mật dữ liệu cá nhân'
                  : 'Điều khoản sử dụng'}
              </h2>
              <p className="text-xs text-slate-400">
                Tuân thủ Luật 91/2025/QH15 &amp; Nghị định 356/2025/NĐ-CP (hiệu lực 01/01/2026)
              </p>
            </div>
          </div>

          <button
            type="button"
            onClick={onClose}
            aria-label="Đóng"
            className="inline-flex h-8 w-8 shrink-0 items-center justify-center rounded-lg border border-white/10 bg-white/[0.04] text-slate-300 transition-colors hover:border-white/25 hover:text-white"
          >
            <X className="h-4 w-4" />
          </button>
        </div>

        {/* Tab Bar */}
        <div className="border-b border-white/[0.08] bg-[#090C13] px-5 py-2.5 sm:px-6">
          <div
            role="tablist"
            aria-label="Chọn văn bản pháp lý"
            className="inline-grid w-full grid-cols-2 gap-1.5 rounded-xl border border-white/10 bg-[#07080C] p-1 sm:w-auto"
          >
            <button
              type="button"
              role="tab"
              aria-selected={activeTab === 'privacy'}
              onClick={() => onTabChange('privacy')}
              className={`rounded-lg px-3.5 py-1.5 text-xs font-semibold transition-colors ${
                activeTab === 'privacy'
                  ? 'bg-sky-500 text-slate-950'
                  : 'text-slate-300 hover:text-white'
              }`}
            >
              Chính sách bảo mật
            </button>
            <button
              type="button"
              role="tab"
              aria-selected={activeTab === 'terms'}
              onClick={() => onTabChange('terms')}
              className={`rounded-lg px-3.5 py-1.5 text-xs font-semibold transition-colors ${
                activeTab === 'terms'
                  ? 'bg-sky-500 text-slate-950'
                  : 'text-slate-300 hover:text-white'
              }`}
            >
              Điều khoản sử dụng
            </button>
          </div>
        </div>

        {/* Scrollable Body */}
        <div className="overflow-y-auto px-5 py-5 text-[13px] leading-relaxed text-slate-300 sm:px-6">
          {activeTab === 'privacy' ? (
            <div className="space-y-4">
              <section className="rounded-xl border border-white/[0.08] bg-[#121722] p-4">
                <h3 className="text-sm font-bold text-[#F8FAFC]">
                  1. Cơ sở pháp lý &amp; Bên kiểm soát dữ liệu
                </h3>
                <p className="mt-1.5">
                  Chính sách này được xây dựng và áp dụng theo{' '}
                  <strong className="text-white">
                    Luật Bảo vệ dữ liệu cá nhân số 91/2025/QH15
                  </strong>{' '}
                  (thông qua ngày 26/06/2025) và{' '}
                  <strong className="text-white">
                    Nghị định số 356/2025/NĐ-CP
                  </strong>{' '}
                  (có hiệu lực từ ngày 01/01/2026, thay thế Nghị định 13/2023/NĐ-CP).
                </p>
                <ul className="mt-2.5 space-y-1 text-xs text-slate-300">
                  <li>
                    • <strong className="text-white">Bên kiểm soát &amp; xử lý dữ liệu:</strong>{' '}
                    Nguyễn Trọng Khang (Khang Music)
                  </li>
                  <li>
                    • <strong className="text-white">Email tiếp nhận yêu cầu quyền dữ liệu:</strong>{' '}
                    <a
                      href={`mailto:${siteConfig.brand.email}`}
                      className="font-mono text-sky-300 underline hover:text-sky-200"
                    >
                      {siteConfig.brand.email}
                    </a>
                  </li>
                </ul>
              </section>

              <section className="space-y-2.5">
                <h3 className="text-sm font-bold text-[#F8FAFC]">
                  2. Danh mục dữ liệu thu thập &amp; Mục đích xử lý
                </h3>

                <div className="rounded-xl border border-white/[0.08] bg-[#121722] p-3.5">
                  <h4 className="text-xs font-bold uppercase tracking-wider text-sky-300">
                    A. Ứng dụng Khang Music (Android, iOS &amp; Windows)
                  </h4>
                  <ul className="mt-2 space-y-1.5 text-xs text-slate-300">
                    <li>
                      • <strong className="text-white">Tài khoản xác thực (auth):</strong> Email và
                      tên hiển thị để đăng nhập và nhận diện phiên làm việc giữa các thiết bị.
                    </li>
                    <li>
                      • <strong className="text-white">Bảng user_library (Supabase):</strong> Lưu
                      danh sách bài hát đã thích (<code className="text-sky-200">liked_songs</code>),
                      playlist (<code className="text-sky-200">playlists</code>), lịch sử đồng bộ (
                      <code className="text-sky-200">history</code>), cài đặt (
                      <code className="text-sky-200">settings</code>) và nghệ sĩ theo dõi (
                      <code className="text-sky-200">followedArtists</code>) nhằm đồng bộ thư viện
                      cá nhân trên nhiều thiết bị.
                    </li>
                    <li>
                      • <strong className="text-white">Bảng play_history (Supabase):</strong> Ghi
                      nhận lịch sử phát nhạc (<code className="text-sky-200">user_id</code>,{' '}
                      <code className="text-sky-200">video_id</code>,{' '}
                      <code className="text-sky-200">title</code>,{' '}
                      <code className="text-sky-200">artist</code>,{' '}
                      <code className="text-sky-200">thumbnail_url</code>,{' '}
                      <code className="text-sky-200">duration_seconds</code>,{' '}
                      <code className="text-sky-200">played_at</code>) chỉ để gợi ý âm nhạc theo gu
                      và hiển thị thống kê nghe nhạc.
                    </li>
                    <li>
                      • <strong className="text-white">Lưu trữ cục bộ trên thiết bị:</strong> Tệp
                      nhạc ngoại tuyến, bộ nhớ đệm phát nhạc và ảnh đại diện được lưu trực tiếp trên
                      thiết bị của bạn.
                    </li>
                  </ul>
                </div>

                <div className="rounded-xl border border-white/[0.08] bg-[#121722] p-3.5">
                  <h4 className="text-xs font-bold uppercase tracking-wider text-sky-300">
                    B. Trang web Khang Music (khangmusic-web.vercel.app)
                  </h4>
                  <ul className="mt-2 space-y-1.5 text-xs text-slate-300">
                    <li>
                      • <strong className="text-white">Biểu mẫu Góp ý &amp; Báo lỗi:</strong> Email
                      hoặc tên (nếu bạn tự nguyện nhập) cùng nội dung phản hồi được truyền qua dịch
                      vụ Web3Forms tới{' '}
                      <span className="font-mono text-sky-200">{siteConfig.brand.email}</span> chỉ
                      nhằm mục đích tiếp nhận phản hồi và khắc phục lỗi.
                    </li>
                    <li>
                      • <strong className="text-white">Đo lường ẩn danh:</strong> Vercel Analytics
                      và Vercel Speed Insights ghi nhận số liệu hiệu năng và lượt truy cập ẩn danh,
                      không định danh cá nhân người dùng.
                    </li>
                  </ul>
                </div>
              </section>

              <section className="space-y-2">
                <h3 className="text-sm font-bold text-[#F8FAFC]">
                  3. Quyền của chủ thể dữ liệu &amp; Thời hạn xử lý (Điều 5 Nghị định 356/2025/NĐ-CP)
                </h3>
                <p className="text-xs text-slate-300">
                  Theo Khoản 1 Điều 4 Luật 91/2025/QH15, bạn có quyền được biết, đồng ý hoặc rút lại
                  sự đồng ý, xem/chỉnh sửa, xóa dữ liệu, hạn chế/phản đối xử lý và khiếu nại theo
                  quy định pháp luật. Mọi yêu cầu hợp lệ gửi tới{' '}
                  <span className="font-mono text-sky-200">{siteConfig.brand.email}</span> hoặc thực
                  hiện trực tiếp trong mục Cài đặt của ứng dụng sẽ được xử lý đúng thời hạn luật
                  định:
                </p>

                <div className="grid gap-2 sm:grid-cols-2">
                  <div className="rounded-xl border border-white/[0.08] bg-[#121722] p-3 text-xs">
                    <p className="font-semibold text-white">Phản hồi &amp; hướng dẫn ban đầu</p>
                    <p className="mt-0.5 font-mono text-sky-300">02 ngày làm việc</p>
                  </div>
                  <div className="rounded-xl border border-white/[0.08] bg-[#121722] p-3 text-xs">
                    <p className="font-semibold text-white">Cung cấp, xem, chỉnh sửa dữ liệu</p>
                    <p className="mt-0.5 font-mono text-sky-300">
                      10 ngày (tối đa 15 ngày nếu qua bên thứ ba)
                    </p>
                  </div>
                  <div className="rounded-xl border border-white/[0.08] bg-[#121722] p-3 text-xs">
                    <p className="font-semibold text-white">
                      Rút lại đồng ý, hạn chế / phản đối xử lý
                    </p>
                    <p className="mt-0.5 font-mono text-sky-300">
                      15 ngày (tối đa 20 ngày nếu qua bên thứ ba)
                    </p>
                  </div>
                  <div className="rounded-xl border border-white/[0.08] bg-[#121722] p-3 text-xs">
                    <p className="font-semibold text-white">Xóa dữ liệu cá nhân</p>
                    <p className="mt-0.5 font-mono text-sky-300">
                      20 ngày (tối đa 30 ngày nếu qua bên thứ ba)
                    </p>
                  </div>
                </div>

                <p className="text-xs text-slate-400">
                  Lưu ý: Việc rút lại sự đồng ý không có hiệu lực hồi tố đối với hoạt động xử lý dữ
                  liệu đã được thực hiện hợp pháp trước thời điểm bạn gửi yêu cầu rút lại.
                </p>
              </section>

              <section className="rounded-xl border border-white/[0.08] bg-[#121722] p-3.5 text-xs">
                <h3 className="text-sm font-bold text-[#F8FAFC]">
                  4. Lưu giữ, bảo mật &amp; Xóa dữ liệu
                </h3>
                <p className="mt-1.5 text-slate-300">
                  Dữ liệu đồng bộ đám mây chỉ được lưu trong thời gian bạn duy trì tài khoản. Bạn có
                  thể sử dụng nút{' '}
                  <strong className="text-white">
                    “Rút lại đồng ý &amp; Xóa dữ liệu đám mây”
                  </strong>{' '}
                  ngay trong ứng dụng Khang Music (xóa toàn bộ bản ghi thuộc tài khoản tại{' '}
                  <code className="text-sky-200">user_library</code> và{' '}
                  <code className="text-sky-200">play_history</code>) hoặc gửi email tới{' '}
                  <a
                    href={`mailto:${siteConfig.brand.email}`}
                    className="font-mono text-sky-300 underline"
                  >
                    {siteConfig.brand.email}
                  </a>
                  .
                </p>
              </section>
            </div>
          ) : (
            <div className="space-y-4">
              <section className="rounded-xl border border-white/[0.08] bg-[#121722] p-4">
                <h3 className="text-sm font-bold text-[#F8FAFC]">
                  1. Chấp nhận điều khoản &amp; Phạm vi sử dụng
                </h3>
                <p className="mt-1.5 text-xs leading-relaxed text-slate-300">
                  Khang Music là ứng dụng và trang web cung cấp trải nghiệm nghe nhạc phục vụ mục
                  đích cá nhân, phi thương mại. Khi tải về, cài đặt, đăng nhập tài khoản hoặc gửi
                  góp ý trên trang web, bạn xác nhận đã đọc và đồng ý với Điều khoản sử dụng này cùng
                  Chính sách bảo mật dữ liệu cá nhân theo Luật 91/2025/QH15 và Nghị định
                  356/2025/NĐ-CP.
                </p>
              </section>

              <section className="rounded-xl border border-white/[0.08] bg-[#121722] p-4">
                <h3 className="text-sm font-bold text-[#F8FAFC]">
                  2. Quyền sở hữu &amp; Trách nhiệm người dùng
                </h3>
                <ul className="mt-2 space-y-1.5 text-xs text-slate-300">
                  <li>
                    • Không sử dụng Khang Music cho mục đích thương mại trái phép, phát tán nội dung
                    vi phạm pháp luật hoặc can thiệp phá hoại hạ tầng dịch vụ.
                  </li>
                  <li>
                    • Tự bảo mật thông tin đăng nhập tài khoản đồng bộ và thiết bị cá nhân của bạn.
                  </li>
                  <li>
                    • Mọi nội dung âm thanh/hình ảnh được truy xuất từ các nguồn bên thứ ba thuộc
                    quyền sở hữu của các chủ thể bản quyền tương ứng.
                  </li>
                </ul>
              </section>

              <section className="rounded-xl border border-white/[0.08] bg-[#121722] p-4">
                <h3 className="text-sm font-bold text-[#F8FAFC]">
                  3. Giới hạn trách nhiệm &amp; Luật áp dụng
                </h3>
                <p className="mt-1.5 text-xs leading-relaxed text-slate-300">
                  Khang Music nỗ lực duy trì luồng phát ổn định và bảo vệ dữ liệu người dùng bằng các
                  biện pháp kỹ thuật phù hợp, nhưng không chịu trách nhiệm đối với gián đoạn phát
                  sinh từ thay đổi kỹ thuật của nền tảng bên thứ ba hoặc kết nối mạng phía người
                  dùng. Điều khoản này được điều chỉnh bởi pháp luật nước Cộng hòa Xã hội Chủ nghĩa
                  Việt Nam.
                </p>
              </section>

              <section className="rounded-xl border border-white/[0.08] bg-[#121722] p-4">
                <h3 className="text-sm font-bold text-[#F8FAFC]">4. Liên hệ &amp; Chấm dứt</h3>
                <p className="mt-1.5 text-xs leading-relaxed text-slate-300">
                  Bạn có thể ngừng sử dụng ứng dụng và yêu cầu xóa toàn bộ dữ liệu bất kỳ lúc nào.
                  Mọi thắc mắc hoặc yêu cầu pháp lý vui lòng gửi về{' '}
                  <a
                    href={`mailto:${siteConfig.brand.email}`}
                    className="font-mono text-sky-300 underline"
                  >
                    {siteConfig.brand.email}
                  </a>
                  .
                </p>
              </section>
            </div>
          )}
        </div>

        {/* Footer Actions */}
        <div className="flex flex-wrap items-center justify-between gap-3 border-t border-white/[0.08] bg-[#090C13] px-5 py-3.5 sm:px-6">
          <a
            href={`mailto:${siteConfig.brand.email}`}
            className="inline-flex items-center gap-1.5 text-xs font-medium text-sky-300 transition-colors hover:text-sky-200"
          >
            <Mail className="h-3.5 w-3.5" />
            <span>{siteConfig.brand.email}</span>
          </a>

          <button
            type="button"
            onClick={onClose}
            className="rounded-xl bg-[#F8FAFC] px-4 py-2 text-xs font-bold text-[#07080C] transition-colors hover:bg-white"
          >
            Đã hiểu &amp; Đóng
          </button>
        </div>
      </div>
    </div>
  );
}
