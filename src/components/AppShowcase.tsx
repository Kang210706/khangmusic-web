import { useEffect, useRef, useState } from 'react';
import { ChevronLeft, ChevronRight, Maximize2, Monitor, Smartphone, X } from 'lucide-react';

interface ScreenshotItem {
  src: string;
  title: string;
  caption: string;
  width: number;
  height: number;
}

const DESKTOP_SCREENS: ReadonlyArray<ScreenshotItem> = [
  {
    src: '/screenshots/desktop-home.webp',
    title: 'Trang chủ',
    caption: 'Giao diện 3 cột trực quan với gợi ý theo gu, bảng xếp hạng & trình phát radio',
    width: 1024,
    height: 549,
  },
  {
    src: '/screenshots/desktop-lyrics.webp',
    title: 'Lời bài hát',
    caption: 'Lời bài hát đồng bộ theo nhịp nhạc kèm nút căn chỉnh độ trễ (-0.5s / +0.5s)',
    width: 1024,
    height: 550,
  },
  {
    src: '/screenshots/desktop-player.webp',
    title: 'Toàn màn hình',
    caption: 'Chế độ nghe nhạc tập trung với bìa album sắc nét & chuyển đổi Song / Video',
    width: 1024,
    height: 552,
  },
];

const MOBILE_SCREENS: ReadonlyArray<ScreenshotItem> = [
  {
    src: '/screenshots/mobile-home.webp',
    title: 'Trang chủ',
    caption: 'Gợi ý theo gu & nghe nhanh',
    width: 472,
    height: 1024,
  },
  {
    src: '/screenshots/mobile-player.webp',
    title: 'Trình phát',
    caption: 'Chuyển bìa 3D & hẹn giờ ngủ',
    width: 472,
    height: 1024,
  },
  {
    src: '/screenshots/mobile-lyrics.webp',
    title: 'Lời & Nghệ sĩ',
    caption: 'Lyrics đồng bộ & thông tin nghệ sĩ',
    width: 472,
    height: 1024,
  },
  {
    src: '/screenshots/mobile-dsp.webp',
    title: 'EQ & Vang',
    caption: 'Equalizer 10 dải tần, Reverb & 8D',
    width: 472,
    height: 1024,
  },
  {
    src: '/screenshots/mobile-library.webp',
    title: 'Thư viện',
    caption: 'Nhập playlist Spotify, YT, SC',
    width: 472,
    height: 1024,
  },
  {
    src: '/screenshots/mobile-settings.webp',
    title: 'Giao diện',
    caption: 'Chế độ máy yếu & đồng bộ',
    width: 472,
    height: 1024,
  },
  {
    src: '/screenshots/mobile-network.webp',
    title: 'Cập nhật',
    caption: 'Luồng dự phòng & cập nhật OTA',
    width: 472,
    height: 1024,
  },
];

export function AppShowcase({
  defaultMode = 'desktop',
}: {
  defaultMode?: 'desktop' | 'mobile';
}) {
  const [mode, setMode] = useState<'desktop' | 'mobile'>(defaultMode);
  const [desktopIdx, setDesktopIdx] = useState(0);
  const [zoomed, setZoomed] = useState<ScreenshotItem | null>(null);
  const scrollRef = useRef<HTMLDivElement | null>(null);

  useEffect(() => {
    if (!zoomed) return;
    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    window.dispatchEvent(new CustomEvent('khangmusic:pause-canvas'));
    return () => {
      document.body.style.overflow = prevOverflow;
      window.dispatchEvent(new CustomEvent('khangmusic:resume-canvas'));
    };
  }, [zoomed]);

  const activeDesktop = DESKTOP_SCREENS[desktopIdx];

  const scrollCarousel = (dir: -1 | 1) => {
    const el = scrollRef.current;
    if (!el) return;
    el.scrollBy({ left: dir * 240, behavior: 'smooth' });
  };

  return (
    <section
      id="showcase"
      aria-label="Giao diện ứng dụng"
      className="cv-auto relative mt-8 w-full overflow-hidden rounded-[22px] border border-white/[0.09] bg-gradient-to-b from-[#0F172A]/90 to-[#090D16]/95 p-5 text-left shadow-[0_18px_40px_-18px_rgba(0,0,0,0.8)] sm:p-6"
    >
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-x-10 top-0 h-px bg-gradient-to-r from-transparent via-sky-400/45 to-transparent"
      />

      {/* Header & Mode Switcher */}
      <div className="flex flex-wrap items-center justify-between gap-3 border-b border-white/[0.08] pb-4">
        <div>
          <h2 className="text-sm font-bold tracking-tight text-white sm:text-base">
            Giao diện thực tế
          </h2>
          <p className="mt-0.5 text-xs text-slate-400">
            Đồng bộ trải nghiệm trên cả máy tính và điện thoại • Bấm ảnh để phóng to
          </p>
        </div>

        <div
          role="tablist"
          aria-label="Chọn nền tảng xem giao diện"
          className="inline-flex rounded-xl border border-white/10 bg-[#060A13] p-1"
        >
          <button
            type="button"
            role="tab"
            aria-selected={mode === 'desktop'}
            onClick={() => setMode('desktop')}
            className={`inline-flex items-center gap-1.5 rounded-lg px-3 py-1.5 text-xs font-semibold transition-colors ${
              mode === 'desktop'
                ? 'bg-sky-500 text-slate-950'
                : 'text-slate-300 hover:text-white'
            }`}
          >
            <Monitor className="h-3.5 w-3.5" />
            <span>Desktop (3)</span>
          </button>
          <button
            type="button"
            role="tab"
            aria-selected={mode === 'mobile'}
            onClick={() => setMode('mobile')}
            className={`inline-flex items-center gap-1.5 rounded-lg px-3 py-1.5 text-xs font-semibold transition-colors ${
              mode === 'mobile'
                ? 'bg-sky-500 text-slate-950'
                : 'text-slate-300 hover:text-white'
            }`}
          >
            <Smartphone className="h-3.5 w-3.5" />
            <span>Mobile (7)</span>
          </button>
        </div>
      </div>

      {/* DESKTOP SHOWCASE */}
      {mode === 'desktop' && (
        <div className="mt-5 space-y-4">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div className="flex flex-wrap gap-1.5">
              {DESKTOP_SCREENS.map((item, idx) => (
                <button
                  key={item.src}
                  type="button"
                  onClick={() => setDesktopIdx(idx)}
                  className={`rounded-lg border px-3 py-1.5 text-xs font-medium transition-colors ${
                    idx === desktopIdx
                      ? 'border-sky-400/50 bg-sky-500/15 text-sky-200'
                      : 'border-white/10 bg-white/[0.03] text-slate-300 hover:border-white/25 hover:text-white'
                  }`}
                >
                  {item.title}
                </button>
              ))}
            </div>
            <p className="text-xs text-slate-400">{activeDesktop.caption}</p>
          </div>

          <button
            type="button"
            onClick={() => setZoomed(activeDesktop)}
            className="group relative block w-full overflow-hidden rounded-2xl border border-white/15 bg-[#05070B] shadow-2xl focus:outline-none focus-visible:ring-2 focus-visible:ring-sky-400"
          >
            {/* Dark Studio Window Chrome */}
            <div className="flex items-center justify-between border-b border-white/[0.08] bg-[#0B101B] px-3.5 py-2">
              <div className="flex items-center gap-1.5" aria-hidden="true">
                <span className="h-2.5 w-2.5 rounded-full bg-rose-400/75" />
                <span className="h-2.5 w-2.5 rounded-full bg-amber-400/75" />
                <span className="h-2.5 w-2.5 rounded-full bg-emerald-400/75" />
              </div>
              <span className="font-mono text-[11px] tracking-wide text-slate-400">
                Khang Music — Windows Desktop
              </span>
              <span className="w-8" aria-hidden="true" />
            </div>

            <img
              src={activeDesktop.src}
              alt={`Khang Music Desktop — ${activeDesktop.title}`}
              width={activeDesktop.width}
              height={activeDesktop.height}
              loading="lazy"
              decoding="async"
              className="h-auto w-full object-cover transition-transform duration-300 group-hover:scale-[1.01]"
            />
            <span className="absolute bottom-3 right-3 inline-flex items-center gap-1.5 rounded-full border border-white/15 bg-black/80 px-2.5 py-1 text-[11px] font-medium text-slate-200 opacity-0 transition-opacity group-hover:opacity-100">
              <Maximize2 className="h-3 w-3 text-[#38BDF8]" />
              Phóng to
            </span>
          </button>
        </div>
      )}

      {/* MOBILE SHOWCASE CAROUSEL */}
      {mode === 'mobile' && (
        <div className="relative mt-5">
          <div className="mb-3 flex items-center justify-between">
            <span className="text-xs text-slate-400">
              Vuốt ngang để xem 7 màn hình thực tế trên Android &amp; iOS
            </span>
            <div className="hidden items-center gap-1.5 sm:flex">
              <button
                type="button"
                onClick={() => scrollCarousel(-1)}
                aria-label="Cuộn trái"
                className="inline-flex h-7 w-7 items-center justify-center rounded-lg border border-white/10 bg-white/[0.04] text-slate-300 transition-colors hover:border-sky-400/50 hover:text-white"
              >
                <ChevronLeft className="h-4 w-4" />
              </button>
              <button
                type="button"
                onClick={() => scrollCarousel(1)}
                aria-label="Cuộn phải"
                className="inline-flex h-7 w-7 items-center justify-center rounded-lg border border-white/10 bg-white/[0.04] text-slate-300 transition-colors hover:border-sky-400/50 hover:text-white"
              >
                <ChevronRight className="h-4 w-4" />
              </button>
            </div>
          </div>

          <div
            ref={scrollRef}
            className="flex snap-x snap-mandatory gap-4 overflow-x-auto pb-2"
          >
            {MOBILE_SCREENS.map((item) => (
              <button
                key={item.src}
                type="button"
                onClick={() => setZoomed(item)}
                className="group flex w-[185px] shrink-0 snap-start flex-col text-left focus:outline-none sm:w-[200px]"
              >
                <div className="relative overflow-hidden rounded-[22px] border border-white/15 bg-[#05070B] p-1 shadow-xl transition-colors group-hover:border-sky-400/50">
                  <img
                    src={item.src}
                    alt={`Khang Music Mobile — ${item.title}`}
                    width={item.width}
                    height={item.height}
                    loading="lazy"
                    decoding="async"
                    className="h-auto w-full rounded-[18px] object-cover"
                  />
                </div>
                <span className="mt-2 text-xs font-semibold text-white group-hover:text-sky-300">
                  {item.title}
                </span>
                <span className="text-[11px] text-slate-400">{item.caption}</span>
              </button>
            ))}
          </div>
        </div>
      )}

      {/* LIGHTBOX MODAL */}
      {zoomed && (
        <div
          role="dialog"
          aria-modal="true"
          aria-label={zoomed.title}
          onClick={() => setZoomed(null)}
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/88 p-4"
        >
          <div
            onClick={(e) => e.stopPropagation()}
            className="relative max-h-[92vh] max-w-5xl overflow-hidden rounded-2xl border border-white/15 bg-[#080C14] p-2 shadow-2xl"
          >
            <button
              type="button"
              onClick={() => setZoomed(null)}
              aria-label="Đóng ảnh"
              className="absolute right-3 top-3 z-10 inline-flex h-8 w-8 items-center justify-center rounded-full border border-white/20 bg-black/70 text-white transition-colors hover:bg-sky-500 hover:text-slate-950"
            >
              <X className="h-4 w-4" />
            </button>
            <img
              src={zoomed.src}
              alt={zoomed.title}
              className="max-h-[82vh] w-auto rounded-xl object-contain"
            />
            <div className="px-2 py-2 text-center">
              <p className="text-xs font-semibold text-white">{zoomed.title}</p>
              <p className="text-[11px] text-slate-400">{zoomed.caption}</p>
            </div>
          </div>
        </div>
      )}
    </section>
  );
}
