import { useEffect, useState } from 'react';
import { Download, Github, ShieldCheck, Sliders, Smartphone, Sparkles, Zap } from 'lucide-react';
import { AcousticElectronCanvas } from './components/AcousticElectronCanvas';
import { Footer } from './components/Footer';
import { InstallGuidePanel } from './components/InstallGuidePanel';
import { siteConfig } from './config/siteConfig';
import { useGitHubReleases } from './hooks/useGitHubReleases';

interface MobileVersionInfo {
  version: string;
  buildNumber: number;
  releaseDate: string;
  releaseNotes: string;
}

function detectInitialLiteMode(): boolean {
  if (typeof window === 'undefined') return false;
  try {
    const saved = window.localStorage.getItem('khangmusic_lite_mode');
    if (saved === '1') return true;
    if (saved === '0') return false;
    const reducedMotion = window.matchMedia?.('(prefers-reduced-motion: reduce)').matches;
    const lowCores =
      typeof navigator.hardwareConcurrency === 'number' && navigator.hardwareConcurrency <= 4;
    const devMem = (navigator as Navigator & { deviceMemory?: number }).deviceMemory;
    const lowRam = typeof devMem === 'number' && devMem <= 4;
    const smallScreen = window.innerWidth < 768;
    return Boolean(reducedMotion || lowCores || lowRam || smallScreen);
  } catch {
    return false;
  }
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

export function App() {
  const release = useGitHubReleases();
  const [liteMode, setLiteMode] = useState<boolean>(detectInitialLiteMode);
  const [mobileInfo, setMobileInfo] = useState<MobileVersionInfo | null>(null);
  const [showNotes, setShowNotes] = useState(false);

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

  const triggerPulse = () => {
    if (!liteMode) {
      window.dispatchEvent(new CustomEvent('khangmusic:pulse'));
    }
  };

  const mobileBadge = mobileInfo?.version ? `v${mobileInfo.version}` : 'Mới nhất';
  const windowsBadge = release.version ? release.version : 'Mới nhất';

  return (
    <div
      className={`relative flex min-h-[100dvh] flex-col items-center justify-between px-4 py-5 sm:px-6 sm:py-7 ${
        liteMode ? 'lite-mode' : ''
      }`}
      style={{ touchAction: 'pan-y' }}
    >
      <AcousticElectronCanvas liteMode={liteMode} />

      {/* 1. HEADER — SYNCED DESKTOP & MOBILE BRAND LOCKUP */}
      <header className="relative z-10 flex w-full max-w-5xl items-center justify-between gap-3">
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

        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={toggleLiteMode}
            title={liteMode ? 'Bật hiệu ứng nền' : 'Bật chế độ nhẹ cho máy yếu'}
            className={`inline-flex items-center gap-1.5 rounded-full border px-3 py-1.5 text-xs font-medium transition-colors ${
              liteMode
                ? 'border-emerald-400/40 bg-emerald-500/15 text-emerald-200'
                : 'border-white/15 bg-[#0B0F1A]/90 text-slate-300 hover:border-sky-400/50 hover:text-white'
            }`}
          >
            <Zap className="h-3.5 w-3.5 text-[#38BDF8]" />
            <span>{liteMode ? 'Chế độ nhẹ: Bật' : 'Chế độ nhẹ'}</span>
          </button>

          <a
            href={siteConfig.brand.githubUrl}
            target="_blank"
            rel="noreferrer"
            aria-label="GitHub Repository"
            title="Xem mã nguồn & phát hành trên GitHub"
            className="inline-flex items-center gap-1.5 rounded-full border border-white/15 bg-[#0B0F1A]/90 px-3.5 py-1.5 text-xs font-medium text-slate-300 transition-colors hover:border-sky-400/50 hover:text-white"
          >
            <Github className="h-3.5 w-3.5 text-[#38BDF8]" />
            <span>GitHub</span>
          </a>
        </div>
      </header>

      {/* 2. MAIN HERO & DOWNLOAD GRID */}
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

        {/* Title */}
        <h1 className="text-metallic-shimmer mt-4 text-4xl font-extrabold tracking-tight sm:text-6xl">
          {siteConfig.brand.title}
        </h1>

        <p className="mt-3 max-w-xl text-sm leading-relaxed text-slate-300 sm:text-base">
          {siteConfig.brand.subtitle}
        </p>

        {/* Micro-feature chips */}
        <div className="mt-5 flex flex-wrap items-center justify-center gap-2 text-xs text-slate-300">
          <span className="inline-flex items-center gap-1.5 rounded-full border border-white/10 bg-white/[0.04] px-3 py-1">
            <ShieldCheck className="h-3.5 w-3.5 text-emerald-400" />
            <span>Không quảng cáo</span>
          </span>
          <span className="inline-flex items-center gap-1.5 rounded-full border border-white/10 bg-white/[0.04] px-3 py-1">
            <Zap className="h-3.5 w-3.5 text-[#38BDF8]" />
            <span>Phát nhạc &lt;1s</span>
          </span>
          <span className="inline-flex items-center gap-1.5 rounded-full border border-white/10 bg-white/[0.04] px-3 py-1">
            <Sliders className="h-3.5 w-3.5 text-sky-300" />
            <span>EQ · Vang · 8D Audio</span>
          </span>
        </div>

        {/* Optional Changelog Pill */}
        {mobileInfo?.releaseNotes && (
          <div className="mt-4 w-full max-w-2xl">
            <button
              type="button"
              onClick={() => setShowNotes((v) => !v)}
              className="inline-flex items-center gap-2 rounded-full border border-sky-400/25 bg-[#0B0F1A]/90 px-4 py-1.5 text-xs font-medium text-sky-200 transition-colors hover:border-sky-400/50"
            >
              <Sparkles className="h-3.5 w-3.5 text-[#38BDF8]" />
              <span>
                Mobile {mobileBadge} ({mobileInfo.releaseDate}) •{' '}
                {showNotes ? 'Ẩn chi tiết' : 'Xem có gì mới'}
              </span>
            </button>
            {showNotes && (
              <div className="mt-2.5 whitespace-pre-line rounded-2xl border border-white/10 bg-[#0B0F1A]/95 p-4 text-left text-xs leading-relaxed text-slate-300 shadow-xl">
                {mobileInfo.releaseNotes}
              </div>
            )}
          </div>
        )}

        {/* Elevated 3-Platform Bento Download Grid */}
        <div className="mt-8 grid w-full grid-cols-1 gap-4 md:grid-cols-3">
          {/* Windows Card (Featured) */}
          <a
            href={release.windowsUrl}
            target={release.isDirectFile ? undefined : '_blank'}
            rel={release.isDirectFile ? undefined : 'noreferrer'}
            onClick={triggerPulse}
            className="studio-card group flex flex-col justify-between border-sky-400/40 bg-gradient-to-b from-sky-500/[0.14] via-[#0B1120] to-[#080C16] p-6 text-left"
          >
            <div
              aria-hidden="true"
              className="pointer-events-none absolute inset-x-8 top-0 h-px bg-gradient-to-r from-transparent via-sky-400/80 to-transparent"
            />
            <div className="flex items-start justify-between gap-2">
              <div className="flex h-11 w-11 items-center justify-center rounded-xl border border-sky-400/30 bg-sky-400/15 text-[#38BDF8]">
                <WindowsIcon className="h-5 w-5" />
              </div>
              <span className="rounded-full border border-sky-400/35 bg-sky-500/15 px-2.5 py-0.5 font-mono text-[11px] font-semibold text-sky-200">
                {windowsBadge}
              </span>
            </div>

            <div className="mt-5">
              <h2 className="text-lg font-bold text-white">Windows Desktop</h2>
              <p className="mt-1 text-xs text-slate-300">Trình cài đặt .exe • Windows 10/11 (64-bit)</p>
            </div>

            <div className="mt-5 inline-flex items-center justify-center gap-2 rounded-xl bg-[#F0F9FF] px-4 py-3 text-sm font-bold text-[#05070B] shadow-md transition-colors group-hover:bg-white">
              <Download className="h-4 w-4 text-[#0EA5E9]" />
              <span>Tải cho Windows</span>
            </div>
          </a>

          {/* Android Card */}
          <a
            href={siteConfig.android.apkUrl}
            download={siteConfig.android.fileName}
            onClick={triggerPulse}
            className="studio-card group flex flex-col justify-between p-6 text-left"
          >
            <div
              aria-hidden="true"
              className="pointer-events-none absolute inset-x-8 top-0 h-px bg-gradient-to-r from-transparent via-white/25 to-transparent"
            />
            <div className="flex items-start justify-between gap-2">
              <div className="flex h-11 w-11 items-center justify-center rounded-xl border border-white/10 bg-white/[0.06] text-[#38BDF8]">
                <Smartphone className="h-5 w-5" />
              </div>
              <span className="rounded-full border border-white/15 bg-white/[0.06] px-2.5 py-0.5 font-mono text-[11px] font-semibold text-slate-200">
                {mobileBadge}
              </span>
            </div>

            <div className="mt-5">
              <h2 className="text-lg font-bold text-white">Android</h2>
              <p className="mt-1 text-xs text-slate-400">Gói cài đặt trực tiếp .apk • Android 8.0+</p>
            </div>

            <div className="mt-5 inline-flex items-center justify-center gap-2 rounded-xl border border-white/15 bg-white/[0.07] px-4 py-3 text-sm font-bold text-white transition-colors group-hover:border-sky-400/50 group-hover:bg-sky-500/20">
              <Download className="h-4 w-4 text-[#38BDF8]" />
              <span>Tải cho Android</span>
            </div>
          </a>

          {/* iOS Card */}
          <a
            href={siteConfig.ios.ipaUrl}
            download={siteConfig.ios.fileName}
            onClick={triggerPulse}
            className="studio-card group flex flex-col justify-between p-6 text-left"
          >
            <div
              aria-hidden="true"
              className="pointer-events-none absolute inset-x-8 top-0 h-px bg-gradient-to-r from-transparent via-white/25 to-transparent"
            />
            <div className="flex items-start justify-between gap-2">
              <div className="flex h-11 w-11 items-center justify-center rounded-xl border border-white/10 bg-white/[0.06] text-[#38BDF8]">
                <AppleIcon className="h-5 w-5" />
              </div>
              <span className="rounded-full border border-white/15 bg-white/[0.06] px-2.5 py-0.5 font-mono text-[11px] font-semibold text-slate-200">
                {mobileBadge}
              </span>
            </div>

            <div className="mt-5">
              <h2 className="text-lg font-bold text-white">iOS / iPadOS</h2>
              <p className="mt-1 text-xs text-slate-400">File .ipa • AltStore / SideStore</p>
            </div>

            <div className="mt-5 inline-flex items-center justify-center gap-2 rounded-xl border border-white/15 bg-white/[0.07] px-4 py-3 text-sm font-bold text-white transition-colors group-hover:border-sky-400/50 group-hover:bg-sky-500/20">
              <Download className="h-4 w-4 text-[#38BDF8]" />
              <span>Tải cho iOS</span>
            </div>
          </a>
        </div>

        {/* Tabbed Install Guide */}
        <InstallGuidePanel />
      </main>

      {/* 3. FOOTER */}
      <Footer />
    </div>
  );
}

export default App;
