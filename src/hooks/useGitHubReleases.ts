import { useEffect, useState } from 'react';
import { siteConfig } from '../config/siteConfig';

export interface WindowsReleaseInfo {
  version: string;
  windowsUrl: string;
  isDirectFile: boolean;
}

interface GitHubAsset {
  name: string;
  browser_download_url: string;
}

interface GitHubRelease {
  tag_name: string;
  html_url: string;
  assets?: GitHubAsset[];
}

const CACHE_KEY = 'khang_music_win_release_v3';

function applyOverrides(data: WindowsReleaseInfo): WindowsReleaseInfo {
  const o = siteConfig.github.manualOverrides;
  return {
    version: o.version || data.version,
    windowsUrl: o.windowsUrl || data.windowsUrl,
    isDirectFile: o.windowsUrl ? true : data.isDirectFile,
  };
}

function getFallback(): WindowsReleaseInfo {
  return applyOverrides({
    version: siteConfig.fallback.version,
    windowsUrl: siteConfig.fallback.windowsUrl,
    isDirectFile: false,
  });
}

export function useGitHubReleases(): WindowsReleaseInfo {
  const [info, setInfo] = useState<WindowsReleaseInfo>(() => {
    try {
      const raw = localStorage.getItem(CACHE_KEY);
      if (raw) {
        const parsed = JSON.parse(raw) as { ts: number; data: WindowsReleaseInfo };
        const maxAge = siteConfig.github.cacheMinutes * 60 * 1000;
        if (Date.now() - parsed.ts < maxAge && parsed.data) {
          return applyOverrides(parsed.data);
        }
      }
    } catch {
      // Ignore storage access errors
    }
    return getFallback();
  });

  useEffect(() => {
    let cancelled = false;

    async function loadLatest() {
      try {
        const raw = localStorage.getItem(CACHE_KEY);
        if (raw) {
          const parsed = JSON.parse(raw) as { ts: number; data: WindowsReleaseInfo };
          const maxAge = siteConfig.github.cacheMinutes * 60 * 1000;
          if (Date.now() - parsed.ts < maxAge && parsed.data) {
            if (!cancelled) setInfo(applyOverrides(parsed.data));
            return;
          }
        }
      } catch {
        // Ignore storage errors
      }

      try {
        const res = await fetch(
          `https://api.github.com/repos/${siteConfig.github.desktopRepo}/releases/latest`,
          { headers: { Accept: 'application/vnd.github+json' } }
        );
        if (!res.ok) throw new Error('GitHub latest release unavailable');

        const rel = (await res.json()) as GitHubRelease;
        const exeAsset = rel.assets?.find((a) =>
          a.name.toLowerCase().endsWith('.exe')
        );

        const fresh: WindowsReleaseInfo = {
          version: rel.tag_name || siteConfig.fallback.version,
          windowsUrl: exeAsset?.browser_download_url || rel.html_url,
          isDirectFile: Boolean(exeAsset),
        };

        try {
          localStorage.setItem(
            CACHE_KEY,
            JSON.stringify({ ts: Date.now(), data: fresh })
          );
        } catch {
          // Ignore quota errors
        }

        if (!cancelled) {
          setInfo(applyOverrides(fresh));
        }
      } catch {
        if (!cancelled) setInfo(getFallback());
      }
    }

    loadLatest();
    return () => {
      cancelled = true;
    };
  }, []);

  return info;
}
