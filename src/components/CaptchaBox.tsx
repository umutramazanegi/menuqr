import React, { useCallback, useEffect, useRef, useState } from 'react';
import { RefreshCw, ShieldCheck } from 'lucide-react';

export interface CaptchaValue {
  id: string;
  answer: string;
  token: string;
}

interface TurnstileWidget {
  render: (el: HTMLElement, opts: Record<string, unknown>) => string;
  reset: (id?: string) => void;
  remove: (id?: string) => void;
}
declare global {
  interface Window {
    turnstile?: TurnstileWidget;
  }
}

let tsScript: Promise<void> | null = null;
function loadTurnstile(): Promise<void> {
  if (typeof window === 'undefined') return Promise.resolve();
  if (window.turnstile) return Promise.resolve();
  if (tsScript) return tsScript;
  tsScript = new Promise<void>((resolve, reject) => {
    const s = document.createElement('script');
    s.src = 'https://challenges.cloudflare.com/turnstile/v0/api.js?render=explicit';
    s.async = true;
    s.defer = true;
    s.onload = () => resolve();
    s.onerror = () => reject(new Error('turnstile'));
    document.head.appendChild(s);
  });
  return tsScript;
}

/**
 * Turnstile anahtarları tanımlıysa Cloudflare Turnstile, değilse yerleşik SVG
 * matematik CAPTCHA'yı gösterir. Sonuç onChange ile döner.
 */
export default function CaptchaBox({
  onChange,
  resetSignal = 0,
}: {
  onChange: (value: CaptchaValue) => void;
  resetSignal?: number;
}) {
  const [mode, setMode] = useState<'loading' | 'turnstile' | 'svg'>('loading');
  const [siteKey, setSiteKey] = useState('');
  const [svg, setSvg] = useState('');
  const [id, setId] = useState('');
  const [answer, setAnswer] = useState('');
  const boxRef = useRef<HTMLDivElement>(null);
  const widgetId = useRef<string | null>(null);
  const cbRef = useRef(onChange);
  cbRef.current = onChange;

  useEffect(() => {
    let alive = true;
    fetch('/api/captcha-config', { headers: { Accept: 'application/json' } })
      .then((r) => r.json())
      .then((c: { enabled?: boolean; siteKey?: string }) => {
        if (!alive) return;
        if (c.enabled && c.siteKey) {
          setSiteKey(c.siteKey);
          setMode('turnstile');
        } else setMode('svg');
      })
      .catch(() => alive && setMode('svg'));
    return () => {
      alive = false;
    };
  }, []);

  const loadSvg = useCallback(async () => {
    try {
      const res = await fetch('/api/captcha', { headers: { Accept: 'application/json' } });
      const d = await res.json();
      setId(d.id);
      setSvg(d.svg);
      setAnswer('');
      cbRef.current({ id: d.id, answer: '', token: '' });
    } catch {
      /* yoksay */
    }
  }, []);

  useEffect(() => {
    if (mode === 'svg') loadSvg();
  }, [mode, loadSvg]);

  useEffect(() => {
    if (mode !== 'turnstile' || !siteKey) return;
    let cancelled = false;
    loadTurnstile()
      .then(() => {
        if (cancelled || !boxRef.current || !window.turnstile) return;
        boxRef.current.innerHTML = '';
        widgetId.current = window.turnstile.render(boxRef.current, {
          sitekey: siteKey,
          language: (typeof navigator !== 'undefined' && navigator.language ? navigator.language.slice(0, 2) : 'tr'),
          callback: (token: string) => cbRef.current({ id: '', answer: '', token }),
          'expired-callback': () => cbRef.current({ id: '', answer: '', token: '' }),
          'error-callback': () => cbRef.current({ id: '', answer: '', token: '' }),
        });
      })
      .catch(() => cbRef.current({ id: '', answer: '', token: '' }));
    return () => {
      cancelled = true;
    };
  }, [mode, siteKey]);

  useEffect(() => {
    if (resetSignal === 0) return;
    if (mode === 'turnstile') {
      if (widgetId.current && window.turnstile) {
        try {
          window.turnstile.reset(widgetId.current);
        } catch {
          /* ignore */
        }
      }
      cbRef.current({ id: '', answer: '', token: '' });
    } else if (mode === 'svg') {
      loadSvg();
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [resetSignal]);

  if (mode === 'turnstile') {
    return (
      <div className="space-y-1.5 pt-1">
        <label className="text-[11px] font-semibold text-[#9a938c] uppercase tracking-wider block inline-flex items-center gap-1">
          <ShieldCheck className="w-3.5 h-3.5" /> Güvenlik Doğrulaması
        </label>
        <div ref={boxRef} className="cf-turnstile" />
      </div>
    );
  }

  return (
    <div className="space-y-1.5 pt-1">
      <div className="flex items-center justify-between">
        <label className="text-[11px] font-semibold text-[#9a938c] uppercase tracking-wider block">Güvenlik Doğrulaması</label>
        <button
          type="button"
          onClick={loadSvg}
          className="text-[10px] text-[#e5a962] hover:text-[#f5c278] inline-flex items-center gap-1"
        >
          <RefreshCw className="w-3 h-3" /> Yenile
        </button>
      </div>
      <div className="flex items-center gap-2.5">
        <div
          className="shrink-0 rounded-xl overflow-hidden border border-[#2e2c3d] bg-[#0e0d13] cursor-pointer"
          onClick={loadSvg}
          title="Yenilemek için tıklayın"
          dangerouslySetInnerHTML={{ __html: svg }}
        />
        <input
          type="text"
          inputMode="numeric"
          value={answer}
          onChange={(e) => {
            setAnswer(e.target.value);
            cbRef.current({ id, answer: e.target.value, token: '' });
          }}
          placeholder="Sonuç"
          className="flex-1 min-w-0 px-3.5 py-2.5 rounded-xl bg-[#0e0d13]/80 border border-[#2e2c3d] text-sm text-white placeholder:text-[#5f5952] focus:outline-none focus:border-[#e5a962] focus:ring-2 focus:ring-[#e5a962]/20 transition"
          required
        />
      </div>
    </div>
  );
}
