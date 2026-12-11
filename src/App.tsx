import { lazy, Suspense, useEffect, useState } from 'react';
import { track } from '@vercel/analytics';
import {
  Check,
  Copy,
  Download,
  Github,
  History,
  MessageSquarePlus,
  QrCode,
  Smartphone,
  Zap,
} from 'lucide-react';
import { AcousticElectronCanvas } from './components/AcousticElectronCanvas';
import { AppShowcase } from './components/AppShowcase';
import { Footer } from './components/Footer';
import { InstallGuidePanel } from './components/InstallGuidePanel';
import { siteConfig } from './config/siteConfig';
import { useGitHubReleases } from './hooks/useGitHubReleases';

const QrDownloadModal = lazy(() =>
  import('./components/QuickToolsModals').then((m) => ({ default: m.QrDownloadModal }))
);
const ChangelogModal = lazy(() =>
  import('./components/QuickToolsModals').then((m) => ({ default: m.ChangelogModal }))
);
const FeedbackModal = lazy(() =>
  import('./components/QuickToolsModals').then((m) => ({ default: m.FeedbackModal }))
);

type UserPlatform = 'windows' | 'android' | 'ios';

interface MobileVersionInfo {
  version: string;
  buildNumber: number;
  releaseDate: string;
  releaseNotes: string;
  androidUrl?: string;
  androidSize?: number;
  androidSha256?: string;
  iosUrl?: string;
  iosSize?: number;
  iosSha256?: string;
}

function detectUserPlatform(): UserPlatform {
  if (typeof navigator === 'undefined') return 'windows';
  const ua = navigator.userAgent || '';
  if (/Android/i.test(ua)) return 'android';
  if (
    /iPhone|iPad|iPod/i.test(ua) ||
    (navigator.platform === 'MacIntel' && navigator.maxTouchPoints > 1)
  ) {
    return 'ios';
  }
  return 'windows';
}

function detectInitialLiteMode(): boolean {
  if (typeof window === 'undefined') return false;
  try {
    const saved = window.localStorage.getItem('khangmusic_lite_mode');
    if (saved === '1') return true;
    if (saved === '0') return false;
    return Boolean(window.matchMedia?.('(prefers-reduced-motion: reduce)').matches);
  } catch {
    return false;
  }
}

function formatBytes(bytes?: number | null): string | null {
  if (!bytes || bytes <= 0) return null;
  const mb = bytes / (1024 * 1024);
  return `${mb.toFixed(1)} MB`;
}

function formatDateVi(iso?: string | null): string | null {
  if (!iso) return null;
  const parsed = new Date(iso);
  if (Number.isNaN(parsed.getTime())) return null;
  const dd = String(parsed.getDate()).padStart(2, '0');
  const mm = String(parsed.getMonth() + 1).padStart(2, '0');
  const yyyy = parsed.getFullYear();
  return `${dd}/${mm}/${yyyy}`;
}

function shortSha(sha?: string | null): string | null {
  if (!sha || sha.length < 12) return null;
  return `${sha.slice(0, 6)}…${sha.slice(-4)}`;
}

function WindowsIcon({ className }: { className?: string }) {
  return (
    <svg viewBox="0 0 24 24" fill="currentColor" className={className} aria-hidden="true">
      <path d="M3 5.55 10.95 4.4v7.1H3V5.55Zm8.95-1.29L21 3v8.5h-9.05V4.26ZM3 12.5h7.95v7.1L3 18.45V12.5Zm8.95 0H21V21l-9.05-1.26V12.5Z" />
    </svg>
  );
}

function AppleIcon({ className }: { className?: string }) {
  return (
    <svg viewBox="0 0 24 24" fill="currentColor" className={className} aria-hidden="true">
      <path d="M16.365 1.43c0 1.14-.493 2.27-1.177 3.08-.744.9-1.99 1.57-2.987 1.57-.12 0-.23-.02-.3-.03-.01-.06-.04-.22-.04-.39 0-1.15.572-2.27 1.206-2.98.804-.94 2.142-1.64 3.248-1.68.03.13.05.28.05.43Zm4.565 15.71c-.03.07-.463 1.58-1.518 3.12-.945 1.34-1.94 2.71-3.43 2.71-1.517 0-1.9-.88-3.63-.88-1.698 0-2.302.91-3.67.91-1.377 0-2.332-1.26-3.428-2.8-1.287-1.82-2.323-4.63-2.323-7.28 0-4.28 2.797-6.55 5.552-6.55 1.448 0 2.675.95 3.6.95.865 0 2.222-1.01 3.902-1.01.613 0 2.886.06 4.374 2.19-.13.09-2.383 1.37-2.383 4.19 0 3.26 2.854 4.42 2.955 4.45Z" />
    </svg>
  );
}

interface DownloadCardMeta {
  sizeLabel: string | null;
  dateLabel: string | null;
  sha256: string | null;
}

function ShaCopyBadge({
  sha256,
  copied,
  onCopy,
}: {
  sha256: string;
  copied: boolean;
  onCopy: () => void;
}) {
  return (
    <button
      type="button"
      onClick={(e) => {
        e.preventDefault();
        e.stopPropagation();
        onCopy();
      }}
      title={`Sao chép SHA-256: ${sha256}`}
      className="inline-flex items-center gap-1 rounded-md border border-white/10 bg-white/[0.04] px-1.5 py-0.5 font-mono text-[10px] text-slate-400 transition-colors hover:border-sky-400/40 hover:text-sky-200"
    >
      {copied ? (
        <>
          <Check className="h-2.5 w-2.5 text-emerald-400" />
          <span className="text-emerald-300">Đã chép SHA</span>
        </>
      ) : (
        <>
          <Copy className="h-2.5 w-2.5" />
          <span>{shortSha(sha256)}</span>
        </>
      )}
    </button>
  );
}

export function App() {
  const release = useGitHubReleases();
  const [userPlatform] = useState<UserPlatform>(detectUserPlatform);
  const [liteMode, setLiteMode] = useState<boolean>(detectInitialLiteMode);
  const [mobileInfo, setMobileInfo] = useState<MobileVersionInfo | null>(null);
  const [copiedKey, setCopiedKey] = useState<string | null>(null);
  const [activeModal, setActiveModal] = useState<'qr' | 'changelog' | 'feedback' | null>(null);

  useEffect(() => {
    let active = true;
    fetch('/version.json', { cache: 'no-store' })
      .then((res) => (res.ok ? res.json() : null))
      .then((data: MobileVersionInfo | null) => {
        if (active && data?.version) {
          setMobileInfo(data);
        }
      })
      .catch(() => {
        // Ignore offline/network errors
      });
    return () => {
      active = false;
    };
  }, []);

  const toggleLiteMode = () => {
    setLiteMode((prev) => {
      const next = !prev;
      try {
        window.localStorage.setItem('khangmusic_lite_mode', next ? '1' : '0');
      } catch {
        // Ignore storage restrictions
      }
      return next;
    });
  };

  const handleDownloadClick = (platform: UserPlatform) => {
    if (!liteMode) {
      window.dispatchEvent(new CustomEvent('khangmusic:pulse'));
    }
    try {
      track('download', { platform });
    } catch {
      // Ignore analytics errors
    }
  };

  const handleCopySha = async (key: string, sha: string) => {
    try {
      await navigator.clipboard.writeText(sha);
      setCopiedKey(key);
      window.setTimeout(() => setCopiedKey(null), 1600);
    } catch {
      // Ignore clipboard permission errors
    }
  };

  const handleCardPointerMove = (e: React.PointerEvent<HTMLAnchorElement>) => {
    if (liteMode || e.pointerType === 'touch') return;
    const el = e.currentTarget;
    const rect = el.getBoundingClientRect();
    el.style.setProperty('--mx', `${e.clientX - rect.left}px`);
    el.style.setProperty('--my', `${e.clientY - rect.top}px`);
    el.style.setProperty('--spot-opacity', '1');
  };

  const handleCardPointerLeave = (e: React.PointerEvent<HTMLAnchorElement>) => {
    e.currentTarget.style.setProperty('--spot-opacity', '0');
  };

  const mobileVersion = mobileInfo?.version || siteConfig.android.fallbackVersion;
  const mobileBadge = `v${mobileVersion}`;
  const windowsBadge = release.version ? release.version : 'Mới nhất';

  const winMeta: DownloadCardMeta = {
    sizeLabel: formatBytes(release.sizeBytes),
    dateLabel: formatDateVi(release.publishedAt),
    sha256: release.sha256,
  };

  const androidMeta: DownloadCardMeta = {
    sizeLabel: formatBytes(mobileInfo?.androidSize ?? siteConfig.android.fallbackSizeBytes),
    dateLabel: formatDateVi(mobileInfo?.releaseDate ?? siteConfig.android.fallbackDate),
    sha256: mobileInfo?.androidSha256 ?? siteConfig.android.fallbackSha256,
  };

  const iosMeta: DownloadCardMeta = {
    sizeLabel: formatBytes(mobileInfo?.iosSize ?? siteConfig.ios.fallbackSizeBytes),
    dateLabel: formatDateVi(mobileInfo?.releaseDate ?? siteConfig.ios.fallbackDate),
    sha256: mobileInfo?.iosSha256 ?? siteConfig.ios.fallbackSha256,
  };

  const androidUrl = mobileInfo?.androidUrl || siteConfig.android.apkUrl;
  const iosUrl = mobileInfo?.iosUrl || siteConfig.ios.ipaUrl;

  const renderCardMeta = (key: string, meta: DownloadCardMeta) => {
    const parts = [meta.sizeLabel, meta.dateLabel].filter(Boolean).join(' • ');
    return (
      <div className="mt-3 flex min-h-[22px] flex-wrap items-center justify-between gap-2 text-[11px] text-slate-400">
        <span className="tabular-nums">{parts || 'Bản phát hành chính thức'}</span>
        {meta.sha256 && (
          <ShaCopyBadge
            sha256={meta.sha256}
            copied={copiedKey === key}
            onCopy={() => handleCopySha(key, meta.sha256!)}
          />
        )}
      </div>
    );
  };

  const isWin = userPlatform === 'windows';
  const isAndroid = userPlatform === 'android';
  const isIos = userPlatform === 'ios';

  return (
    <div
      className={`relative flex min-h-[100dvh] flex-col items-center justify-between px-4 py-4 sm:px-6 sm:py-6 ${
        liteMode ? 'lite-mode' : ''
      }`}
      style={{ touchAction: 'pan-y' }}
    >
      <AcousticElectronCanvas liteMode={liteMode} paused={activeModal !== null} />

      {/* 1. FLOATING STUDIO HEADER */}
      <header className="relative z-10 flex w-full max-w-5xl items-center justify-between gap-2 rounded-2xl border border-white/[0.09] bg-[#080C15]/90 px-3.5 py-2.5 shadow-lg shadow-black/40 sm:px-4">
        <a href="/" className="flex items-center gap-2.5 focus:outline-none">
          <img
            src="/icon.png"
            alt="Khang Music Logo"
            className="h-8 w-8 rounded-[9px] shadow-[0_2px_12px_rgba(255,255,255,0.16)]"
          />
          <div className="flex items-baseline gap-1.5">
            <span className="text-[17px] font-bold tracking-tight text-white">Khang</span>
            <span className="text-[11px] font-semibold tracking-[0.22em] text-slate-400">
              MUSIC
            </span>
          </div>
        </a>

        <nav className="hidden items-center gap-5 text-xs font-medium text-slate-300 md:flex">
          <a href="#download" className="transition-colors hover:text-sky-300">
            Tải xuống
          </a>
          <a href="#showcase" className="transition-colors hover:text-sky-300">
            Giao diện
          </a>
          <a href="#install" className="transition-colors hover:text-sky-300">
            Cài đặt
          </a>
        </nav>

        <div className="flex items-center gap-1.5 sm:gap-2">
          <button
            type="button"
            onClick={() => setActiveModal('feedback')}
            className="inline-flex items-center gap-1.5 rounded-xl border border-sky-400/35 bg-sky-500/15 px-3 py-1.5 text-xs font-semibold text-sky-200 transition-colors hover:border-sky-400/60 hover:bg-sky-500/25"
          >
            <MessageSquarePlus className="h-3.5 w-3.5 text-[#38BDF8]" />
            <span>Góp ý</span>
          </button>

          <button
            type="button"
            onClick={toggleLiteMode}
            title={liteMode ? 'Bật hiệu ứng nền' : 'Bật chế độ nhẹ cho máy yếu'}
            className={`inline-flex items-center gap-1.5 rounded-xl border px-2.5 py-1.5 text-xs font-medium transition-colors sm:px-3 ${
              liteMode
                ? 'border-emerald-400/40 bg-emerald-500/15 text-emerald-200'
                : 'border-white/12 bg-white/[0.04] text-slate-300 hover:border-sky-400/50 hover:text-white'
            }`}
          >
            <Zap className="h-3.5 w-3.5 text-[#38BDF8]" />
            <span className="hidden sm:inline">
              {liteMode ? 'Chế độ nhẹ: Bật' : 'Chế độ nhẹ'}
            </span>
          </button>

          <a
            href={siteConfig.brand.githubUrl}
            target="_blank"
            rel="noreferrer"
            aria-label="GitHub Repository"
            title="Xem mã nguồn & phát hành trên GitHub"
            className="inline-flex items-center gap-1.5 rounded-xl border border-white/12 bg-white/[0.04] px-2.5 py-1.5 text-xs font-medium text-slate-300 transition-colors hover:border-sky-400/50 hover:text-white sm:px-3"
          >
            <Github className="h-3.5 w-3.5 text-[#38BDF8]" />
            <span className="hidden sm:inline">GitHub</span>
          </a>
        </div>
      </header>

      {/* 2. MAIN HERO, DOWNLOAD GRID, SHOWCASE, INSTALL GUIDE & FEEDBACK BANNER */}
      <main className="animate-fade-up relative z-10 my-auto flex w-full max-w-5xl flex-col items-center py-8 text-center">
        {/* Synced App Squircle Emblem */}
        <div className="relative mb-5">
          <div
            aria-hidden="true"
            className="pointer-events-none absolute -inset-3 rounded-[26px] bg-sky-400/20 blur-xl"
          />
          <img
            src="/icon.png"
            alt="Khang Music App Icon"
            fetchPriority="high"
            className="relative h-16 w-16 rounded-[18px] shadow-[0_18px_46px_-10px_rgba(56,189,248,0.45)] ring-1 ring-white/25 sm:h-[72px] sm:w-[72px] sm:rounded-[20px]"
          />
        </div>

        {/* Platform Badge */}
        <span className="inline-flex items-center gap-2 rounded-full border border-sky-400/30 bg-sky-500/10 px-3.5 py-1 text-[11px] font-semibold uppercase tracking-[0.2em] text-sky-300">
          <span className="flex h-3 items-end gap-[2.5px]" aria-hidden="true">
            <span
              className="animate-eq-bar h-full w-[2px] rounded-full bg-[#38BDF8]"
              style={{ animationDelay: '0ms' }}
            />
            <span
              className="animate-eq-bar h-full w-[2px] rounded-full bg-[#67E8F9]"
              style={{ animationDelay: '180ms' }}
            />
            <span
              className="animate-eq-bar h-full w-[2px] rounded-full bg-[#38BDF8]"
              style={{ animationDelay: '340ms' }}
            />
          </span>
          <span>{siteConfig.brand.badge}</span>
        </span>

        {/* Animated Gradient Brand Title */}
        <h1 className="text-metallic-shimmer mt-4 text-5xl font-extrabold tracking-tight drop-shadow-[0_0_32px_rgba(56,189,248,0.38)] sm:text-7xl">
          {siteConfig.brand.title}
        </h1>

        <p className="mt-3.5 max-w-xl text-sm leading-relaxed text-slate-300 sm:text-base">
          {siteConfig.brand.subtitle}
        </p>

        {/* Elevated 3-Platform Bento Download Grid */}
        <div
          id="download"
          className="mt-8 grid w-full grid-cols-1 gap-4 md:grid-cols-3"
        >
          {/* Windows Card */}
          <a
            href={release.windowsUrl}
            target={release.isDirectFile ? undefined : '_blank'}
            rel={release.isDirectFile ? undefined : 'noreferrer'}
            onClick={() => handleDownloadClick('windows')}
            onPointerMove={handleCardPointerMove}
            onPointerLeave={handleCardPointerLeave}
            className={`studio-card group flex flex-col justify-between p-6 text-left ${
              isWin
                ? 'border-sky-400/45 bg-gradient-to-b from-sky-500/[0.15] via-[#0B1120] to-[#080C16]'
                : ''
            }`}
          >
            <div
              aria-hidden="true"
              className={`pointer-events-none absolute inset-x-8 top-0 h-px bg-gradient-to-r from-transparent ${
                isWin ? 'via-sky-400/85' : 'via-white/25'
              } to-transparent`}
            />
            <div className="flex items-start justify-between gap-2">
              <div
                className={`flex h-11 w-11 items-center justify-center rounded-xl border text-[#38BDF8] ${
                  isWin
                    ? 'border-sky-400/35 bg-sky-400/15'
                    : 'border-white/10 bg-white/[0.06]'
                }`}
              >
                <WindowsIcon className="h-5 w-5" />
              </div>
              <div className="flex flex-wrap items-center justify-end gap-1.5">
                {isWin && (
                  <span className="rounded-full border border-emerald-400/35 bg-emerald-500/15 px-2 py-0.5 text-[10px] font-semibold text-emerald-200">
                    Thiết bị của bạn
                  </span>
                )}
                <span className="rounded-full border border-sky-400/35 bg-sky-500/15 px-2.5 py-0.5 font-mono text-[11px] font-semibold text-sky-200">
                  {windowsBadge}
                </span>
              </div>
            </div>

            <div className="mt-5">
              <h2 className="text-lg font-bold text-white">Windows Desktop</h2>
              <p className="mt-1 text-xs text-slate-300">
                Trình cài đặt .exe • Windows 10/11 (64-bit)
              </p>
              {renderCardMeta('win', winMeta)}
            </div>

            <div
              className={`mt-5 inline-flex items-center justify-center gap-2 rounded-xl px-4 py-3 text-sm font-bold transition-colors ${
                isWin
                  ? 'cta-shine bg-[#F0F9FF] text-[#05070B] shadow-md group-hover:bg-white'
                  : 'border border-white/15 bg-white/[0.07] text-white group-hover:border-sky-400/50 group-hover:bg-sky-500/20'
              }`}
            >
              <Download
                className={`h-4 w-4 ${isWin ? 'text-[#0EA5E9]' : 'text-[#38BDF8]'}`}
              />
              <span>Tải cho Windows</span>
            </div>
          </a>

          {/* Android Card */}
          <a
            href={androidUrl}
            download={siteConfig.android.fileName}
            onClick={() => handleDownloadClick('android')}
            onPointerMove={handleCardPointerMove}
            onPointerLeave={handleCardPointerLeave}
            className={`studio-card group flex flex-col justify-between p-6 text-left ${
              isAndroid
                ? 'border-sky-400/45 bg-gradient-to-b from-sky-500/[0.15] via-[#0B1120] to-[#080C16]'
                : ''
            }`}
          >
            <div
              aria-hidden="true"
              className={`pointer-events-none absolute inset-x-8 top-0 h-px bg-gradient-to-r from-transparent ${
                isAndroid ? 'via-sky-400/85' : 'via-white/25'
              } to-transparent`}
            />
            <div className="flex items-start justify-between gap-2">
              <div
                className={`flex h-11 w-11 items-center justify-center rounded-xl border text-[#38BDF8] ${
                  isAndroid
                    ? 'border-sky-400/35 bg-sky-400/15'
                    : 'border-white/10 bg-white/[0.06]'
                }`}
              >
                <Smartphone className="h-5 w-5" />
              </div>
              <div className="flex flex-wrap items-center justify-end gap-1.5">
                {isAndroid && (
                  <span className="rounded-full border border-emerald-400/35 bg-emerald-500/15 px-2 py-0.5 text-[10px] font-semibold text-emerald-200">
                    Thiết bị của bạn
                  </span>
                )}
                <span className="rounded-full border border-white/15 bg-white/[0.06] px-2.5 py-0.5 font-mono text-[11px] font-semibold text-slate-200">
                  {mobileBadge}
                </span>
              </div>
            </div>

            <div className="mt-5">
              <h2 className="text-lg font-bold text-white">Android</h2>
              <p className="mt-1 text-xs text-slate-400">
                Gói cài đặt trực tiếp .apk • Android 8.0+
              </p>
              {renderCardMeta('android', androidMeta)}
            </div>

            <div
              className={`mt-5 inline-flex items-center justify-center gap-2 rounded-xl px-4 py-3 text-sm font-bold transition-colors ${
                isAndroid
                  ? 'cta-shine bg-[#F0F9FF] text-[#05070B] shadow-md group-hover:bg-white'
                  : 'border border-white/15 bg-white/[0.07] text-white group-hover:border-sky-400/50 group-hover:bg-sky-500/20'
              }`}
            >
              <Download
                className={`h-4 w-4 ${isAndroid ? 'text-[#0EA5E9]' : 'text-[#38BDF8]'}`}
              />
              <span>Tải cho Android</span>
            </div>
          </a>

          {/* iOS Card */}
          <a
            href={iosUrl}
            download={siteConfig.ios.fileName}
            onClick={() => handleDownloadClick('ios')}
            onPointerMove={handleCardPointerMove}
            onPointerLeave={handleCardPointerLeave}
            className={`studio-card group flex flex-col justify-between p-6 text-left ${
              isIos
                ? 'border-sky-400/45 bg-gradient-to-b from-sky-500/[0.15] via-[#0B1120] to-[#080C16]'
                : ''
            }`}
          >
            <div
              aria-hidden="true"
              className={`pointer-events-none absolute inset-x-8 top-0 h-px bg-gradient-to-r from-transparent ${
                isIos ? 'via-sky-400/85' : 'via-white/25'
              } to-transparent`}
            />
            <div className="flex items-start justify-between gap-2">
              <div
                className={`flex h-11 w-11 items-center justify-center rounded-xl border text-[#38BDF8] ${
                  isIos
                    ? 'border-sky-400/35 bg-sky-400/15'
                    : 'border-white/10 bg-white/[0.06]'
                }`}
              >
                <AppleIcon className="h-5 w-5" />
              </div>
              <div className="flex flex-wrap items-center justify-end gap-1.5">
                {isIos && (
                  <span className="rounded-full border border-emerald-400/35 bg-emerald-500/15 px-2 py-0.5 text-[10px] font-semibold text-emerald-200">
                    Thiết bị của bạn
                  </span>
                )}
                <span className="rounded-full border border-white/15 bg-white/[0.06] px-2.5 py-0.5 font-mono text-[11px] font-semibold text-slate-200">
                  {mobileBadge}
                </span>
              </div>
            </div>

            <div className="mt-5">
              <h2 className="text-lg font-bold text-white">iOS / iPadOS</h2>
              <p className="mt-1 text-xs text-slate-400">
                File .ipa • AltStore / SideStore
              </p>
              {renderCardMeta('ios', iosMeta)}
            </div>

            <div
              className={`mt-5 inline-flex items-center justify-center gap-2 rounded-xl px-4 py-3 text-sm font-bold transition-colors ${
                isIos
                  ? 'cta-shine bg-[#F0F9FF] text-[#05070B] shadow-md group-hover:bg-white'
                  : 'border border-white/15 bg-white/[0.07] text-white group-hover:border-sky-400/50 group-hover:bg-sky-500/20'
              }`}
            >
              <Download
                className={`h-4 w-4 ${isIos ? 'text-[#0EA5E9]' : 'text-[#38BDF8]'}`}
              />
              <span>Tải cho iOS</span>
            </div>
          </a>
        </div>

        {/* Subtle Quick Action Bar */}
        <div className="mt-5 flex flex-wrap items-center justify-center gap-2.5">
          <button
            type="button"
            onClick={() => setActiveModal('qr')}
            className="inline-flex items-center gap-1.5 rounded-full border border-white/12 bg-[#0B0F1A]/90 px-3.5 py-1.5 text-xs font-medium text-slate-300 transition-colors hover:border-sky-400/50 hover:text-white"
          >
            <QrCode className="h-3.5 w-3.5 text-[#38BDF8]" />
            <span>Quét QR tải trên điện thoại</span>
          </button>

          <button
            type="button"
            onClick={() => setActiveModal('changelog')}
            className="inline-flex items-center gap-1.5 rounded-full border border-white/12 bg-[#0B0F1A]/90 px-3.5 py-1.5 text-xs font-medium text-slate-300 transition-colors hover:border-sky-400/50 hover:text-white"
          >
            <History className="h-3.5 w-3.5 text-[#38BDF8]" />
            <span>Lịch sử phiên bản</span>
          </button>
        </div>

        {/* App Screenshot Showcase */}
        <AppShowcase defaultMode={userPlatform === 'windows' ? 'desktop' : 'mobile'} />

        {/* Tabbed Install Guide */}
        <InstallGuidePanel defaultTab={userPlatform} />

        {/* Tasteful Dedicated Feedback Callout Card */}
        <section
          aria-label="Góp ý và báo lỗi"
          className="cv-auto relative mt-7 flex w-full flex-col items-start justify-between gap-4 overflow-hidden rounded-[22px] border border-sky-400/25 bg-gradient-to-r from-[#0F172A]/95 via-[#0B1120]/95 to-sky-950/35 p-5 text-left shadow-xl sm:flex-row sm:items-center sm:p-6"
        >
          <div
            aria-hidden="true"
            className="pointer-events-none absolute inset-x-10 top-0 h-px bg-gradient-to-r from-transparent via-sky-400/60 to-transparent"
          />
          <div className="flex items-start gap-3.5">
            <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl border border-sky-400/30 bg-sky-500/15 text-[#38BDF8]">
              <MessageSquarePlus className="h-5 w-5" />
            </div>
            <div>
              <h2 className="text-sm font-bold text-white sm:text-base">
                Góp ý &amp; Báo lỗi trực tiếp
              </h2>
              <p className="mt-0.5 text-xs leading-relaxed text-slate-300">
                Gặp lỗi phát nhạc hoặc muốn thêm tính năng mới? Gửi thẳng phản hồi về hộp thư của Khang.
              </p>
            </div>
          </div>

          <button
            type="button"
            onClick={() => setActiveModal('feedback')}
            className="inline-flex shrink-0 items-center gap-2 rounded-xl bg-[#F0F9FF] px-4 py-2.5 text-xs font-bold text-[#05070B] shadow-md transition-colors hover:bg-white sm:text-sm"
          >
            <MessageSquarePlus className="h-4 w-4 text-[#0EA5E9]" />
            <span>Gửi góp ý ngay</span>
          </button>
        </section>
      </main>

      {/* 3. FOOTER */}
      <Footer onOpenFeedback={() => setActiveModal('feedback')} />

      <Suspense fallback={null}>
        {activeModal === 'qr' && (
          <QrDownloadModal
            androidUrl={androidUrl}
            iosUrl={iosUrl}
            mobileVersion={mobileVersion}
            onClose={() => setActiveModal(null)}
          />
        )}
        {activeModal === 'changelog' && (
          <ChangelogModal
            mobileVersion={mobileVersion}
            buildNumber={mobileInfo?.buildNumber ?? 10}
            releaseDate={mobileInfo?.releaseDate ?? siteConfig.android.fallbackDate}
            releaseNotes={mobileInfo?.releaseNotes ?? ''}
            windowsVersion={windowsBadge}
            onClose={() => setActiveModal(null)}
          />
        )}
        {activeModal === 'feedback' && (
          <FeedbackModal
            defaultPlatform={userPlatform}
            onClose={() => setActiveModal(null)}
          />
        )}
      </Suspense>
    </div>
  );
}

export default App;
