const OWNER_EMAIL = 'khang.nguyen.eng@gmail.com';

interface ApiReq {
  method?: string;
  body?: unknown;
  headers?: Record<string, string | string[] | undefined>;
}

interface ApiRes {
  status: (code: number) => ApiRes;
  json: (data: unknown) => void;
}

export default async function handler(req: ApiReq, res: ApiRes) {
  if (req.method !== 'POST') {
    return res.status(405).json({ ok: false, error: 'Method not allowed' });
  }

  let payload: Record<string, unknown> = {};
  if (typeof req.body === 'string') {
    try {
      payload = JSON.parse(req.body) as Record<string, unknown>;
    } catch {
      payload = {};
    }
  } else if (req.body && typeof req.body === 'object') {
    payload = req.body as Record<string, unknown>;
  }

  const honey = String(payload.honey ?? '').trim();
  if (honey) {
    return res.status(200).json({ ok: true });
  }

  const category = String(payload.category ?? 'Góp ý').trim().slice(0, 40);
  const platform = String(payload.platform ?? 'Web').trim().slice(0, 40);
  const senderEmail = String(payload.senderEmail ?? '').trim().slice(0, 120);
  const message = String(payload.message ?? '').trim().slice(0, 3000);
  const userAgent = String(req.headers?.['user-agent'] ?? '').slice(0, 250);

  if (message.length < 5) {
    return res
      .status(400)
      .json({ ok: false, error: 'Vui lòng nhập nội dung góp ý ít nhất 5 ký tự.' });
  }

  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), 10000);

  try {
    const resendKey = process.env.RESEND_API_KEY;
    if (resendKey) {
      const resendRes = await fetch('https://api.resend.com/emails', {
        method: 'POST',
        headers: {
          Authorization: `Bearer ${resendKey}`,
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          from: 'Khang Music <onboarding@resend.dev>',
          to: [OWNER_EMAIL],
          subject: `[Khang Music] ${category} (${platform})`,
          text: [
            `Loại: ${category}`,
            `Nền tảng: ${platform}`,
            `Người gửi: ${senderEmail || 'Ẩn danh'}`,
            `Trình duyệt: ${userAgent}`,
            '',
            message,
          ].join('\n'),
        }),
        signal: controller.signal,
      });

      if (!resendRes.ok) {
        const errText = await resendRes.text();
        return res.status(502).json({ ok: false, error: errText });
      }
      return res.status(200).json({ ok: true, provider: 'resend' });
    }

    const fsRes = await fetch(
      `https://formsubmit.co/ajax/${encodeURIComponent(OWNER_EMAIL)}`,
      {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Accept: 'application/json',
          Origin: 'https://khangmusic-web.vercel.app',
          Referer: 'https://khangmusic-web.vercel.app/',
          'User-Agent': 'KhangMusicWeb/1.0',
        },
        body: JSON.stringify({
          _subject: `[Khang Music] ${category} (${platform})`,
          _template: 'table',
          _captcha: 'false',
          loai: category,
          nen_tang: platform,
          email_lien_he: senderEmail || 'Ẩn danh',
          noi_dung: message,
          trinh_duyet: userAgent,
        }),
        signal: controller.signal,
      }
    );

    const data = (await fsRes.json().catch(() => null)) as {
      success?: string | boolean;
      message?: string;
    } | null;

    if (!fsRes.ok || (data && data.success !== 'true' && data.success !== true)) {
      const msg = data?.message || `HTTP ${fsRes.status}`;
      const needsActivation = msg.toLowerCase().includes('activate');
      return res.status(502).json({
        ok: false,
        needsActivation,
        error: msg,
      });
    }

    return res.status(200).json({ ok: true, provider: 'formsubmit' });
  } catch (err) {
    const msg = err instanceof Error ? err.message : 'Timeout';
    return res.status(504).json({ ok: false, error: msg });
  } finally {
    clearTimeout(timer);
  }
}
