"use client";

import { Bike } from "lucide-react";
import { usePathname } from "next/navigation";

export default function Footer() {
  const pathname = usePathname();

  if (
    pathname === "/" ||
    pathname === "/auth/login" ||
    pathname === "/auth/signup" ||
    pathname === "/auth/confirm-email" ||
    pathname === "/auth/forgot-password" ||
    pathname === "/welcome" ||
    pathname === "/explore" ||
    pathname === "/discover" ||
    pathname === "/community" ||
    pathname === "/dashboard" ||
    pathname === "/map" ||
    pathname === "/settings" ||
    pathname.startsWith("/explore/")
  )
    return null;

  return (
    <footer className="border-t bg-gray-50">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        <div className="flex flex-col sm:flex-row justify-between items-center gap-4">
          <div className="flex items-center gap-2 text-gray-600">
            <Bike className="h-5 w-5" />
            <span className="font-semibold">CycleRoute</span>
          </div>
          <p className="text-sm text-gray-500">
            Plan, save, and share your cycling routes. Built for cyclists, by
            cyclists.
          </p>
        </div>
      </div>
    </footer>
  );
}
