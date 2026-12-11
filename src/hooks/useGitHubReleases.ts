import { useEffect, useState } from 'react';
import { siteConfig } from '../config/siteConfig';

export interface WindowsReleaseInfo {
  version: string;
  windowsUrl: string;
  isDirectFile: boolean;
  sizeBytes: number | null;
  publishedAt: string | null;
  sha256: string | null;
}

interface GitHubAsset {
  name: string;
  browser_download_url: string;
  size?: number;
  digest?: string | null;
}

interface GitHubRelease {
  tag_name: string;
  html_url: string;
  draft: boolean;
  prerelease: boolean;
  published_at: string | null;
  created_at?: string | null;
  assets?: GitHubAsset[];
}

const CACHE_KEY = 'khang_music_win_release_v5';

function applyOverrides(data: WindowsReleaseInfo): WindowsReleaseInfo {
  const o = siteConfig.github.manualOverrides;
  return {
    version: o.version || data.version,
    windowsUrl: o.windowsUrl || data.windowsUrl,
    isDirectFile: o.windowsUrl ? true : data.isDirectFile,
    sizeBytes: data.sizeBytes ?? null,
    publishedAt: data.publishedAt ?? null,
    sha256: data.sha256 ?? null,
  };
}

function getFallback(): WindowsReleaseInfo {
  return applyOverrides({
    version: siteConfig.fallback.version,
    windowsUrl: siteConfig.fallback.windowsUrl,
    isDirectFile: false,
    sizeBytes: null,
    publishedAt: null,
    sha256: null,
  });
}

function parseSemver(tag: string): [number, number, number] {
  const match = tag.match(/(\d+)\.(\d+)\.(\d+)/);
  if (!match) return [0, 0, 0];
  return [Number(match[1]), Number(match[2]), Number(match[3])];
}

function compareReleasesDesc(a: GitHubRelease, b: GitHubRelease): number {
  const timeA = Date.parse(a.published_at || a.created_at || '') || 0;
  const timeB = Date.parse(b.published_at || b.created_at || '') || 0;
  if (timeB !== timeA) return timeB - timeA;

  const [aMaj, aMin, aPat] = parseSemver(a.tag_name);
  const [bMaj, bMin, bPat] = parseSemver(b.tag_name);
  if (bMaj !== aMaj) return bMaj - aMaj;
  if (bMin !== aMin) return bMin - aMin;
  return bPat - aPat;
}

function pickBestExeAsset(assets?: GitHubAsset[]): GitHubAsset | undefined {
  if (!assets || assets.length === 0) return undefined;
  const exeAssets = assets.filter((a) => a.name.toLowerCase().endsWith('.exe'));
  if (exeAssets.length === 0) return undefined;
  if (exeAssets.length === 1) return exeAssets[0];

  const setupExe = exeAssets.find((a) => /setup|installer|install/i.test(a.name));
  return setupExe ?? exeAssets[0];
}

function cleanSha256(digest?: string | null): string | null {
  if (!digest) return null;
  return digest.replace(/^sha256:/i, '').trim() || null;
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
      let hasFreshCache = false;
      try {
        const raw = localStorage.getItem(CACHE_KEY);
        if (raw) {
          const parsed = JSON.parse(raw) as { ts: number; data: WindowsReleaseInfo };
          const maxAge = siteConfig.github.cacheMinutes * 60 * 1000;
          if (Date.now() - parsed.ts < maxAge && parsed.data) {
            hasFreshCache = true;
            if (!cancelled) setInfo(applyOverrides(parsed.data));
          }
        }
      } catch {
        // Ignore storage errors
      }

      if (hasFreshCache) return;

      const repo = siteConfig.github.desktopRepo;
      const headers: HeadersInit = { Accept: 'application/vnd.github+json' };

      try {
        const listRes = await fetch(
          `https://api.github.com/repos/${repo}/releases?per_page=10`,
          { headers, cache: 'no-store' }
        );

        let chosenRelease: GitHubRelease | undefined;
        let chosenExe: GitHubAsset | undefined;

        if (listRes.ok) {
          const releases = (await listRes.json()) as GitHubRelease[];
          const validReleases = releases
            .filter((r) => !r.draft)
            .sort(compareReleasesDesc);

          for (const rel of validReleases) {
            const exe = pickBestExeAsset(rel.assets);
            if (exe) {
              chosenRelease = rel;
              chosenExe = exe;
              break;
            }
          }

          if (!chosenRelease && validReleases.length > 0) {
            chosenRelease = validReleases[0];
          }
        } else {
          const latestRes = await fetch(
            `https://api.github.com/repos/${repo}/releases/latest`,
            { headers, cache: 'no-store' }
          );
          if (!latestRes.ok) throw new Error('GitHub releases unavailable');
          chosenRelease = (await latestRes.json()) as GitHubRelease;
          chosenExe = pickBestExeAsset(chosenRelease.assets);
        }

        if (!chosenRelease) throw new Error('No releases found');

        const fresh: WindowsReleaseInfo = {
          version: chosenRelease.tag_name || siteConfig.fallback.version,
          windowsUrl: chosenExe?.browser_download_url || chosenRelease.html_url,
          isDirectFile: Boolean(chosenExe),
          sizeBytes: chosenExe?.size ?? null,
          publishedAt: chosenRelease.published_at || chosenRelease.created_at || null,
          sha256: cleanSha256(chosenExe?.digest),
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
