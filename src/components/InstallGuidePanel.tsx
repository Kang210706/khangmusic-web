import { useRef, useState } from 'react';
import { motion, useMotionValue, useSpring, useTransform } from 'framer-motion';
import { ArrowRight, Check, Copy, Monitor, Smartphone, TabletSmartphone, Terminal } from 'lucide-react';
import { siteConfig } from '../config/siteConfig';

type PlatformTab = 'windows' | 'android' | 'ios';

interface GuideStep {
  num: string;
  title: string;
  content: React.ReactNode;
}

/**
 * Khung Hướng dẫn cài đặt 3 nền tảng (Windows / Android / iOS chi tiết):
 * - Cân đối với hero section (max-w-[680px])
 * - Nền tối sắc nét bg-[#070A11]/95, không dùng backdrop-filter blur nặng GPU
 * - Spotlight bám tọa độ chuột qua CSS variables -> 0 React re-render
 */
export function InstallGuidePanel() {
  const cardRef = useRef<HTMLDivElement | null>(null);
  const [activeTab, setActiveTab] = useState<PlatformTab>('ios');
  const [copiedSource, setCopiedSource] = useState(false);

  const normX = useMotionValue(0);
  const normY = useMotionValue(0);
  const rotateY = useSpring(useTransform(normX, [-0.5, 0.5], [-1.8, 1.8]), {
    stiffness: 220,
    damping: 26,
  });
  const rotateX = useSpring(useTransform(normY, [-0.5, 0.5], [1.8, -1.8]), {
    stiffness: 220,
    damping: 26,
  });

  const handleMouseMove = (e: React.MouseEvent<HTMLDivElement>) => {
    const el = cardRef.current;
    if (!el) return;
    const rect = el.getBoundingClientRect();
    const x = e.clientX - rect.left;
    const y = e.clientY - rect.top;
    el.style.setProperty('--mx', `${x}px`);
    el.style.setProperty('--my', `${y}px`);
    el.style.setProperty('--spot-opacity', '1');
    normX.set(x / rect.width - 0.5);
    normY.set(y / rect.height - 0.5);
  };

  const handleMouseLeave = () => {
    const el = cardRef.current;
    if (el) {
      el.style.setProperty('--spot-opacity', '0');
    }
    normX.set(0);
    normY.set(0);
  };

  const handleCopySource = async () => {
    try {
      await navigator.clipboard.writeText(siteConfig.ios.altStoreSourceUrl);
      setCopiedSource(true);
      window.setTimeout(() => setCopiedSource(false), 2000);
    } catch {
      // ignore clipboard errors on restricted contexts
    }
  };

  const windowsSteps: GuideStep[] = [
    {
      num: '01',
      title: 'Tải & chạy tệp cài đặt',
      content: (
        <>
          Tải về và mở tệp{' '}
          <code className="mx-0.5 inline-block rounded-md border border-sky-400/30 bg-sky-500/15 px-2 py-0.5 font-mono text-xs font-medium text-sky-200">
            {siteConfig.installGuide.installerFileName}
          </code>{' '}
          để bắt đầu cài đặt Khang Music lên Windows.
        </>
      ),
    },
    {
      num: '02',
      title: 'Bỏ qua cảnh báo SmartScreen',
      content: (
        <>
          Nếu Windows SmartScreen hiện cảnh báo bảo vệ, chọn{' '}
          <span className="mx-0.5 inline-flex items-center rounded-md border border-white/15 bg-white/10 px-2 py-0.5 font-mono text-xs font-semibold text-white">
            More info
          </span>{' '}
          <ArrowRight className="mx-0.5 inline h-3.5 w-3.5 text-[#38BDF8]" />{' '}
          <span className="mx-0.5 inline-flex items-center rounded-md border border-sky-400/40 bg-sky-400/20 px-2 py-0.5 font-mono text-xs font-semibold text-sky-100">
            Run anyway
          </span>{' '}
          để hoàn tất.
        </>
      ),
    },
  ];

  const androidSteps: GuideStep[] = [
    {
      num: '01',
      title: 'Tải tệp cài đặt Android',
      content: (
        <>
          Bấm nút <strong className="text-white">Android (.apk)</strong> ở trên để tải tệp{' '}
          <code className="mx-0.5 inline-block rounded-md border border-sky-400/30 bg-sky-500/15 px-2 py-0.5 font-mono text-xs font-medium text-sky-200">
            {siteConfig.android.fileName}
          </code>{' '}
          về máy.
        </>
      ),
    },
    {
      num: '02',
      title: 'Cấp quyền cài ứng dụng',
      content: (
        <>
          Mở tệp APK vừa tải. Nếu máy hỏi quyền, bật{' '}
          <span className="mx-0.5 inline-flex items-center rounded-md border border-white/15 bg-white/10 px-2 py-0.5 text-xs font-semibold text-white">
            Cho phép từ nguồn này
          </span>{' '}
          trong Cài đặt trình duyệt / Tệp tin.
        </>
      ),
    },
    {
      num: '03',
      title: 'Cài đè giữ nguyên dữ liệu',
      content: (
        <>
          Bấm <strong className="text-white">Cài đặt / Cập nhật</strong>. Nếu đã có bản cũ, hệ thống tự cài đè và giữ nguyên toàn bộ playlist, bài hát ngoại tuyến.
        </>
      ),
    },
  ];

  const iosSteps: GuideStep[] = [
    {
      num: '01',
      title: 'Chuẩn bị máy tính & Bật Developer Mode trên iPhone',
      content: (
        <>
          Trên Windows, cài <strong className="text-white">iTunes</strong> &amp; <strong className="text-white">iCloud</strong> (tải bản trực tiếp từ Apple, <em>không dùng Microsoft Store</em>). Cắm cáp iPhone vào máy tính, bấm <strong className="text-white">Tin cậy (Trust)</strong>. Trên iPhone, vào{' '}
          <span className="inline-block rounded-md border border-white/15 bg-white/10 px-1.5 py-0.5 text-xs font-semibold text-white">
            Cài đặt → Quyền riêng tư &amp; Bảo mật → Chế độ nhà phát triển (Developer Mode)
          </span>{' '}
          → Bật lên và khởi động lại iPhone.
        </>
      ),
    },
    {
      num: '02',
      title: 'Tải SideInstaller & cài SideStore.ipa lên iPhone',
      content: (
        <>
          Truy cập{' '}
          <a
            href="https://sidestore.io"
            target="_blank"
            rel="noreferrer"
            className="font-semibold text-[#38BDF8] underline decoration-sky-400/40 underline-offset-2 hover:text-sky-200"
          >
            sidestore.io
          </a>{' '}
          để tải <strong className="text-white">SideInstaller</strong> (hoặc AltServer) và tệp{' '}
          <code className="mx-0.5 inline-block rounded-md border border-sky-400/30 bg-sky-500/15 px-1.5 py-0.5 font-mono text-xs text-sky-200">
            SideStore.ipa
          </code>
          . Chạy SideInstaller, chọn iPhone của bạn, đăng nhập <strong className="text-white">Apple ID / iCloud</strong> để cài SideStore. Xong vào{' '}
          <span className="inline-block rounded-md border border-white/15 bg-white/10 px-1.5 py-0.5 text-xs font-semibold text-white">
            Cài đặt → Cài đặt chung → Quản lý VPN &amp; Thiết bị
          </span>{' '}
          → bấm <strong className="text-white">Tin cậy</strong> chứng chỉ Apple ID của bạn.
        </>
      ),
    },
    {
      num: '03',
      title: 'Pair thiết bị, cài Local VPN & đăng nhập iCloud trong SideStore',
      content: (
        <>
          Mở khóa màn hình iPhone khi vẫn cắm cáp, chạy <strong className="text-white">JitterbugPair</strong> trên máy tính để xuất tệp{' '}
          <code className="mx-0.5 inline-block rounded-md border border-white/15 bg-white/10 px-1.5 py-0.5 font-mono text-xs text-slate-200">
            .mobiledevicepairing
          </code>{' '}
          rồi gửi tệp này sang iPhone (Files / AirDrop / Zalo). Trên App Store iPhone, tải <strong className="text-white">StosVPN</strong> (hoặc WireGuard kèm profile SideStore) và <strong className="text-white">bật Local VPN</strong>. Mở <strong className="text-white">SideStore</strong> → chọn tệp pairing vừa chuyển → vào mục <strong className="text-white">Settings</strong> đăng nhập lại đúng tài khoản <strong className="text-white">Apple ID / iCloud</strong> đó.
        </>
      ),
    },
    {
      num: '04',
      title: 'Cài Khang Music (.ipa) & thêm nguồn tự động cập nhật',
      content: (
        <div className="space-y-2">
          <p>
            Đảm bảo <strong className="text-white">Local VPN (StosVPN)</strong> đang bật và máy có Wi-Fi. Bấm nút <strong className="text-white">iOS (.ipa)</strong> ở trên để tải{' '}
            <code className="mx-0.5 inline-block rounded-md border border-sky-400/30 bg-sky-500/15 px-1.5 py-0.5 font-mono text-xs text-sky-200">
              {siteConfig.ios.fileName}
            </code>
            , mở <strong className="text-white">SideStore → My Apps → +</strong> và chọn tệp vừa tải để cài đặt.
          </p>
          <div className="flex flex-wrap items-center gap-2 rounded-lg border border-sky-400/20 bg-sky-500/10 px-2.5 py-2">
            <span className="text-[11.5px] text-sky-200">
              Hoặc vào <strong>SideStore → Sources → +</strong> dán link nguồn:
            </span>
            <code className="truncate font-mono text-[11px] text-white">
              {siteConfig.ios.altStoreSourceUrl}
            </code>
            <button
              type="button"
              onClick={handleCopySource}
              className="ml-auto inline-flex items-center gap-1 rounded-md border border-sky-400/40 bg-sky-400/20 px-2 py-1 text-[11px] font-semibold text-sky-100 transition hover:bg-sky-400/30"
            >
              {copiedSource ? (
                <>
                  <Check className="h-3 w-3 text-emerald-300" />
                  <span>Đã chép</span>
                </>
              ) : (
                <>
                  <Copy className="h-3 w-3" />
                  <span>Copy</span>
                </>
              )}
            </button>
          </div>
        </div>
      ),
    },
    {
      num: '05',
      title: 'Cài Shortcuts tự động gia hạn app mỗi đêm lúc đi ngủ (không bao giờ hết hạn 7 ngày)',
      content: (
        <>
          Mở app <strong className="text-white">Phím tắt (Shortcuts)</strong> → tab <strong className="text-white">Tự động hóa (Automation)</strong> → bấm <strong className="text-white">+</strong> → chọn <strong className="text-white">Thời gian trong ngày (Time of Day)</strong> → đặt <strong className="text-white">02:00 sáng</strong>, lặp <strong className="text-white">Hàng ngày</strong>, chọn <strong className="text-white">Chạy ngay lập tức (Run Immediately)</strong> → <strong className="text-white">Tự động hóa trống mới</strong> và thêm lần lượt 4 hành động:
          <div className="mt-1.5 space-y-1 rounded-lg border border-white/10 bg-black/35 p-2.5 font-mono text-[11.5px] text-sky-100">
            <div>1. StosVPN → Connect VPN (hoặc WireGuard → Set Tunnel On)</div>
            <div>2. Đợi (Wait) → 3 giây</div>
            <div>3. SideStore → Refresh All Apps</div>
            <div>4. Đợi (Wait) → 45 giây → StosVPN → Disconnect VPN</div>
          </div>
        </>
      ),
    },
  ];

  const currentSteps =
    activeTab === 'windows'
      ? windowsSteps
      : activeTab === 'android'
        ? androidSteps
        : iosSteps;

  return (
    <div className="mt-8 w-full max-w-[680px] sm:mt-9" style={{ perspective: 1000 }}>
      <motion.div
        ref={cardRef}
        onMouseMove={handleMouseMove}
        onMouseLeave={handleMouseLeave}
        style={{ rotateX, rotateY, transformStyle: 'preserve-3d' }}
        className="relative overflow-hidden rounded-2xl border border-white/10 bg-[#070A11]/95 p-5 shadow-2xl shadow-black/80 transition-colors duration-300 hover:border-sky-400/35 sm:p-6"
      >
        {/* Crisp Cyan top highlight hairline */}
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-x-10 top-0 h-px bg-gradient-to-r from-transparent via-sky-400/75 to-transparent"
        />

        {/* Zero-rerender Mouse-tracking Spotlight radial glow */}
        <div
          aria-hidden="true"
          className="pointer-events-none absolute -inset-px rounded-2xl transition-opacity duration-300"
          style={{
            opacity: 'var(--spot-opacity, 0)',
            background:
              'radial-gradient(360px circle at var(--mx, 50%) var(--my, 50%), rgba(56, 189, 248, 0.14), transparent 65%)',
          }}
        />

        <div className="relative z-10">
          {/* Header + 3-Platform Segmented Selector */}
          <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
            <div className="flex items-center gap-2 text-xs font-semibold uppercase tracking-[0.14em] text-sky-300/90">
              <Terminal className="h-3.5 w-3.5 text-[#38BDF8]" />
              <span>{siteConfig.installGuide.title}</span>
            </div>

            <div className="grid grid-cols-3 gap-1 rounded-xl border border-white/10 bg-white/[0.04] p-1">
              {(
                [
                  { id: 'windows', label: 'Windows', icon: Monitor },
                  { id: 'android', label: 'Android', icon: Smartphone },
                  { id: 'ios', label: 'iOS', icon: TabletSmartphone },
                ] as const
              ).map(({ id, label, icon: Icon }) => {
                const active = activeTab === id;
                return (
                  <button
                    key={id}
                    type="button"
                    onClick={() => setActiveTab(id)}
                    className={`inline-flex items-center justify-center gap-1.5 rounded-lg px-3 py-1.5 text-xs font-bold transition-all ${
                      active
                        ? 'bg-[#38BDF8] text-[#05070B] shadow-[0_0_16px_rgba(56,189,248,0.4)]'
                        : 'text-slate-300 hover:bg-white/[0.06] hover:text-white'
                    }`}
                  >
                    <Icon className="h-3.5 w-3.5" />
                    <span>{label}</span>
                  </button>
                );
              })}
            </div>
          </div>

          {/* Step Sub-cards */}
          <ol className="mt-4 space-y-2.5 text-left">
            {currentSteps.map((step) => (
              <li
                key={`${activeTab}-${step.num}`}
                className="flex items-start gap-3.5 rounded-xl border border-white/[0.07] bg-white/[0.035] p-3.5 transition-colors duration-200 hover:border-sky-400/25 hover:bg-white/[0.06] sm:p-4"
              >
                <span className="mt-0.5 flex h-7 w-7 shrink-0 items-center justify-center rounded-full border border-sky-400/40 bg-sky-500/15 font-mono text-[11px] font-semibold text-[#38BDF8] shadow-[0_0_16px_rgba(56,189,248,0.28)]">
                  {step.num}
                </span>
                <div className="min-w-0 flex-1">
                  <div className="text-[13.5px] font-bold text-white">
                    {step.title}
                  </div>
                  <div className="mt-1 text-[12.5px] leading-relaxed text-slate-300 sm:text-[13px]">
                    {step.content}
                  </div>
                </div>
              </li>
            ))}
          </ol>
        </div>
      </motion.div>
    </div>
  );
}
