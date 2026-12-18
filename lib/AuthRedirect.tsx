"use client";
import { useEffect } from "react";
import { usePathname } from "next/navigation";
export default function AuthRedirect() {
  const path = usePathname();
  useEffect(() => { if (path !== "/login") location.href = "/login"; }, [path]);
  return null;
}
