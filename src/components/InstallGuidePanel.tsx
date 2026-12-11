import { useState } from 'react';
import { ArrowRight, Check, Copy, Smartphone, Terminal } from 'lucide-react';
import { siteConfig } from '../config/siteConfig';

type PlatformTab = 'windows' | 'android' | 'ios';

const TABS: ReadonlyArray<{ id: PlatformTab; label: string }> = [
  { id: 'windows', label: 'Windows' },
  { id: 'android', label: 'Android' },
  { id: 'ios', label: 'iOS (IPA)' },
];

export function InstallGuidePanel({
  defaultTab = 'windows',
}: {
  defaultTab?: PlatformTab;
}) {
  const [activeTab, setActiveTab] = useState<PlatformTab>(defaultTab);
  const [copiedSource, setCopiedSource] = useState(false);

  const handleCopySource = async () => {
    try {
      await navigator.clipboard.writeText(siteConfig.ios.altStoreSourceUrl);
      setCopiedSource(true);
      window.setTimeout(() => setCopiedSource(false), 1800);
    } catch {
      // Ignore clipboard permission errors
    }
  };

  return (
    <section
      id="install"
      aria-label={siteConfig.installGuide.title}
      className="cv-auto relative mt-7 w-full overflow-hidden rounded-[22px] border border-white/[0.09] bg-gradient-to-b from-[#0F172A]/90 to-[#090D16]/95 p-5 text-left shadow-[0_18px_40px_-18px_rgba(0,0,0,0.8)] sm:p-6"
    >
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-x-10 top-0 h-px bg-gradient-to-r from-transparent via-sky-400/45 to-transparent"
      />
      <div className="flex flex-wrap items-center justify-between gap-3 border-b border-white/[0.08] pb-3.5">
        <div className="flex items-center gap-2 text-xs font-semibold uppercase tracking-[0.14em] text-sky-300">
          <Terminal className="h-3.5 w-3.5 text-[#38BDF8]" />
          <span>{siteConfig.installGuide.title}</span>
        </div>

        <div
          role="tablist"
          aria-label="Chọn nền tảng cài đặt"
          className="inline-flex rounded-xl border border-white/10 bg-[#060A13] p-1"
        >
          {TABS.map((tab) => {
            const active = activeTab === tab.id;
            return (
              <button
                key={tab.id}
                type="button"
                role="tab"
                aria-selected={active}
                onClick={() => setActiveTab(tab.id)}
                className={`rounded-lg px-3 py-1 text-xs font-semibold transition-colors ${
                  active
                    ? 'bg-sky-500 text-slate-950'
                    : 'text-slate-300 hover:text-white'
                }`}
              >
                {tab.label}
              </button>
            );
          })}
        </div>
      </div>

      {activeTab === 'windows' && (
        <ol className="mt-4 grid gap-2.5 sm:grid-cols-2">
          <li className="flex items-start gap-3 rounded-xl border border-white/[0.07] bg-white/[0.03] p-3.5">
            <span className="flex h-6 w-6 shrink-0 items-center justify-center rounded-full border border-sky-400/40 bg-sky-500/15 font-mono text-[11px] font-bold text-[#38BDF8]">
              01
            </span>
            <p className="text-[13px] leading-relaxed text-slate-300">
              Tải và mở tệp{' '}
              <code className="rounded border border-sky-400/30 bg-sky-500/15 px-1.5 py-0.5 font-mono text-xs text-sky-200">
                {siteConfig.installGuide.installerFileName}
              </code>
            </p>
          </li>

          <li className="flex items-start gap-3 rounded-xl border border-white/[0.07] bg-white/[0.03] p-3.5">
            <span className="flex h-6 w-6 shrink-0 items-center justify-center rounded-full border border-sky-400/40 bg-sky-500/15 font-mono text-[11px] font-bold text-[#38BDF8]">
              02
            </span>
            <p className="text-[13px] leading-relaxed text-slate-300">
              Nếu hiện SmartScreen, chọn{' '}
              <span className="rounded border border-white/15 bg-white/10 px-1.5 py-0.5 font-mono text-xs font-semibold text-white">
                More info
              </span>{' '}
              <ArrowRight className="inline h-3 w-3 text-[#38BDF8]" />{' '}
              <span className="rounded border border-sky-400/40 bg-sky-400/20 px-1.5 py-0.5 font-mono text-xs font-semibold text-sky-100">
                Run anyway
              </span>
              .
            </p>
          </li>
        </ol>
      )}

      {activeTab === 'android' && (
        <ol className="mt-4 grid gap-2.5 sm:grid-cols-2">
          <li className="flex items-start gap-3 rounded-xl border border-white/[0.07] bg-white/[0.03] p-3.5">
            <span className="flex h-6 w-6 shrink-0 items-center justify-center rounded-full border border-sky-400/40 bg-sky-500/15 font-mono text-[11px] font-bold text-[#38BDF8]">
              01
            </span>
            <p className="text-[13px] leading-relaxed text-slate-300">
              Tải tệp{' '}
              <code className="rounded border border-sky-400/30 bg-sky-500/15 px-1.5 py-0.5 font-mono text-xs text-sky-200">
                {siteConfig.android.fileName}
              </code>{' '}
              và mở từ thanh thông báo hoặc Trình quản lý tệp.
            </p>
          </li>

          <li className="flex items-start gap-3 rounded-xl border border-white/[0.07] bg-white/[0.03] p-3.5">
            <span className="flex h-6 w-6 shrink-0 items-center justify-center rounded-full border border-sky-400/40 bg-sky-500/15 font-mono text-[11px] font-bold text-[#38BDF8]">
              02
            </span>
            <p className="text-[13px] leading-relaxed text-slate-300">
              Bật{' '}
              <span className="font-semibold text-white">
                Cho phép cài đặt từ nguồn này
              </span>{' '}
              khi Android hỏi để cài bản mới nhất.
            </p>
          </li>
        </ol>
      )}

      {activeTab === 'ios' && (
        <div className="mt-4 space-y-2.5">
          <ol className="grid gap-2.5 sm:grid-cols-2">
            <li className="flex items-start gap-3 rounded-xl border border-white/[0.07] bg-white/[0.03] p-3.5">
              <span className="flex h-6 w-6 shrink-0 items-center justify-center rounded-full border border-sky-400/40 bg-sky-500/15 font-mono text-[11px] font-bold text-[#38BDF8]">
                01
              </span>
              <p className="text-[13px] leading-relaxed text-slate-300">
                Tải{' '}
                <code className="rounded border border-sky-400/30 bg-sky-500/15 px-1.5 py-0.5 font-mono text-xs text-sky-200">
                  {siteConfig.ios.fileName}
                </code>{' '}
                và cài bằng SideStore, AltStore hoặc ESign / TrollStore.
              </p>
            </li>

            <li className="flex items-start gap-3 rounded-xl border border-white/[0.07] bg-white/[0.03] p-3.5">
              <span className="flex h-6 w-6 shrink-0 items-center justify-center rounded-full border border-sky-400/40 bg-sky-500/15 font-mono text-[11px] font-bold text-[#38BDF8]">
                02
              </span>
              <p className="text-[13px] leading-relaxed text-slate-300">
                Hoặc thêm Source vào AltStore / SideStore để tự động cập nhật bản mới ngay trong app.
              </p>
            </li>
          </ol>

          <div className="flex flex-wrap items-center justify-between gap-2 rounded-xl border border-sky-400/20 bg-sky-500/[0.06] px-3.5 py-2.5">
            <div className="flex min-w-0 items-center gap-2 text-xs text-slate-300">
              <Smartphone className="h-3.5 w-3.5 shrink-0 text-[#38BDF8]" />
              <span className="truncate font-mono text-sky-200">
                {siteConfig.ios.altStoreSourceUrl}
              </span>
            </div>
            <div className="flex flex-wrap items-center gap-1.5">
              <a
                href={`altstore://source?url=${encodeURIComponent(siteConfig.ios.altStoreSourceUrl)}`}
                className="inline-flex shrink-0 items-center gap-1 rounded-lg border border-sky-400/40 bg-sky-500/20 px-2.5 py-1 text-xs font-semibold text-sky-100 transition-colors hover:bg-sky-500/30"
              >
                <span>+ AltStore</span>
              </a>
              <a
                href={`sidestore://source?url=${encodeURIComponent(siteConfig.ios.altStoreSourceUrl)}`}
                className="inline-flex shrink-0 items-center gap-1 rounded-lg border border-white/15 bg-white/[0.06] px-2.5 py-1 text-xs font-semibold text-slate-200 transition-colors hover:border-sky-400/40 hover:text-white"
              >
                <span>+ SideStore</span>
              </a>
              <button
                type="button"
                onClick={handleCopySource}
                className="inline-flex shrink-0 items-center gap-1.5 rounded-lg border border-sky-400/30 bg-sky-500/15 px-2.5 py-1 text-xs font-semibold text-sky-200 transition-colors hover:bg-sky-500/25"
              >
              {copiedSource ? (
                <>
                  <Check className="h-3.5 w-3.5 text-emerald-400" />
                  <span className="text-emerald-300">Đã sao chép</span>
                </>
              ) : (
                <>
                  <Copy className="h-3.5 w-3.5" />
                  <span>Sao chép Source</span>
                </>
              )}
            </button>
            </div>
          </div>
        </div>
      )}
    </section>
  );
}
