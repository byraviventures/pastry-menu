// app/(protected)/layout.tsx
import React from "react";

export default function ProtectedLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  // ⛔️ No cookie checks, no redirect here anymore.
  // We’ll protect routes later using NextAuth properly.
  return <>{children}</>;
}
