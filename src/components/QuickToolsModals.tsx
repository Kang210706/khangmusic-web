import { useEffect, useState } from 'react';
import QRCode from 'qrcode';
import {
  Check,
  Copy,
  ExternalLink,
  History,
  Loader2,
  Mail,
  MessageSquarePlus,
  QrCode,
  Send,
  Smartphone,
  X,
} from 'lucide-react';
import { siteConfig } from '../config/siteConfig';

function ModalShell({
  title,
  subtitle,
  icon,
  onClose,
  children,
}: {
  title: string;
  subtitle?: string;
  icon: React.ReactNode;
  onClose: () => void;
  children: React.ReactNode;
}) {
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [onClose]);

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-label={title}
      onClick={onClose}
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/82 p-4"
    >
      <div
        onClick={(e) => e.stopPropagation()}
        className="relative w-full max-w-md overflow-hidden rounded-[22px] border border-white/15 bg-gradient-to-b from-[#0F172A] to-[#080C14] p-5 text-left shadow-2xl sm:p-6"
      >
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-x-10 top-0 h-px bg-gradient-to-r from-transparent via-sky-400/60 to-transparent"
        />

        <div className="flex items-start justify-between gap-3 border-b border-white/[0.08] pb-3.5">
          <div className="flex items-center gap-2.5">
            <div className="flex h-9 w-9 items-center justify-center rounded-xl border border-sky-400/30 bg-sky-500/15 text-[#38BDF8]">
              {icon}
            </div>
            <div>
              <h3 className="text-base font-bold text-white">{title}</h3>
              {subtitle && <p className="text-xs text-slate-400">{subtitle}</p>}
            </div>
          </div>

          <button
            type="button"
            onClick={onClose}
            aria-label="Đóng"
            className="inline-flex h-8 w-8 items-center justify-center rounded-lg border border-white/10 bg-white/[0.04] text-slate-300 transition-colors hover:border-white/25 hover:text-white"
          >
            <X className="h-4 w-4" />
          </button>
        </div>

        <div className="mt-4">{children}</div>
      </div>
    </div>
  );
}

/* ============================================================================
 * 1. QR DOWNLOAD MODAL (Android .apk & iOS .ipa)
 * ========================================================================== */
export function QrDownloadModal({
  androidUrl,
  iosUrl,
  mobileVersion,
  onClose,
}: {
  androidUrl: string;
  iosUrl: string;
  mobileVersion: string;
  onClose: () => void;
}) {
  const [target, setTarget] = useState<'android' | 'ios'>('android');
  const [qrDataUrl, setQrDataUrl] = useState<string>('');
  const [copied, setCopied] = useState(false);

  const activeUrl = target === 'android' ? androidUrl : iosUrl;

  useEffect(() => {
    let active = true;
    QRCode.toDataURL(activeUrl, {
      width: 240,
      margin: 2,
      color: { dark: '#05070B', light: '#FFFFFF' },
    })
      .then((url) => {
        if (active) setQrDataUrl(url);
      })
      .catch(() => {
        if (active) setQrDataUrl('');
      });
    return () => {
      active = false;
    };
  }, [activeUrl]);

  const handleCopy = async () => {
    try {
      await navigator.clipboard.writeText(activeUrl);
      setCopied(true);
      window.setTimeout(() => setCopied(false), 1600);
    } catch {
      // Ignore clipboard errors
    }
  };

  return (
    <ModalShell
      title="Quét QR tải trên điện thoại"
      subtitle={`Phiên bản Mobile v${mobileVersion}`}
      icon={<QrCode className="h-4 w-4" />}
      onClose={onClose}
    >
      <div className="grid grid-cols-2 gap-1.5 rounded-xl border border-white/10 bg-[#060A13] p-1">
        <button
          type="button"
          onClick={() => setTarget('android')}
          className={`rounded-lg py-2 text-xs font-semibold transition-colors ${
            target === 'android'
              ? 'bg-sky-500 text-slate-950'
              : 'text-slate-300 hover:text-white'
          }`}
        >
          Android (.apk)
        </button>
        <button
          type="button"
          onClick={() => setTarget('ios')}
          className={`rounded-lg py-2 text-xs font-semibold transition-colors ${
            target === 'ios'
              ? 'bg-sky-500 text-slate-950'
              : 'text-slate-300 hover:text-white'
          }`}
        >
          iOS (.ipa)
        </button>
      </div>

      <div className="mt-4 flex flex-col items-center">
        <div className="rounded-2xl bg-white p-3 shadow-lg">
          {qrDataUrl ? (
            <img
              src={qrDataUrl}
              alt={`Mã QR tải ${target === 'android' ? 'Android APK' : 'iOS IPA'}`}
              width={216}
              height={216}
              className="h-[216px] w-[216px]"
            />
          ) : (
            <div className="flex h-[216px] w-[216px] items-center justify-center text-xs text-slate-500">
              Đang tạo mã QR...
            </div>
          )}
        </div>

        <p className="mt-3 text-center text-xs text-slate-300">
          Mở camera điện thoại và quét để tải trực tiếp tệp{' '}
          <span className="font-mono font-semibold text-sky-300">
            {target === 'android' ? 'KhangMusic.apk' : 'KhangMusic-iOS.ipa'}
          </span>
          .
        </p>

        <button
          type="button"
          onClick={handleCopy}
          className="mt-3 inline-flex items-center gap-1.5 rounded-xl border border-white/15 bg-white/[0.06] px-3.5 py-2 text-xs font-semibold text-slate-200 transition-colors hover:border-sky-400/50 hover:text-white"
        >
          {copied ? (
            <>
              <Check className="h-3.5 w-3.5 text-emerald-400" />
              <span className="text-emerald-300">Đã sao chép đường link</span>
            </>
          ) : (
            <>
              <Copy className="h-3.5 w-3.5 text-[#38BDF8]" />
              <span>Sao chép link tải</span>
            </>
          )}
        </button>
      </div>
    </ModalShell>
  );
}

/* ============================================================================
 * 2. CHANGELOG MODAL
 * ========================================================================== */
export function ChangelogModal({
  mobileVersion,
  buildNumber,
  releaseDate,
  releaseNotes,
  windowsVersion,
  onClose,
}: {
  mobileVersion: string;
  buildNumber: number;
  releaseDate: string;
  releaseNotes: string;
  windowsVersion: string;
  onClose: () => void;
}) {
  return (
    <ModalShell
      title="Lịch sử phiên bản"
      subtitle="Thông tin cập nhật mới nhất"
      icon={<History className="h-4 w-4" />}
      onClose={onClose}
    >
      <div className="space-y-3">
        <div className="rounded-xl border border-sky-400/25 bg-sky-500/[0.06] p-3.5">
          <div className="flex items-center justify-between gap-2">
            <span className="inline-flex items-center gap-1.5 text-xs font-bold text-white">
              <Smartphone className="h-3.5 w-3.5 text-[#38BDF8]" />
              Mobile (Android &amp; iOS) v{mobileVersion}
            </span>
            <span className="rounded-full border border-sky-400/30 bg-sky-500/15 px-2 py-0.5 font-mono text-[10px] text-sky-200">
              Build {buildNumber} • {releaseDate}
            </span>
          </div>
          <p className="mt-2 whitespace-pre-line text-xs leading-relaxed text-slate-300">
            {releaseNotes ||
              '- Sửa dứt điểm lỗi nhạc tắt ở giây 40.\n- Nâng cấp EQ 10 dải tần, Vang và 8D Audio.\n- Tối ưu tải nhạc <1s và giao diện mượt mà.'}
          </p>
        </div>

        <div className="flex items-center justify-between rounded-xl border border-white/10 bg-white/[0.03] px-3.5 py-2.5 text-xs">
          <span className="font-semibold text-slate-200">
            Windows Desktop ({windowsVersion || 'Mới nhất'})
          </span>
          <a
            href={siteConfig.brand.releasesUrl}
            target="_blank"
            rel="noreferrer"
            className="inline-flex items-center gap-1 font-medium text-sky-300 hover:text-sky-200"
          >
            <span>Xem trên GitHub</span>
            <ExternalLink className="h-3 w-3" />
          </a>
        </div>
      </div>
    </ModalShell>
  );
}

/* ============================================================================
 * 3. FEEDBACK MODAL (Gửi trực tiếp về email khang.nguyen.eng@gmail.com)
 * ========================================================================== */
export function FeedbackModal({
  defaultPlatform,
  onClose,
}: {
  defaultPlatform: 'windows' | 'android' | 'ios';
  onClose: () => void;
}) {
  const [category, setCategory] = useState<'Báo lỗi' | 'Đề xuất' | 'Góp ý'>('Góp ý');
  const [platform, setPlatform] = useState<'Windows' | 'Android' | 'iOS' | 'Web'>(
    defaultPlatform === 'android'
      ? 'Android'
      : defaultPlatform === 'ios'
      ? 'iOS'
      : 'Windows'
  );
  const [senderEmail, setSenderEmail] = useState('');
  const [message, setMessage] = useState('');
  const [honeypot, setHoneypot] = useState('');
  const [status, setStatus] = useState<'idle' | 'sending' | 'sent' | 'error'>('idle');
  const [errorMsg, setErrorMsg] = useState('');

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (honeypot) return;
    if (message.trim().length < 5) {
      setErrorMsg('Vui lòng nhập nội dung góp ý ít nhất 5 ký tự.');
      return;
    }

    setStatus('sending');
    setErrorMsg('');

    const controller = new AbortController();
    const timer = window.setTimeout(() => controller.abort(), 8000);

    try {
      const formData = new FormData();
      formData.append('_subject', `[Khang Music] ${category} (${platform})`);
      formData.append('_template', 'table');
      formData.append('_captcha', 'false');
      formData.append('_honey', honeypot);
      formData.append('loai', category);
      formData.append('nen_tang', platform);
      formData.append('email_lien_he', senderEmail.trim() || 'Ẩn danh');
      formData.append('noi_dung', message.trim());
      if (typeof navigator !== 'undefined') {
        formData.append('trinh_duyet', navigator.userAgent);
      }

      const res = await fetch(
        `https://formsubmit.co/ajax/${encodeURIComponent(siteConfig.brand.email)}`,
        {
          method: 'POST',
          headers: { Accept: 'application/json' },
          body: formData,
          signal: controller.signal,
        }
      );

      const data = (await res.json().catch(() => null)) as {
        success?: string | boolean;
        message?: string;
      } | null;

      if (!res.ok || (data && data.success !== 'true' && data.success !== true)) {
        throw new Error(data?.message || `HTTP ${res.status}`);
      }
      setStatus('sent');
    } catch (err) {
      setStatus('error');
      const isAbort = err instanceof DOMException && err.name === 'AbortError';
      const detail = err instanceof Error ? err.message : '';
      if (detail.toLowerCase().includes('activate')) {
        setErrorMsg(
          'FormSubmit đang chờ xác nhận email kích hoạt lần đầu. Bạn có thể bấm nút bên dưới để gửi ngay qua Email.'
        );
      } else if (isAbort) {
        setErrorMsg(
          'Kết nối tới máy chủ gửi thư quá chậm (quá 8 giây). Bạn bấm nút bên dưới để gửi ngay qua Email.'
        );
      } else {
        setErrorMsg(
          'Không thể gửi tự động lúc này. Bạn có thể bấm nút bên dưới để gửi ngay qua ứng dụng Email.'
        );
      }
    } finally {
      window.clearTimeout(timer);
    }
  };

  const mailtoHref = `mailto:${siteConfig.brand.email}?subject=${encodeURIComponent(
    `[Khang Music] ${category} (${platform})`
  )}&body=${encodeURIComponent(message.trim())}`;

  return (
    <ModalShell
      title="Góp ý & Báo lỗi"
      subtitle={`Gửi thẳng về ${siteConfig.brand.email}`}
      icon={<MessageSquarePlus className="h-4 w-4" />}
      onClose={onClose}
    >
      {status === 'sent' ? (
        <div className="space-y-4 py-3 text-center">
          <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-full border border-emerald-400/40 bg-emerald-500/15 text-emerald-400">
            <Check className="h-6 w-6" />
          </div>
          <div>
            <p className="text-sm font-bold text-white">Đã gửi góp ý thành công!</p>
            <p className="mt-1 text-xs text-slate-300">
              Cảm ơn bạn đã đóng góp để Khang Music ngày càng tốt hơn.
            </p>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="w-full rounded-xl bg-[#F0F9FF] py-2.5 text-sm font-bold text-[#05070B] transition-colors hover:bg-white"
          >
            Đóng
          </button>
        </div>
      ) : (
        <form onSubmit={handleSubmit} className="space-y-3.5">
          {/* Anti-spam honeypot */}
          <input
            type="text"
            name="_honey"
            value={honeypot}
            onChange={(e) => setHoneypot(e.target.value)}
            tabIndex={-1}
            autoComplete="off"
            className="hidden"
          />

          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="mb-1.5 block text-[11px] font-semibold uppercase tracking-wider text-slate-400">
                Loại
              </label>
              <div className="flex flex-wrap gap-1.5">
                {(['Góp ý', 'Báo lỗi', 'Đề xuất'] as const).map((item) => (
                  <button
                    key={item}
                    type="button"
                    onClick={() => setCategory(item)}
                    className={`rounded-lg border px-2.5 py-1 text-xs font-medium transition-colors ${
                      category === item
                        ? 'border-sky-400/50 bg-sky-500/20 text-sky-200'
                        : 'border-white/10 bg-white/[0.03] text-slate-300 hover:border-white/25'
                    }`}
                  >
                    {item}
                  </button>
                ))}
              </div>
            </div>

            <div>
              <label className="mb-1.5 block text-[11px] font-semibold uppercase tracking-wider text-slate-400">
                Nền tảng
              </label>
              <select
                value={platform}
                onChange={(e) =>
                  setPlatform(e.target.value as 'Windows' | 'Android' | 'iOS' | 'Web')
                }
                className="w-full rounded-lg border border-white/15 bg-[#060A13] px-2.5 py-1.5 text-xs font-medium text-white focus:border-sky-400 focus:outline-none"
              >
                <option value="Windows">Windows</option>
                <option value="Android">Android</option>
                <option value="iOS">iOS</option>
                <option value="Web">Trang Web</option>
              </select>
            </div>
          </div>

          <div>
            <label
              htmlFor="feedback-email"
              className="mb-1 block text-[11px] font-semibold uppercase tracking-wider text-slate-400"
            >
              Email hoặc tên của bạn (không bắt buộc)
            </label>
            <input
              id="feedback-email"
              type="text"
              value={senderEmail}
              onChange={(e) => setSenderEmail(e.target.value)}
              placeholder="Để Khang phản hồi lại nếu cần..."
              className="w-full rounded-xl border border-white/15 bg-[#060A13] px-3 py-2 text-xs text-white placeholder-slate-500 focus:border-sky-400 focus:outline-none"
            />
          </div>

          <div>
            <label
              htmlFor="feedback-message"
              className="mb-1 block text-[11px] font-semibold uppercase tracking-wider text-slate-400"
            >
              Nội dung chi tiết *
            </label>
            <textarea
              id="feedback-message"
              rows={4}
              required
              value={message}
              onChange={(e) => setMessage(e.target.value)}
              placeholder="Mô tả lỗi bạn gặp hoặc tính năng bạn muốn có..."
              className="w-full resize-none rounded-xl border border-white/15 bg-[#060A13] px-3 py-2.5 text-xs leading-relaxed text-white placeholder-slate-500 focus:border-sky-400 focus:outline-none"
            />
          </div>

          {errorMsg && (
            <div className="rounded-xl border border-rose-400/30 bg-rose-500/10 px-3 py-2 text-xs text-rose-200">
              <p>{errorMsg}</p>
              {status === 'error' && (
                <a
                  href={mailtoHref}
                  className="mt-1.5 inline-flex items-center gap-1.5 font-semibold text-sky-300 underline"
                >
                  <Mail className="h-3.5 w-3.5" />
                  <span>Mở ứng dụng Email để gửi</span>
                </a>
              )}
            </div>
          )}

          <button
            type="submit"
            disabled={status === 'sending'}
            className="inline-flex w-full items-center justify-center gap-2 rounded-xl bg-[#F0F9FF] px-4 py-2.5 text-sm font-bold text-[#05070B] transition-colors hover:bg-white disabled:opacity-60"
          >
            {status === 'sending' ? (
              <>
                <Loader2 className="h-4 w-4 animate-spin text-[#0EA5E9]" />
                <span>Đang gửi...</span>
              </>
            ) : (
              <>
                <Send className="h-4 w-4 text-[#0EA5E9]" />
                <span>Gửi góp ý ngay</span>
              </>
            )}
          </button>
        </form>
      )}
    </ModalShell>
  );
}
