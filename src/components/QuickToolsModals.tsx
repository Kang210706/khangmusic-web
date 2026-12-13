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
      aria-label={title}
      onClick={onClose}
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/82 p-4"
    >
      <div
        onClick={(e) => e.stopPropagation()}
        className="relative w-full max-w-md overflow-hidden rounded-[22px] border border-white/15 bg-[#0D111A] p-5 text-left shadow-2xl shadow-black/70 sm:p-6"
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
            <span className="rounded-full border border-sky-400/30 bg-sky-500/15 px-2 py-0.5 font-mono text-[11px] text-sky-200">
              Build {buildNumber} • {releaseDate}
            </span>
          </div>
          <p className="mt-2 whitespace-pre-line text-xs leading-relaxed text-slate-300">
            {releaseNotes ||
              (siteConfig.android as { fallbackReleaseNotes?: string }).fallbackReleaseNotes ||
              '- Sửa triệt để lỗi bấm chọn/chuyển bài mới lúc phát được lúc không và lỗi kẹt toàn bộ luồng phát sau khi một bài gặp sự cố trên cả iOS & Android.\n- Bổ sung giới hạn timeout an toàn cho các lệnh điều khiển trình phát và audio session trong KhangAudioHandler.\n- Tự động khởi tạo lại proxy cục bộ, giới hạn chính xác byte Range cho AVPlayer trên iOS, hủy ngay kết nối treo khi chuyển bài và hoàn thiện phục hồi lỗi ở AppState (v5.0.3).'}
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
const CATEGORY_ASCII_MAP: Record<'Góp ý' | 'Báo lỗi' | 'Đề xuất', string> = {
  'Góp ý': 'Feedback',
  'Báo lỗi': 'Bug Report',
  'Đề xuất': 'Feature Request',
};

function isProviderSuccess(data: unknown): boolean {
  if (!data || typeof data !== 'object') return false;
  const success = (data as { success?: unknown }).success;
  return success === true || success === 'true';
}

async function parseJsonSafe(res: Response): Promise<Record<string, unknown> | null> {
  const raw = await res.text();
  try {
    const parsed: unknown = JSON.parse(raw);
    return parsed && typeof parsed === 'object' ? (parsed as Record<string, unknown>) : null;
  } catch {
    return null;
  }
}

export function FeedbackModal({
  defaultPlatform,
  onOpenLegal,
  onClose,
}: {
  defaultPlatform: 'windows' | 'android' | 'ios';
  onOpenLegal?: (tab: 'privacy' | 'terms') => void;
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
  const [consentAccepted, setConsentAccepted] = useState(false);
  const [status, setStatus] = useState<'idle' | 'sending' | 'sent' | 'error'>('idle');
  const [errorMsg, setErrorMsg] = useState('');

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!consentAccepted) {
      setErrorMsg(
        'Vui lòng tích chọn đồng ý xử lý dữ liệu cá nhân theo Chính sách bảo mật trước khi gửi.'
      );
      return;
    }
    const trimmedMessage = message.trim();
    if (trimmedMessage.length < 5) {
      setErrorMsg('Vui lòng nhập nội dung góp ý ít nhất 5 ký tự.');
      return;
    }

    setStatus('sending');
    setErrorMsg('');

    const controller = new AbortController();
    const timer = window.setTimeout(() => controller.abort(), 14000);

    try {
      const contact = senderEmail.trim();
      const hasEmail = contact.includes('@');
      const subject = `[Khang Music] ${CATEGORY_ASCII_MAP[category]} / ${category} (${platform})`;
      const formattedMessage = `Loai: ${category}\nNen tang: ${platform}\nLien he: ${contact || 'An danh'}\n\n${trimmedMessage}`;

      // 1. Primary: Server proxy /api/feedback (Resend -> Web3Forms -> FormSubmit)
      try {
        const apiRes = await fetch('/api/feedback', {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json',
            Accept: 'application/json',
          },
          body: JSON.stringify({
            category,
            platform,
            senderEmail: contact,
            message: trimmedMessage,
            consentAccepted: true,
          }),
          signal: controller.signal,
        });
        const apiData = await parseJsonSafe(apiRes);
        if (apiRes.ok && apiData?.ok === true) {
          setStatus('sent');
          return;
        }
      } catch (apiErr) {
        if (apiErr instanceof DOMException && apiErr.name === 'AbortError') {
          throw apiErr;
        }
        // Any failed /api/feedback attempt falls through to client-side providers
      }

      // 2. Client fallback (a): Web3Forms JSON (strict boolean botcheck: false, non-empty email)
      let lastError = '';
      try {
        const w3Res = await fetch('https://api.web3forms.com/submit', {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json',
            Accept: 'application/json',
          },
          body: JSON.stringify({
            access_key: '90dffb20-272a-4c13-b93f-71a058fce96e',
            botcheck: false,
            subject,
            from_name: contact || 'Nguoi dung Khang Music',
            email: hasEmail ? contact : 'feedback@khangmusic.app',
            ...(hasEmail ? { replyto: contact } : {}),
            category,
            platform,
            message: formattedMessage,
          }),
          signal: controller.signal,
        });
        const w3Data = await parseJsonSafe(w3Res);
        if (w3Res.ok && isProviderSuccess(w3Data)) {
          setStatus('sent');
          return;
        }
        lastError = String(w3Data?.message || `HTTP ${w3Res.status}`);
      } catch (w3Err) {
        if (w3Err instanceof DOMException && w3Err.name === 'AbortError') {
          throw w3Err;
        }
        lastError = w3Err instanceof Error ? w3Err.message : 'Web3Forms error';
      }

      // 3. Client fallback (b): FormSubmit.co AJAX (strict success === true || 'true')
      const fsRes = await fetch(`https://formsubmit.co/ajax/${siteConfig.brand.email}`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Accept: 'application/json',
        },
        body: JSON.stringify({
          name: contact || 'Nguoi dung Khang Music',
          email: hasEmail ? contact : 'feedback@khangmusic.app',
          _subject: subject,
          _template: 'table',
          _captcha: 'false',
          ...(hasEmail ? { _replyto: contact } : {}),
          category,
          platform,
          message: formattedMessage,
        }),
        signal: controller.signal,
      });
      const fsData = await parseJsonSafe(fsRes);
      if (fsRes.ok && isProviderSuccess(fsData)) {
        setStatus('sent');
        return;
      }

      throw new Error(String(fsData?.message || lastError || `HTTP ${fsRes.status}`));
    } catch (err) {
      setStatus('error');
      const isAbort = err instanceof DOMException && err.name === 'AbortError';
      const detail = err instanceof Error ? err.message : '';
      setErrorMsg(
        isAbort
          ? 'Kết nối chậm (quá 14 giây). Vui lòng thử lại hoặc gửi nhanh qua Email bên dưới.'
          : `Không thể gửi tự động (${detail || 'lỗi mạng'}). Bạn có thể bấm nút bên dưới để gửi qua ứng dụng Email.`
      );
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

          <div className="rounded-xl border border-white/10 bg-[#07080C] p-3 text-xs leading-relaxed text-slate-300">
            <p>
              Thông tin góp ý (bao gồm email/tên nếu bạn nhập) được gửi tới{' '}
              <span className="font-mono text-sky-300">{siteConfig.brand.email}</span> qua{' '}
              <strong className="text-white">Web3Forms</strong> chỉ để tiếp nhận phản hồi và khắc
              phục lỗi theo Luật 91/2025/QH15 &amp; Nghị định 356/2025/NĐ-CP.
            </p>
            <label
              htmlFor="feedback-pdpl-consent"
              className="mt-2.5 flex cursor-pointer items-start gap-2.5 text-xs text-slate-200"
            >
              <input
                id="feedback-pdpl-consent"
                type="checkbox"
                checked={consentAccepted}
                onChange={(e) => {
                  setConsentAccepted(e.target.checked);
                  if (e.target.checked && errorMsg) setErrorMsg('');
                }}
                className="mt-0.5 h-4 w-4 shrink-0 cursor-pointer rounded border-white/30 bg-[#0D111A] accent-[#38BDF8]"
              />
              <span>
                Tôi đồng ý cho phép xử lý dữ liệu phản hồi theo{' '}
                <a
                  href="/privacy"
                  onClick={(e) => {
                    if (onOpenLegal) {
                      e.preventDefault();
                      onOpenLegal('privacy');
                    }
                  }}
                  className="font-semibold text-sky-300 underline hover:text-sky-200"
                >
                  Chính sách bảo mật
                </a>{' '}
                và{' '}
                <a
                  href="/terms"
                  onClick={(e) => {
                    if (onOpenLegal) {
                      e.preventDefault();
                      onOpenLegal('terms');
                    }
                  }}
                  className="font-semibold text-sky-300 underline hover:text-sky-200"
                >
                  Điều khoản sử dụng
                </a>
                .
              </span>
            </label>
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
            disabled={!consentAccepted || status === 'sending'}
            className="inline-flex w-full items-center justify-center gap-2 rounded-xl bg-[#F8FAFC] px-4 py-2.5 text-sm font-bold text-[#07080C] transition-colors hover:bg-white disabled:cursor-not-allowed disabled:opacity-45"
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
