// app/(protected)/layout.tsx
import { cookies } from 'next/headers';
import { redirect } from 'next/navigation';
import React from 'react';

export default async function ProtectedLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const cookieStore = await cookies(); // 👈 await is required in your Next version

  const authed =
    cookieStore.get('userAuth')?.value === '1' ||
    Boolean(cookieStore.get('userPhone')?.value);

  if (!authed) {
    redirect('/login');
  }

  return <>{children}</>;
}
