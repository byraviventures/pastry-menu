// app/(protected)/layout.tsx
import React from "react";
import { cookies } from "next/headers";
import { redirect } from "next/navigation";
import { signOut } from "next-auth/react"

export default async function ProtectedLayout({ children }: { children: React.ReactNode }) {
  const cookieStore = await cookies();
  const authed =
    cookieStore.get("userAuth")?.value === "1" ||
    Boolean(cookieStore.get("userPhone")?.value);

  if (!authed) {
    redirect("/login");
  }
  const logout = () => {
  localStorage.removeItem("userEmail");
  document.cookie = "userEmail=; Max-Age=0; path=/;";
  document.cookie = "userAuth=; Max-Age=0; path=/;";
  document.cookie = "userPhone=; Max-Age=0; path=/;";

  signOut({
    callbackUrl: "/login",
  });
  };

  return <>{children}</>;
}