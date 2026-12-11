const DEFAULT_WEB3FORMS_KEY = '90dffb20-272a-4c13-b93f-71a058fce96e';

interface ApiReq {
  method?: string;
  body?: unknown;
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

  if (message.length < 5) {
    return res
      .status(400)
      .json({ ok: false, error: 'Vui lòng nhập nội dung góp ý ít nhất 5 ký tự.' });
  }

  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), 10000);

  try {
    const accessKey = process.env.WEB3FORMS_ACCESS_KEY || DEFAULT_WEB3FORMS_KEY;
    const w3Res = await fetch('https://api.web3forms.com/submit', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        Accept: 'application/json',
      },
      body: JSON.stringify({
        access_key: accessKey,
        subject: `[Khang Music] ${category} (${platform})`,
        from_name: senderEmail || 'Người dùng Khang Music',
        ...(senderEmail.includes('@') ? { replyto: senderEmail } : {}),
        loai: category,
        nen_tang: platform,
        lien_he: senderEmail || 'Ẩn danh',
        message,
      }),
      signal: controller.signal,
    });

    const data = (await w3Res.json().catch(() => null)) as {
      success?: boolean;
      message?: string;
    } | null;

    if (!w3Res.ok || data?.success !== true) {
      return res
        .status(502)
        .json({ ok: false, error: data?.message || `HTTP ${w3Res.status}` });
    }

    return res.status(200).json({ ok: true, provider: 'web3forms' });
  } catch (err) {
    const msg = err instanceof Error ? err.message : 'Timeout';
    return res.status(504).json({ ok: false, error: msg });
  } finally {
    clearTimeout(timer);
  }
}
