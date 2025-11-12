'use client';

import { useRouter } from 'next/navigation';
import { useState } from 'react';

export default function LoginPage() {
  const router = useRouter();
  const [phone, setPhone] = useState('');
  const [otp, setOtp] = useState('');
  const [sentOtp, setSentOtp] = useState<string | null>(null);
  const [error, setError] = useState('');

  const sendOtp = () => {
    setError('');
    const clean = phone.replace(/\D/g, '');
    if (clean.length < 8) return setError('Enter a valid phone number');
    const code = Math.floor(100000 + Math.random() * 900000).toString();
    setSentOtp(code); // demo-only; shows on screen
  };

  const verify = () => {
    setError('');
    if (otp !== sentOtp) return setError('Invalid code');

    // cookie for middleware (7 days)
    document.cookie = `userPhone=${phone}; path=/; max-age=${60 * 60 * 24 * 7}`;
    // optional: for header UI
    localStorage.setItem('userPhone', phone);

    router.replace('/');
  };

  return (
    <div className="relative min-h-screen">
      {/* Background layer (image + blur + tint) */}
      <div className="absolute inset-0 -z-10">
  {/* Background image (optional) */}
  <img
    src="/bg.jpg"
    onError={(e) => {
      (e.currentTarget.parentElement as HTMLElement).style.background = '#f3e7e9'; // fallback color
      e.currentTarget.style.display = 'none';
    }}
    alt=""
    className="w-full h-full object-cover"
  />
  {/* Add blur + color tint overlay */}
  <div className="absolute inset-0 backdrop-blur-lg bg-[#721113]/90" />
</div>


      {/* Centered card */}
      <div className="min-h-screen flex items-center justify-center px-4">
        <div className="w-full max-w-md rounded-2xl border border-white/40 bg-[#ede0d1]/90 backdrop-blur-md shadow-xl p-6">
          {/* Logo + brand */}
          <div className="flex items-center gap-3 mb-4">
            <img
              src="/Logo.png"
              alt="Logo"
              className="h-16 w-16 rounded-xl object-cover border border-[#721113]/20"
            />
            <div>
              <div className="text-lg font-semibold">Brulée – Patisserie & Boulangerie</div>
              <div className="text-xs text-gray-600">Order direct & save fees</div>
            </div>
          </div>

          <h1 className="text-xl font-semibold mb-1">Welcome back</h1>
          <p className="text-sm text-gray-600 mb-5">
            Sign in with your phone. We’ll send a one-time code.
          </p>

          {!sentOtp ? (
            <div className="space-y-3">
              <input
                value={phone}
                onChange={(e) => setPhone(e.target.value)}
                placeholder="Phone number"
                className="w-full px-3 py-2 rounded-xl border border-[#721113] bg"
              />
              {error && <div className="text-[#721113] text-sm">{error}</div>}
              <button
                onClick={sendOtp}
                className="w-full py-2 rounded-xl bg-[#721113] text-[#ede0d1] hover:opacity-95"
              >
                Send OTP
              </button>
            </div>
          ) : (
            <div className="space-y-3">
              <div className="p-3 rounded-xl border border-[#721113] bg text-sm">
                Demo OTP: <b>{sentOtp}</b>
              </div>
              <input
                value={otp}
                onChange={(e) => setOtp(e.target.value)}
                placeholder="Enter 6-digit code"
                className="w-full px-3 py-2 rounded-xl border border-[#721113] bg/90"
              />
              {error && <div className="text-[#721113] text-sm">{error}</div>}
              <button
                onClick={verify}
                className="w-full py-2 rounded-xl bg-[#721113] text-[#ede0d1] hover:opacity-95"
              >
                Verify & Continue
              </button>
              <button
                onClick={() => setSentOtp(null)}
                className="w-full py-2 rounded-xl border border-[#ede0d1] text-[#ede0d1]/80 bg-[#721113]/80"
              >
                Edit phone
              </button>
            </div>
          )}

          <div className="mt-6 text-[11px] text-gray-600 text-center">
            By continuing, you agree to our Terms & Privacy Policy.
          </div>
        </div>
      </div>
    </div>
  );
}
