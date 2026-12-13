const DEFAULT_WEB3FORMS_KEY = '90dffb20-272a-4c13-b93f-71a058fce96e';
const RECIPIENT_EMAIL = 'khang.nguyen.eng@gmail.com';
const FALLBACK_FROM_EMAIL = 'feedback@khangmusic.app';
const VALID_CATEGORIES = ['Góp ý', 'Báo lỗi', 'Đề xuất'] as const;

type FeedbackCategory = (typeof VALID_CATEGORIES)[number];

const CATEGORY_ASCII: Record<FeedbackCategory, string> = {
  'Góp ý': 'Feedback',
  'Báo lỗi': 'Bug Report',
  'Đề xuất': 'Feature Request',
};

interface ApiReq {
  method?: string;
  body?: unknown;
}

interface ApiRes {
  status: (code: number) => ApiRes;
  json: (data: unknown) => void;
}

function isProviderSuccess(data: unknown): boolean {
  if (!data || typeof data !== 'object') return false;
  const success = (data as { success?: unknown }).success;
  return success === true || success === 'true';
}

async function postJsonWithTimeout(
  url: string,
  body: Record<string, unknown>,
  headers: Record<string, string> = {},
  timeoutMs = 4500
): Promise<{ ok: boolean; status: number; data: Record<string, unknown> | null; raw: string }> {
  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), timeoutMs);
  try {
    const res = await fetch(url, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        Accept: 'application/json',
        ...headers,
      },
      body: JSON.stringify(body),
      signal: controller.signal,
    });
    const raw = await res.text();
    let data: Record<string, unknown> | null = null;
    try {
      const parsed: unknown = JSON.parse(raw);
      if (parsed && typeof parsed === 'object') {
        data = parsed as Record<string, unknown>;
      }
    } catch {
      data = null;
    }
    return { ok: res.ok, status: res.status, data, raw };
  } finally {
    clearTimeout(timer);
  }
}

export default async function handler(req: ApiReq, res: ApiRes) {
  if (req.method !== 'POST') {
    return res.status(405).json({ ok: false, error: 'Method not allowed' });
  }

  let payload: Record<string, unknown> = {};
  if (typeof req.body === 'string') {
    try {
      const parsed: unknown = JSON.parse(req.body);
      if (parsed && typeof parsed === 'object') {
        payload = parsed as Record<string, unknown>;
      }
    } catch {
      payload = {};
    }
  } else if (req.body && typeof req.body === 'object') {
    payload = req.body as Record<string, unknown>;
  }

  if (payload.consentAccepted !== true) {
    return res.status(400).json({
      ok: false,
      error: 'Vui lòng đồng ý xử lý dữ liệu phản hồi trước khi gửi.',
    });
  }

  const rawCategory = String(payload.category ?? '').trim();
  if (!VALID_CATEGORIES.includes(rawCategory as FeedbackCategory)) {
    return res.status(400).json({
      ok: false,
      error: 'Loại phản hồi không hợp lệ.',
    });
  }
  const category = rawCategory as FeedbackCategory;

  const platform = String(payload.platform ?? 'Web').trim().slice(0, 40) || 'Web';
  const senderEmail = String(payload.senderEmail ?? '').trim().slice(0, 120);
  const message = String(payload.message ?? '').trim().slice(0, 3000);

  if (message.length < 5) {
    return res.status(400).json({
      ok: false,
      error: 'Vui lòng nhập nội dung góp ý ít nhất 5 ký tự.',
    });
  }

  const hasEmail = senderEmail.includes('@');
  const fromName = senderEmail || 'Nguoi dung Khang Music';
  const emailForProvider = hasEmail ? senderEmail : FALLBACK_FROM_EMAIL;
  const subject = `[Khang Music] ${CATEGORY_ASCII[category]} / ${category} (${platform})`;
  const formattedMessage = `Loai: ${category}\nNen tang: ${platform}\nLien he: ${senderEmail || 'An danh'}\n\n${message}`;
  const errors: string[] = [];

  // (a) Resend when RESEND_API_KEY is configured
  const resendApiKey = process.env.RESEND_API_KEY?.trim();
  if (resendApiKey) {
    try {
      const resendRes = await postJsonWithTimeout(
        'https://api.resend.com/emails',
        {
          from: process.env.RESEND_FROM_EMAIL || 'Khang Music Feedback <onboarding@resend.dev>',
          to: [RECIPIENT_EMAIL],
          subject,
          text: formattedMessage,
          ...(hasEmail ? { reply_to: senderEmail } : {}),
        },
        { Authorization: `Bearer ${resendApiKey}` }
      );
      if (resendRes.ok && typeof resendRes.data?.id === 'string' && resendRes.data.id.length > 0) {
        return res.status(200).json({ ok: true, provider: 'resend' });
      }
      errors.push(
        `resend:${String(resendRes.data?.message || resendRes.data?.name || resendRes.status)}`
      );
    } catch (err) {
      errors.push(`resend:${err instanceof Error ? err.message : 'network'}`);
    }
  }

  // (b) Web3Forms JSON (strict boolean botcheck: false, non-empty email fallback)
  try {
    const accessKey = process.env.WEB3FORMS_ACCESS_KEY?.trim() || DEFAULT_WEB3FORMS_KEY;
    const w3Res = await postJsonWithTimeout('https://api.web3forms.com/submit', {
      access_key: accessKey,
      botcheck: false,
      subject,
      from_name: fromName,
      email: emailForProvider,
      ...(hasEmail ? { replyto: senderEmail } : {}),
      category,
      platform,
      message: formattedMessage,
    });
    if (w3Res.ok && isProviderSuccess(w3Res.data)) {
      return res.status(200).json({ ok: true, provider: 'web3forms' });
    }
    errors.push(`web3forms:${String(w3Res.data?.message || w3Res.status)}`);
  } catch (err) {
    errors.push(`web3forms:${err instanceof Error ? err.message : 'network'}`);
  }

  // (c) FormSubmit.co AJAX fallback (strict success === true || 'true' check)
  try {
    const fsRes = await postJsonWithTimeout(`https://formsubmit.co/ajax/${RECIPIENT_EMAIL}`, {
      name: fromName,
      email: emailForProvider,
      _subject: subject,
      _template: 'table',
      _captcha: 'false',
      ...(hasEmail ? { _replyto: senderEmail } : {}),
      category,
      platform,
      message: formattedMessage,
    });
    if (fsRes.ok && isProviderSuccess(fsRes.data)) {
      return res.status(200).json({ ok: true, provider: 'formsubmit' });
    }
    errors.push(`formsubmit:${String(fsRes.data?.message || fsRes.status)}`);
  } catch (err) {
    errors.push(`formsubmit:${err instanceof Error ? err.message : 'network'}`);
  }

  return res.status(502).json({
    ok: false,
    error: errors.join(' | ') || 'Không thể gửi phản hồi lúc này.',
  });
}
