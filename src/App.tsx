import { lazy, Suspense, useCallback, useEffect, useState } from 'react';
import { track } from '@vercel/analytics';
import {
  Check,
  Copy,
  Download,
  Github,
  History,
  MessageSquarePlus,
  QrCode,
  ShieldCheck,
  Smartphone,
} from 'lucide-react';
import { AppShowcase } from './components/AppShowcase';
import { Footer } from './components/Footer';
import { InstallGuidePanel } from './components/InstallGuidePanel';
import type { LegalTab } from './components/LegalModal';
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
const LegalModal = lazy(() =>
  import('./components/LegalModal').then((m) => ({ default: m.LegalModal }))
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

function detectInitialLegalTab(): LegalTab | null {
  if (typeof window === 'undefined') return null;
  const path = window.location.pathname.toLowerCase();
  const hash = window.location.hash.toLowerCase();
  if (path === '/privacy' || hash === '#privacy') return 'privacy';
  if (path === '/terms' || hash === '#terms') return 'terms';
  return null;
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
      className="inline-flex items-center gap-1 rounded-md border border-white/10 bg-white/[0.04] px-2 py-0.5 font-mono text-[11px] text-slate-400 transition-colors hover:border-sky-400/40 hover:text-sky-200"
    >
      {copied ? (
        <>
          <Check className="h-3 w-3 text-emerald-400" />
          <span className="text-emerald-300">Đã chép SHA</span>
        </>
      ) : (
        <>
          <Copy className="h-3 w-3" />
          <span>{shortSha(sha256)}</span>
        </>
      )}
    </button>
  );
}

export function App() {
  const release = useGitHubReleases();
  const [userPlatform] = useState<UserPlatform>(detectUserPlatform);
  const [mobileInfo, setMobileInfo] = useState<MobileVersionInfo | null>(null);
  const [copiedKey, setCopiedKey] = useState<string | null>(null);
  const [activeModal, setActiveModal] = useState<'qr' | 'changelog' | 'feedback' | null>(null);
  const [legalTab, setLegalTab] = useState<LegalTab | null>(detectInitialLegalTab);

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

  useEffect(() => {
    const onPopState = () => {
      setLegalTab(detectInitialLegalTab());
    };
    window.addEventListener('popstate', onPopState);
    return () => window.removeEventListener('popstate', onPopState);
  }, []);

  const openLegal = useCallback((tab: LegalTab) => {
    setLegalTab(tab);
    const targetPath = tab === 'privacy' ? '/privacy' : '/terms';
    if (window.location.pathname !== targetPath) {
      window.history.pushState(null, '', targetPath);
    }
  }, []);

  const closeLegal = useCallback(() => {
    setLegalTab(null);
    const path = window.location.pathname.toLowerCase();
    const hash = window.location.hash.toLowerCase();
    if (path === '/privacy' || path === '/terms' || hash === '#privacy' || hash === '#terms') {
      window.history.pushState(null, '', '/');
    }
  }, []);

  const handleDownloadClick = (platform: UserPlatform) => {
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
      <div className="mt-3 flex min-h-[24px] flex-wrap items-center justify-between gap-2 text-[11px] text-slate-400">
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
      className="relative flex min-h-[100dvh] flex-col items-center justify-between bg-[#07080C] px-4 py-4 sm:px-6 sm:py-6"
      style={{ touchAction: 'pan-y' }}
    >
      {/* Static studio grid + layered cyan/indigo radial spotlight (zero JS loops, zero filter:blur) */}
      <div
        aria-hidden="true"
        className="studio-grid-bg pointer-events-none fixed inset-0 z-0 opacity-85"
      />
      <div
        aria-hidden="true"
        className="hero-focal-spotlight pointer-events-none fixed inset-0 z-0"
      />
      <div
        aria-hidden="true"
        className="pointer-events-none fixed inset-0 z-0 bg-gradient-to-b from-transparent via-[#07080C]/35 to-[#07080C]"
      />

      {/* 1. STUDIO NAVIGATION BAR */}
      <header className="relative z-10 flex w-full max-w-5xl items-center justify-between gap-3 rounded-2xl border border-white/[0.09] bg-[#0D111A] px-3.5 py-2.5 shadow-lg shadow-black/50 sm:px-4">
        <a href="/" className="flex items-center gap-2.5 focus:outline-none">
          <img
            src="/icon.png"
            alt="Khang Music Logo"
            className="h-8 w-8 rounded-[9px] border border-white/15"
          />
          <div className="flex items-baseline gap-1.5">
            <span className="text-[17px] font-bold tracking-tight text-[#F8FAFC]">Khang</span>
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
          <a
            href="/privacy"
            onClick={(e) => {
              e.preventDefault();
              openLegal('privacy');
            }}
            className="transition-colors hover:text-sky-300"
          >
            Bảo mật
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

      {/* 2. HERO, 3-PLATFORM BENTO DOWNLOAD GRID, SHOWCASE, INSTALL GUIDE & FEEDBACK */}
      <main className="animate-fade-up relative z-10 my-auto flex w-full max-w-5xl flex-col items-center py-8 text-center">
        {/* Crisp static concentric acoustic/orbital ring focal emblem centered behind hero centerpiece */}
        <div
          aria-hidden="true"
          className="pointer-events-none absolute -top-10 left-1/2 -z-10 h-[340px] w-[340px] -translate-x-1/2 sm:-top-12 sm:h-[460px] sm:w-[460px]"
        >
          <svg
            viewBox="0 0 460 460"
            fill="none"
            className="h-full w-full"
          >
            <circle cx="230" cy="210" r="76" stroke="#38BDF8" strokeWidth="1" strokeOpacity="0.22" />
            <circle cx="230" cy="210" r="118" stroke="#38BDF8" strokeWidth="1" strokeOpacity="0.14" strokeDasharray="4 6" />
            <circle cx="230" cy="210" r="164" stroke="#818CF8" strokeWidth="1" strokeOpacity="0.11" />
            <circle cx="230" cy="210" r="212" stroke="#38BDF8" strokeWidth="1" strokeOpacity="0.06" strokeDasharray="2 8" />
            <line x1="18" y1="210" x2="94" y2="210" stroke="#38BDF8" strokeWidth="1" strokeOpacity="0.12" />
            <line x1="366" y1="210" x2="442" y2="210" stroke="#38BDF8" strokeWidth="1" strokeOpacity="0.12" />
            <circle cx="146" cy="126" r="2.5" fill="#38BDF8" fillOpacity="0.35" />
            <circle cx="346" cy="144" r="2.5" fill="#818CF8" fillOpacity="0.32" />
            <circle cx="312" cy="296" r="2" fill="#38BDF8" fillOpacity="0.28" />
          </svg>
        </div>

        {/* Synced App Squircle Emblem */}
        <div className="relative mb-5">
          <img
            src="/icon.png"
            alt="Khang Music App Icon"
            fetchPriority="high"
            className="h-16 w-16 rounded-[18px] border border-sky-300/25 shadow-xl shadow-black/60 sm:h-[72px] sm:w-[72px] sm:rounded-[20px]"
          />
        </div>

        {/* Crisp Solid Brand Title (No eyebrow chip, no gradient-clipped text) */}
        <h1 className="text-5xl font-extrabold tracking-[-0.03em] text-[#F8FAFC] sm:text-7xl">
          {siteConfig.brand.title}
        </h1>

        <p className="mt-3.5 max-w-xl text-sm leading-relaxed text-slate-300 sm:text-base">
          {siteConfig.brand.subtitle}
        </p>

        {/* Elevated 3-Platform Bento Download Grid */}
        <div id="download" className="mt-8 grid w-full grid-cols-1 gap-4 md:grid-cols-3">
          {/* Windows Card */}
          <a
            href={release.windowsUrl}
            target={release.isDirectFile ? undefined : '_blank'}
            rel={release.isDirectFile ? undefined : 'noreferrer'}
            onClick={() => handleDownloadClick('windows')}
            className={`studio-card group flex flex-col justify-between p-6 text-left ${
              isWin ? 'border-sky-400/50' : ''
            }`}
          >
            <div
              aria-hidden="true"
              className={`pointer-events-none absolute inset-x-8 top-0 h-px bg-gradient-to-r from-transparent ${
                isWin ? 'via-sky-400/80' : 'via-white/20'
              } to-transparent`}
            />
            <div className="flex items-start justify-between gap-2">
              <div
                className={`flex h-11 w-11 items-center justify-center rounded-xl border text-[#38BDF8] ${
                  isWin
                    ? 'border-sky-400/35 bg-sky-400/15'
                    : 'border-white/10 bg-white/[0.05]'
                }`}
              >
                <WindowsIcon className="h-5 w-5" />
              </div>
              <div className="flex flex-wrap items-center justify-end gap-1.5">
                {isWin && (
                  <span className="rounded-full border border-emerald-400/35 bg-emerald-500/15 px-2.5 py-0.5 text-[11px] font-semibold text-emerald-200">
                    Thiết bị của bạn
                  </span>
                )}
                <span className="rounded-full border border-sky-400/35 bg-sky-500/15 px-2.5 py-0.5 font-mono text-[11px] font-semibold text-sky-200">
                  {windowsBadge}
                </span>
              </div>
            </div>

            <div className="mt-5">
              <h2 className="text-lg font-bold text-[#F8FAFC]">Windows Desktop</h2>
              <p className="mt-1 text-xs text-slate-300">
                Trình cài đặt .exe • Windows 10/11 (64-bit)
              </p>
              {renderCardMeta('win', winMeta)}
            </div>

            <div
              className={`mt-5 inline-flex items-center justify-center gap-2 rounded-xl px-4 py-3 text-sm font-bold transition-colors ${
                isWin
                  ? 'bg-[#F8FAFC] text-[#07080C] shadow-md shadow-black/40 group-hover:bg-white'
                  : 'border border-white/15 bg-white/[0.06] text-white group-hover:border-sky-400/50 group-hover:bg-sky-500/20'
              }`}
            >
              <Download className={`h-4 w-4 ${isWin ? 'text-[#0EA5E9]' : 'text-[#38BDF8]'}`} />
              <span>Tải cho Windows</span>
            </div>
          </a>

          {/* Android Card */}
          <a
            href={androidUrl}
            download={siteConfig.android.fileName}
            onClick={() => handleDownloadClick('android')}
            className={`studio-card group flex flex-col justify-between p-6 text-left ${
              isAndroid ? 'border-sky-400/50' : ''
            }`}
          >
            <div
              aria-hidden="true"
              className={`pointer-events-none absolute inset-x-8 top-0 h-px bg-gradient-to-r from-transparent ${
                isAndroid ? 'via-sky-400/80' : 'via-white/20'
              } to-transparent`}
            />
            <div className="flex items-start justify-between gap-2">
              <div
                className={`flex h-11 w-11 items-center justify-center rounded-xl border text-[#38BDF8] ${
                  isAndroid
                    ? 'border-sky-400/35 bg-sky-400/15'
                    : 'border-white/10 bg-white/[0.05]'
                }`}
              >
                <Smartphone className="h-5 w-5" />
              </div>
              <div className="flex flex-wrap items-center justify-end gap-1.5">
                {isAndroid && (
                  <span className="rounded-full border border-emerald-400/35 bg-emerald-500/15 px-2.5 py-0.5 text-[11px] font-semibold text-emerald-200">
                    Thiết bị của bạn
                  </span>
                )}
                <span className="rounded-full border border-white/15 bg-white/[0.06] px-2.5 py-0.5 font-mono text-[11px] font-semibold text-slate-200">
                  {mobileBadge}
                </span>
              </div>
            </div>

            <div className="mt-5">
              <h2 className="text-lg font-bold text-[#F8FAFC]">Android</h2>
              <p className="mt-1 text-xs text-slate-400">
                Gói cài đặt trực tiếp .apk • Android 8.0+
              </p>
              {renderCardMeta('android', androidMeta)}
            </div>

            <div
              className={`mt-5 inline-flex items-center justify-center gap-2 rounded-xl px-4 py-3 text-sm font-bold transition-colors ${
                isAndroid
                  ? 'bg-[#F8FAFC] text-[#07080C] shadow-md shadow-black/40 group-hover:bg-white'
                  : 'border border-white/15 bg-white/[0.06] text-white group-hover:border-sky-400/50 group-hover:bg-sky-500/20'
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
            className={`studio-card group flex flex-col justify-between p-6 text-left ${
              isIos ? 'border-sky-400/50' : ''
            }`}
          >
            <div
              aria-hidden="true"
              className={`pointer-events-none absolute inset-x-8 top-0 h-px bg-gradient-to-r from-transparent ${
                isIos ? 'via-sky-400/80' : 'via-white/20'
              } to-transparent`}
            />
            <div className="flex items-start justify-between gap-2">
              <div
                className={`flex h-11 w-11 items-center justify-center rounded-xl border text-[#38BDF8] ${
                  isIos
                    ? 'border-sky-400/35 bg-sky-400/15'
                    : 'border-white/10 bg-white/[0.05]'
                }`}
              >
                <AppleIcon className="h-5 w-5" />
              </div>
              <div className="flex flex-wrap items-center justify-end gap-1.5">
                {isIos && (
                  <span className="rounded-full border border-emerald-400/35 bg-emerald-500/15 px-2.5 py-0.5 text-[11px] font-semibold text-emerald-200">
                    Thiết bị của bạn
                  </span>
                )}
                <span className="rounded-full border border-white/15 bg-white/[0.06] px-2.5 py-0.5 font-mono text-[11px] font-semibold text-slate-200">
                  {mobileBadge}
                </span>
              </div>
            </div>

            <div className="mt-5">
              <h2 className="text-lg font-bold text-[#F8FAFC]">iOS / iPadOS</h2>
              <p className="mt-1 text-xs text-slate-400">
                File .ipa • AltStore / SideStore
              </p>
              {renderCardMeta('ios', iosMeta)}
            </div>

            <div
              className={`mt-5 inline-flex items-center justify-center gap-2 rounded-xl px-4 py-3 text-sm font-bold transition-colors ${
                isIos
                  ? 'bg-[#F8FAFC] text-[#07080C] shadow-md shadow-black/40 group-hover:bg-white'
                  : 'border border-white/15 bg-white/[0.06] text-white group-hover:border-sky-400/50 group-hover:bg-sky-500/20'
              }`}
            >
              <Download className={`h-4 w-4 ${isIos ? 'text-[#0EA5E9]' : 'text-[#38BDF8]'}`} />
              <span>Tải cho iOS</span>
            </div>
          </a>
        </div>

        {/* Quick Action Bar */}
        <div className="mt-5 flex flex-wrap items-center justify-center gap-2.5">
          <button
            type="button"
            onClick={() => setActiveModal('qr')}
            className="inline-flex items-center gap-1.5 rounded-full border border-white/12 bg-[#0D111A] px-3.5 py-1.5 text-xs font-medium text-slate-300 transition-colors hover:border-sky-400/50 hover:text-white"
          >
            <QrCode className="h-3.5 w-3.5 text-[#38BDF8]" />
            <span>Quét QR tải trên điện thoại</span>
          </button>

          <button
            type="button"
            onClick={() => setActiveModal('changelog')}
            className="inline-flex items-center gap-1.5 rounded-full border border-white/12 bg-[#0D111A] px-3.5 py-1.5 text-xs font-medium text-slate-300 transition-colors hover:border-sky-400/50 hover:text-white"
          >
            <History className="h-3.5 w-3.5 text-[#38BDF8]" />
            <span>Lịch sử phiên bản</span>
          </button>

          <button
            type="button"
            onClick={() => openLegal('privacy')}
            className="inline-flex items-center gap-1.5 rounded-full border border-white/12 bg-[#0D111A] px-3.5 py-1.5 text-xs font-medium text-slate-300 transition-colors hover:border-sky-400/50 hover:text-white"
          >
            <ShieldCheck className="h-3.5 w-3.5 text-[#38BDF8]" />
            <span>Bảo mật dữ liệu (VN PDPL)</span>
          </button>
        </div>

        {/* App Screenshot Showcase */}
        <AppShowcase defaultMode={userPlatform === 'windows' ? 'desktop' : 'mobile'} />

        {/* Tabbed Install Guide */}
        <InstallGuidePanel defaultTab={userPlatform} />

        {/* Dedicated Feedback Callout Card */}
        <section
          aria-label="Góp ý và báo lỗi"
          className="cv-auto relative mt-7 flex w-full flex-col items-start justify-between gap-4 overflow-hidden rounded-[22px] border border-white/[0.1] bg-[#0D111A] p-5 text-left shadow-xl shadow-black/50 sm:flex-row sm:items-center sm:p-6"
        >
          <div
            aria-hidden="true"
            className="pointer-events-none absolute inset-x-10 top-0 h-px bg-gradient-to-r from-transparent via-sky-400/50 to-transparent"
          />
          <div className="flex items-start gap-3.5">
            <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl border border-sky-400/30 bg-sky-500/15 text-[#38BDF8]">
              <MessageSquarePlus className="h-5 w-5" />
            </div>
            <div>
              <h2 className="text-sm font-bold text-[#F8FAFC] sm:text-base">
                Góp ý &amp; Báo lỗi trực tiếp
              </h2>
              <p className="mt-0.5 text-xs leading-relaxed text-slate-300">
                Gặp lỗi phát nhạc hoặc muốn thêm tính năng mới? Gửi thẳng phản hồi về hộp thư của
                Khang.
              </p>
            </div>
          </div>

          <button
            type="button"
            onClick={() => setActiveModal('feedback')}
            className="inline-flex shrink-0 items-center gap-2 rounded-xl bg-[#F8FAFC] px-4 py-2.5 text-xs font-bold text-[#07080C] shadow-md shadow-black/40 transition-colors hover:bg-white sm:text-sm"
          >
            <MessageSquarePlus className="h-4 w-4 text-[#0EA5E9]" />
            <span>Gửi góp ý ngay</span>
          </button>
        </section>
      </main>

      {/* 3. FOOTER */}
      <Footer onOpenFeedback={() => setActiveModal('feedback')} onOpenLegal={openLegal} />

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
            buildNumber={mobileInfo?.buildNumber ?? 12}
            releaseDate={mobileInfo?.releaseDate ?? siteConfig.android.fallbackDate}
            releaseNotes={mobileInfo?.releaseNotes ?? ''}
            windowsVersion={windowsBadge}
            onClose={() => setActiveModal(null)}
          />
        )}
        {activeModal === 'feedback' && (
          <FeedbackModal
            defaultPlatform={userPlatform}
            onOpenLegal={openLegal}
            onClose={() => setActiveModal(null)}
          />
        )}
        {legalTab && (
          <LegalModal activeTab={legalTab} onTabChange={openLegal} onClose={closeLegal} />
        )}
      </Suspense>
    </div>
  );
}

export default App;
