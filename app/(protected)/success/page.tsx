'use client';

import { useEffect } from 'react';
import { useRouter } from 'next/navigation';

export default function SuccessPage() {
  const router = useRouter();

  useEffect(() => {
    // clear browser storage
    localStorage.removeItem('userPhone');
    localStorage.removeItem('pmUserPhone');

    // clear cookies
    document.cookie = 'userPhone=; Max-Age=0; path=/;';
    document.cookie = 'pmUserPhone=; Max-Age=0; path=/;';

    // redirect to login
    router.replace('/login');
  }, [router]);

  return (
    <main className="min-h-screen flex items-center justify-center bg-[#ede0d1]">
      <div className="p-6 rounded-2xl bg-white/90 shadow-xl text-center">
        <h1 className="text-lg font-semibold text-[#721113] mb-2">
          Order complete
        </h1>
        <p className="text-sm text-gray-600">
          Logging you out and returning to the login page…
        </p>
      </div>
    </main>
  );
}
