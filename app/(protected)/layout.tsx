// app/(protected)/layout.tsx
import React from "react";
import { cookies } from "next/headers";
import { redirect } from "next/navigation";

export default async function ProtectedLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  // In your Next version, cookies() is async -> we must await it
  const cookieStore = await cookies();

  // 1) Your custom auth cookies (email/password or phone)
  const hasLocalAuth =
    cookieStore.get("userAuth")?.value === "1" ||
    Boolean(cookieStore.get("userPhone")?.value);

  // 2) NextAuth’s own session cookie (for Google / Apple)
  // One of these names will exist, depending on HTTPS / dev
  const hasNextAuthSession =
    Boolean(cookieStore.get("next-auth.session-token")) ||
    Boolean(cookieStore.get("__Secure-next-auth.session-token"));

  const authed = hasLocalAuth || hasNextAuthSession;

  // If NOT logged in → send to /login
  if (!authed) {
    redirect("/login");
  }

  // If logged in → render the actual page
  return <>{children}</>;
}
