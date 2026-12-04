import { useRef } from 'react';
import { motion, useMotionValue, useSpring, useTransform } from 'framer-motion';
import { ArrowRight, Terminal } from 'lucide-react';
import { siteConfig } from '../config/siteConfig';

/**
 * Khung Hướng dẫn cài đặt nhanh:
 * - Nền tối sắc nét bg-[#080C14]/88, không dùng backdrop-filter blur nặng GPU
 * - Spotlight bám tọa độ chuột cập nhật trực tiếp qua CSS variables (--mx, --my) -> 0 React re-render
 * - Nghiêng 3D siêu mượt (±2.5°) bằng Framer Motion spring
 */
export function InstallGuidePanel() {
  const cardRef = useRef<HTMLDivElement | null>(null);

  const normX = useMotionValue(0);
  const normY = useMotionValue(0);
  const rotateY = useSpring(useTransform(normX, [-0.5, 0.5], [-2.5, 2.5]), {
    stiffness: 220,
    damping: 26,
  });
  const rotateX = useSpring(useTransform(normY, [-0.5, 0.5], [2.5, -2.5]), {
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

  return (
    <div className="mt-8 w-full max-w-[540px] sm:mt-9" style={{ perspective: 1000 }}>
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
              'radial-gradient(320px circle at var(--mx, 50%) var(--my, 50%), rgba(56, 189, 248, 0.15), transparent 65%)',
          }}
        />

        <div className="relative z-10">
          {/* Header */}
          <div className="flex items-center gap-2 text-xs font-semibold uppercase tracking-[0.14em] text-sky-300/90">
            <Terminal className="h-3.5 w-3.5 text-[#38BDF8]" />
            <span>{siteConfig.installGuide.title}</span>
          </div>

          {/* 2 Crisp Step Sub-cards */}
          <ol className="mt-4 space-y-2.5 text-left">
            <li className="flex items-start gap-3.5 rounded-xl border border-white/[0.07] bg-white/[0.035] p-4 transition-colors duration-200 hover:border-sky-400/25 hover:bg-white/[0.07]">
              <span className="mt-0.5 flex h-7 w-7 shrink-0 items-center justify-center rounded-full border border-sky-400/40 bg-sky-500/15 font-mono text-[11px] font-semibold text-[#38BDF8] shadow-[0_0_16px_rgba(56,189,248,0.28)]">
                01
              </span>
              <p className="text-[13px] leading-relaxed text-slate-300 sm:text-sm">
                Tải về và mở tệp cài đặt{' '}
                <code className="mx-0.5 inline-block rounded-md border border-sky-400/30 bg-sky-500/15 px-2 py-0.5 font-mono text-xs font-medium text-sky-200">
                  {siteConfig.installGuide.installerFileName}
                </code>
              </p>
            </li>

            <li className="flex items-start gap-3.5 rounded-xl border border-white/[0.07] bg-white/[0.035] p-4 transition-colors duration-200 hover:border-sky-400/25 hover:bg-white/[0.07]">
              <span className="mt-0.5 flex h-7 w-7 shrink-0 items-center justify-center rounded-full border border-sky-400/40 bg-sky-500/15 font-mono text-[11px] font-semibold text-[#38BDF8] shadow-[0_0_16px_rgba(56,189,248,0.28)]">
                02
              </span>
              <p className="text-[13px] leading-relaxed text-slate-300 sm:text-sm">
                Nếu Windows SmartScreen hiện cảnh báo, chọn{' '}
                <span className="mx-0.5 inline-flex items-center rounded-md border border-white/15 bg-white/10 px-2 py-0.5 font-mono text-xs font-semibold text-white">
                  More info
                </span>{' '}
                <ArrowRight className="mx-0.5 inline h-3.5 w-3.5 text-[#38BDF8]" />{' '}
                <span className="mx-0.5 inline-flex items-center rounded-md border border-sky-400/40 bg-sky-400/20 px-2 py-0.5 font-mono text-xs font-semibold text-sky-100">
                  Run anyway
                </span>{' '}
                để hoàn tất cài đặt.
              </p>
            </li>
          </ol>
        </div>
      </motion.div>
    </div>
  );
}
