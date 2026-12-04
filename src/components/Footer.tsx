import { useEffect, useRef, useState } from 'react';
import { Check, Copy, Mail } from 'lucide-react';
import { siteConfig } from '../config/siteConfig';

export function Footer() {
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
    <footer className="relative z-10 flex select-text flex-col items-center justify-center gap-1.5 text-center text-xs text-slate-400 sm:flex-row sm:gap-2.5 sm:text-sm">
      <span className="font-medium text-slate-200">{siteConfig.brand.author}</span>

      <span aria-hidden="true" className="hidden text-slate-600 sm:inline">
        •
      </span>

      <div className="flex items-center gap-1.5">
        <a
          href={`mailto:${siteConfig.brand.email}`}
          className="inline-flex items-center gap-1.5 transition-colors hover:text-sky-400"
        >
          <Mail className="h-3.5 w-3.5 shrink-0 stroke-[1.75]" />
          <span>{siteConfig.brand.email}</span>
        </a>

        <button
          type="button"
          onClick={handleCopy}
          aria-label={copied ? 'Đã sao chép email' : 'Sao chép email'}
          title={copied ? 'Đã sao chép' : 'Sao chép email'}
          className="inline-flex items-center gap-1 rounded-md px-1.5 py-0.5 text-[11px] text-slate-400 transition-colors hover:bg-white/[0.06] hover:text-sky-400"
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
    </footer>
  );
}
