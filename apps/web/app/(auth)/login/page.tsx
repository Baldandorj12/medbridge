'use client';

import { useEffect, useState } from 'react';
import { AppBar } from '../../../components/AppBar';
import { Button } from '../../../components/Button';
import { api } from '../../../lib/api';
import { getAnonymousSessionId, setAuthenticatedSession } from '../../../lib/session';

export default function LoginPage() {
  const [phone, setPhone] = useState('+976');
  const [sent, setSent] = useState(false);
  const [retryAt, setRetryAt] = useState<number | null>(null);
  const [, tick] = useState(0);
  const [error, setError] = useState<string | null>(null);

  const remaining = retryAt ? Math.max(0, Math.ceil((retryAt - Date.now()) / 1000)) : 0;

  useEffect(() => {
    if (!retryAt) return;
    const id = window.setInterval(() => tick((value) => value + 1), 1000);
    return () => window.clearInterval(id);
  }, [retryAt]);

  const send = async () => {
    setError(null);
    try {
      await api.auth.requestOtp(phone);
      sessionStorage.setItem('hospital.loginPhone', phone);
      setSent(true);
      setRetryAt(Date.now() + 60_000);
    } catch (cause) {
      setError((cause as Error).message);
    }
  };

  return (
    <div className="min-h-screen bg-[#F4F6FB]">
      <AppBar title="Нэвтрэх" backHref="/" />

      <div className="mx-auto max-w-[430px] px-4 pt-6">
        <h1 className="text-[26px] font-extrabold leading-tight text-[#141B34]">
          Утасны дугаараа оруулна уу
        </h1>
        <p className="mt-2 text-[15px] leading-7 text-[#6B7385]">
          Баталгаажуулах код мессежээр илгээнэ. Нууц үг санах шаардлагагүй.
        </p>

        <div className="mt-6 rounded-[18px] border border-[#E9ECF4] bg-white p-4 shadow-sm">
          <label htmlFor="phone" className="text-[14px] font-bold text-[#141B34]">
            Утасны дугаар
          </label>
          <input
            id="phone"
            type="tel"
            inputMode="tel"
            autoComplete="tel"
            className="mt-2 min-h-[56px] w-full rounded-[14px] border border-[#D8DEEA] px-4 text-[18px] font-bold text-[#141B34] outline-none focus:border-[#2D4EF5] focus:ring-2 focus:ring-[#2D4EF5]/20"
            value={phone}
            onChange={(event) => setPhone(event.target.value)}
          />

          <Button
            onClick={send}
            className="mt-3"
            disabled={remaining > 0 || phone.length < 12}
          >
            {remaining > 0 ? `${remaining} сек дараа дахин авах` : 'Код авах'}
          </Button>

          {error && <p className="mt-2 text-[14px] text-[#C43438]">{error}</p>}

          {sent && (
            <a
              href="/verify"
              className="mt-3 block text-center text-[15px] font-bold text-[#2D4EF5]"
            >
              Код оруулах →
            </a>
          )}
        </div>

        <DevLoginPanel />
      </div>
    </div>
  );
}

/**
 * ⚠️ ЗӨВХӨН ХӨГЖҮҮЛЭЛТИЙН ХЭРЭГСЭЛ — OTP-гүй шууд нэвтрэх.
 *
 * SMS провайдер холбогдоогүй үед код зөвхөн серверийн лог дээр гардаг тул
 * урсгал турших боломжгүй болдог. Мөн админ панел үзэхэд coordinator/doctor
 * токен хэрэгтэй.
 *
 * Backend талд гурван давхар хамгаалалттай — `dev-auth.controller.ts`.
 */
const DEV_ROLES = [
  { role: 'patient' as const, label: 'Өвчтөн', hint: 'Зовиур, багц, аялал' },
  { role: 'coordinator' as const, label: 'Координатор', hint: 'Админ панел — дараалал' },
  { role: 'doctor' as const, label: 'Эмч', hint: 'Админ панел — дүгнэлт' },
  { role: 'admin' as const, label: 'Админ', hint: 'Бүх эрх' },
];

function DevLoginPanel() {
  const [busy, setBusy] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);

  if (process.env.NODE_ENV === 'production') return null;

  const login = async (role: (typeof DEV_ROLES)[number]['role']) => {
    setBusy(role);
    setError(null);
    try {
      const result = await api.auth.devLogin(role, getAnonymousSessionId());

      // `setAuthenticatedSession` нь анонимын ID-г мөн устгана — эс тэгвэл
      // дараагийн зовиур эзэнгүй үүсч, профайлд холбогдохгүй.
      setAuthenticatedSession(result);

      if (role === 'patient') {
        location.href = '/profiles';
      } else {
        // Админ панел тусдаа порт дээр. Токеныг тэнд дамжуулна.
        window.localStorage.setItem('hospital.adminAccessToken', result.accessToken);
        location.href = 'http://localhost:3001';
      }
    } catch (cause) {
      setError((cause as Error).message);
    } finally {
      setBusy(null);
    }
  };

  return (
    <div className="mt-5 rounded-[18px] border-2 border-dashed border-[#F6C445] bg-[#FFF7E0] p-4">
      <p className="text-[13px] font-extrabold uppercase tracking-wider text-[#8A6412]">
        Хөгжүүлэлтийн горим
      </p>
      <p className="mt-1.5 text-[14px] leading-6 text-[#8A6412]">
        SMS холбогдоогүй тул OTP-гүй шууд нэвтэрч бүх урсгалыг үзэж болно.
      </p>

      <div className="mt-3 grid grid-cols-2 gap-2">
        {DEV_ROLES.map((item) => (
          <button
            key={item.role}
            type="button"
            onClick={() => login(item.role)}
            disabled={busy !== null}
            className="min-h-[64px] rounded-[14px] border border-[#E4C97A] bg-white px-3 py-2 text-left transition-colors hover:bg-[#FFFCF2] disabled:opacity-50"
          >
            <div className="text-[15px] font-extrabold text-[#141B34]">
              {busy === item.role ? '…' : item.label}
            </div>
            <div className="mt-0.5 text-[12px] leading-4 text-[#8A6412]">{item.hint}</div>
          </button>
        ))}
      </div>

      {error && <p className="mt-2 text-[13px] text-[#C43438]">{error}</p>}
    </div>
  );
}
