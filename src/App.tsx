import { useRef } from 'react';
import { motion, useMotionValue, useSpring } from 'framer-motion';
import { Download, Github, Smartphone } from 'lucide-react';
import { AcousticElectronCanvas } from './components/AcousticElectronCanvas';
import { Footer } from './components/Footer';
import { InstallGuidePanel } from './components/InstallGuidePanel';
import { siteConfig } from './config/siteConfig';
import { useGitHubReleases } from './hooks/useGitHubReleases';

const EASE_APPLE: [number, number, number, number] = [0.22, 1, 0.36, 1];

const CONTAINER_VARIANTS = {
  hidden: { opacity: 0 },
  visible: {
    opacity: 1,
    transition: {
      staggerChildren: 0.08,
    },
  },
};

const ITEM_VARIANTS = {
  hidden: { opacity: 0, y: 18 },
  visible: {
    opacity: 1,
    y: 0,
    transition: {
      duration: 0.55,
      ease: EASE_APPLE,
    },
  },
};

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

/**
 * Nút tải Windows (.exe) trung tâm duy nhất:
 * - Hút từ tính nhẹ (±6px) theo con trỏ bằng Framer Motion spring
 * - Viền ánh sáng chạy vòng quanh (Animated Conic Border Beam)
 * - Vệt sáng lướt chéo (Shine Sweep) khi hover + phản hồi Shockwave Burst khi bấm
 */
function MagneticDownloadButton({
  href,
  isDirectFile,
}: {
  href: string;
  isDirectFile: boolean;
}) {
  const btnRef = useRef<HTMLAnchorElement | null>(null);
  const rawX = useMotionValue(0);
  const rawY = useMotionValue(0);
  const springX = useSpring(rawX, { stiffness: 280, damping: 20, mass: 0.4 });
  const springY = useSpring(rawY, { stiffness: 280, damping: 20, mass: 0.4 });

  const handleMouseMove = (e: React.MouseEvent<HTMLAnchorElement>) => {
    const rect = btnRef.current?.getBoundingClientRect();
    if (!rect) return;
    const dx = (e.clientX - (rect.left + rect.width / 2)) / (rect.width / 2);
    const dy = (e.clientY - (rect.top + rect.height / 2)) / (rect.height / 2);
    rawX.set(Math.max(-6, Math.min(6, dx * 6)));
    rawY.set(Math.max(-6, Math.min(6, dy * 6)));
  };

  const handleMouseLeave = () => {
    rawX.set(0);
    rawY.set(0);
  };

  const handleClick = () => {
    window.dispatchEvent(new CustomEvent('khangmusic:pulse'));
  };

  return (
    <motion.a
      ref={btnRef}
      href={href}
      target={isDirectFile ? undefined : '_blank'}
      rel={isDirectFile ? undefined : 'noreferrer'}
      onMouseMove={handleMouseMove}
      onMouseLeave={handleMouseLeave}
      onClick={handleClick}
      style={{ x: springX, y: springY }}
      whileTap={{ scale: 0.96 }}
      className="group relative inline-flex items-center justify-center rounded-2xl p-[1.5px] shadow-[0_18px_54px_-12px_rgba(56,189,248,0.48)] focus:outline-none focus-visible:ring-2 focus-visible:ring-sky-400"
    >
      {/* Animated Conic Border Beam */}
      <span
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 overflow-hidden rounded-2xl"
      >
        <span className="cta-beam-spinner absolute -inset-[120%] block" />
      </span>

      {/* Crisp Button Surface */}
      <span className="relative flex items-center gap-3.5 overflow-hidden rounded-[14.5px] bg-[#F0F9FF] px-8 py-4 text-[#05070B] transition-colors duration-200 group-hover:bg-white sm:px-10 sm:py-[18px]">
        {/* Diagonal Shine Sweep */}
        <span
          aria-hidden="true"
          className="cta-shine-sweep pointer-events-none absolute inset-y-0 left-0 w-1/3 bg-gradient-to-r from-transparent via-sky-300/60 to-transparent opacity-0 group-hover:opacity-100"
        />

        <WindowsIcon className="relative z-10 h-5 w-5 text-[#0EA5E9]" />
        <span className="relative z-10 text-lg font-bold tracking-tight">
          Windows (.exe)
        </span>
        <Download className="relative z-10 h-5 w-5 stroke-[2.4] text-[#0EA5E9] transition-transform duration-200 group-hover:translate-y-0.5" />
      </span>
    </motion.a>
  );
}

export function App() {
  const release = useGitHubReleases();

  return (
    <div
      className="relative flex min-h-[100dvh] flex-col items-center justify-between px-4 py-5 sm:px-6 sm:py-7"
      style={{ touchAction: 'pan-y' }}
    >
      {/* Acoustic Energy Engine (200fps, 3D Parallax, 2 Speakers, Wave Bridge, Electrons) */}
      <AcousticElectronCanvas />

      {/* 1. HEADER TỐI GIẢN */}
      <header className="relative z-10 flex w-full max-w-4xl items-center justify-between">
        <div className="flex items-center gap-2.5">
          <span className="relative flex h-2.5 w-2.5">
            <span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-[#38BDF8]/60 opacity-75" />
            <span className="relative inline-flex h-2.5 w-2.5 rounded-full bg-[#38BDF8] shadow-[0_0_14px_rgba(56,189,248,0.95)]" />
          </span>
          <span className="text-xs font-bold tracking-[0.22em] text-[#F0F9FF] sm:text-[13px]">
            {siteConfig.brand.wordmark}
          </span>
        </div>

        <a
          href={siteConfig.brand.githubUrl}
          target="_blank"
          rel="noreferrer"
          aria-label="GitHub Repository"
          title="Xem mã nguồn & phát hành trên GitHub"
          className="inline-flex items-center gap-2 rounded-full border border-white/[0.12] bg-[#080C14]/88 px-3.5 py-1.5 text-xs font-medium text-slate-300 transition-all duration-200 hover:border-sky-400/50 hover:text-white hover:shadow-[0_0_20px_-6px_rgba(56,189,248,0.55)]"
        >
          <Github className="h-3.5 w-3.5 text-[#38BDF8]" />
          <span>GitHub</span>
        </a>
      </header>

      {/* 2. KHỐI TRUNG TÂM DUY NHẤT */}
      <motion.main
        variants={CONTAINER_VARIANTS}
        initial="hidden"
        animate="visible"
        className="relative z-10 my-auto flex w-full max-w-[680px] flex-col items-center py-6 text-center"
      >
        {/* Dynamic WINDOWS DESKTOP Badge with 4 animated mini EQ bars */}
        <motion.div variants={ITEM_VARIANTS}>
          <span className="inline-flex items-center gap-2.5 rounded-full border border-sky-400/30 bg-sky-500/10 px-3.5 py-1.5 text-[11px] font-semibold uppercase tracking-[0.2em] text-sky-300">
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
              <span
                className="animate-eq-bar h-full w-[2px] rounded-full bg-[#0EA5E9]"
                style={{ animationDelay: '110ms' }}
              />
            </span>
            <span>{siteConfig.brand.badge}</span>
          </span>
        </motion.div>

        {/* Metallic Shimmer Brand Title */}
        <motion.h1
          variants={ITEM_VARIANTS}
          className="text-metallic-shimmer mt-5 text-5xl font-extrabold tracking-tight drop-shadow-[0_0_36px_rgba(56,189,248,0.4)] sm:text-6xl md:text-7xl"
        >
          {siteConfig.brand.title}
        </motion.h1>

        {/* Concise 1-line Subtitle */}
        <motion.p
          variants={ITEM_VARIANTS}
          className="mt-4 text-base text-slate-300 sm:text-lg"
        >
          {siteConfig.brand.subtitle}
        </motion.p>

        {/* Balanced 2-Tier Download CTAs: Windows (.exe) + Symmetrical Android / iOS */}
        <motion.div
          variants={ITEM_VARIANTS}
          className="mt-9 flex w-full max-w-[460px] flex-col items-center gap-3.5"
        >
          <MagneticDownloadButton
            href={release.windowsUrl}
            isDirectFile={release.isDirectFile}
          />

          <div className="grid w-full grid-cols-1 gap-3 sm:grid-cols-2">
            <motion.a
              href={siteConfig.android.apkUrl}
              download={siteConfig.android.fileName}
              onClick={() => window.dispatchEvent(new CustomEvent('khangmusic:pulse'))}
              whileHover={{ y: -2 }}
              whileTap={{ scale: 0.97 }}
              className="group inline-flex items-center justify-center gap-2.5 rounded-2xl border border-white/15 bg-[#090D16]/92 px-5 py-3.5 text-[#F0F9FF] shadow-[0_12px_32px_-12px_rgba(0,0,0,0.8)] transition-colors duration-200 hover:border-sky-400/50 hover:bg-[#0E1524]"
            >
              <Smartphone className="h-[18px] w-[18px] shrink-0 text-[#38BDF8]" />
              <span className="text-[15.5px] font-bold tracking-tight">Android (.apk)</span>
              <Download className="h-4 w-4 shrink-0 stroke-[2.2] text-slate-300 transition-transform duration-200 group-hover:translate-y-0.5 group-hover:text-[#38BDF8]" />
            </motion.a>

            <motion.a
              href={siteConfig.ios.ipaUrl}
              download={siteConfig.ios.fileName}
              onClick={() => window.dispatchEvent(new CustomEvent('khangmusic:pulse'))}
              whileHover={{ y: -2 }}
              whileTap={{ scale: 0.97 }}
              className="group inline-flex items-center justify-center gap-2.5 rounded-2xl border border-white/15 bg-[#090D16]/92 px-5 py-3.5 text-[#F0F9FF] shadow-[0_12px_32px_-12px_rgba(0,0,0,0.8)] transition-colors duration-200 hover:border-sky-400/50 hover:bg-[#0E1524]"
            >
              <AppleIcon className="h-[18px] w-[18px] shrink-0 text-[#38BDF8]" />
              <span className="text-[15.5px] font-bold tracking-tight">iOS (.ipa)</span>
              <Download className="h-4 w-4 shrink-0 stroke-[2.2] text-slate-300 transition-transform duration-200 group-hover:translate-y-0.5 group-hover:text-[#38BDF8]" />
            </motion.a>
          </div>
        </motion.div>

        {/* 3D Tilt + Spotlight Windows Install Guide */}
        <motion.div variants={ITEM_VARIANTS} className="w-full">
          <InstallGuidePanel />
        </motion.div>
      </motion.main>

      {/* 3. FOOTER LIÊN HỆ TINH GỌN */}
      <Footer />
    </div>
  );
}

export default App;
