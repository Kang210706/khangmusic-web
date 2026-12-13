import { useEffect, useRef, useState } from 'react';
import { Check, Copy, Mail } from 'lucide-react';
import { siteConfig } from '../config/siteConfig';
import type { LegalTab } from './LegalModal';

export function Footer({
  onOpenFeedback,
  onOpenLegal,
}: {
  onOpenFeedback?: () => void;
  onOpenLegal?: (tab: LegalTab) => void;
}) {
  const [copied, setCopied] = useState(false);
  const timerRef = useRef<number | null>(null);

  useEffect(() => {
    return () => {
      if (timerRef.current !== null) {
        window.clearTimeout(timerRef.current);
      }
    };
  }, []);

  const handleCopy = async () => {
    try {
      await navigator.clipboard.writeText(siteConfig.brand.email);
      setCopied(true);
      if (timerRef.current !== null) {
        window.clearTimeout(timerRef.current);
      }
      timerRef.current = window.setTimeout(() => {
        setCopied(false);
      }, 1500);
    } catch {
      // Ignore clipboard permission errors
    }
  };

  return (
    <footer className="relative z-10 mt-10 w-full max-w-5xl border-t border-white/[0.08] pt-6 pb-2 text-xs text-slate-400">
      <div className="flex flex-col items-center justify-between gap-3 sm:flex-row">
        <div className="flex flex-wrap items-center justify-center gap-2 sm:justify-start">
          <span className="font-semibold text-slate-200">
            {siteConfig.brand.author} ({siteConfig.brand.title})
          </span>
          <span aria-hidden="true" className="text-slate-600">
            •
          </span>
          <div className="flex items-center gap-1.5">
            <a
              href={`mailto:${siteConfig.brand.email}`}
              className="inline-flex items-center gap-1.5 transition-colors hover:text-sky-300"
            >
              <Mail className="h-3.5 w-3.5 shrink-0 stroke-[1.75]" />
              <span>{siteConfig.brand.email}</span>
            </a>

            <button
              type="button"
              onClick={handleCopy}
              aria-label={copied ? 'Đã sao chép email' : 'Sao chép email'}
              title={copied ? 'Đã sao chép' : 'Sao chép email'}
              className="inline-flex items-center gap-1 rounded-md px-1.5 py-0.5 text-[11px] text-slate-400 transition-colors hover:bg-white/[0.06] hover:text-sky-300"
            >
              {copied ? (
                <>
                  <Check className="h-3 w-3 text-emerald-400" />
                  <span className="text-emerald-400">Đã sao chép</span>
                </>
              ) : (
                <Copy className="h-3 w-3" />
              )}
            </button>
          </div>
        </div>

        <div className="flex flex-wrap items-center justify-center gap-3">
          {onOpenLegal ? (
            <>
              <a
                href="/privacy"
                onClick={(e) => {
                  e.preventDefault();
                  onOpenLegal('privacy');
                }}
                className="text-xs font-medium text-slate-300 transition-colors hover:text-sky-300"
              >
                Chính sách bảo mật
              </a>
              <span aria-hidden="true" className="text-slate-600">
                •
              </span>
              <a
                href="/terms"
                onClick={(e) => {
                  e.preventDefault();
                  onOpenLegal('terms');
                }}
                className="text-xs font-medium text-slate-300 transition-colors hover:text-sky-300"
              >
                Điều khoản sử dụng
              </a>
            </>
          ) : (
            <>
              <a
                href="/privacy"
                className="text-xs font-medium text-slate-300 transition-colors hover:text-sky-300"
              >
                Chính sách bảo mật
              </a>
              <a
                href="/terms"
                className="text-xs font-medium text-slate-300 transition-colors hover:text-sky-300"
              >
                Điều khoản sử dụng
              </a>
            </>
          )}

          {onOpenFeedback && (
            <>
              <span aria-hidden="true" className="text-slate-600">
                •
              </span>
              <button
                type="button"
                onClick={onOpenFeedback}
                className="inline-flex items-center rounded-lg border border-white/12 bg-white/[0.04] px-2.5 py-1 text-xs font-medium text-sky-300 transition-colors hover:border-sky-400/40 hover:text-sky-200"
              >
                Góp ý
              </button>
            </>
          )}
        </div>
      </div>
    </footer>
  );
}
