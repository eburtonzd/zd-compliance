"use client";

import { useSession, signOut } from "next-auth/react";
import { useState } from "react";
import Link from "next/link";
import NotificationBell from "./NotificationBell";
import ThemeToggle from "./ThemeToggle";

export default function Header({ onMenuClick }: { onMenuClick: () => void }) {
  const { data: session } = useSession();
  const [dropdownOpen, setDropdownOpen] = useState(false);
  const userRole = (session?.user as { role?: string })?.role;

  return (
    <header className="h-16 bg-white dark:bg-[#1a1a2e] border-b border-gray-200 dark:border-white/5 flex items-center justify-between px-4 lg:px-6 transition-colors">
      <button
        onClick={onMenuClick}
        className="lg:hidden text-gray-500 dark:text-gray-400 hover:text-gray-700 dark:hover:text-white"
      >
        <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 6h16M4 12h16M4 18h16" />
        </svg>
      </button>

      <div className="hidden lg:flex items-center gap-2">
        <img src="/images/logo-icon.png" alt="ZD" className="h-7 w-7" />
        <h2 className="text-lg font-semibold text-gray-800 dark:text-gray-100">
          Plataforma de Compliance
        </h2>
      </div>

      <div className="flex items-center gap-2">
        {userRole === "super_admin" && (
          <Link href="/admin" className="bg-gold-500/10 text-gold-600 dark:text-gold-400 px-3 py-1.5 rounded-lg text-sm font-medium hover:bg-gold-500/20 transition">
            Panel Admin
          </Link>
        )}
        <ThemeToggle />
        <NotificationBell />
        <div className="relative">
          <button
            onClick={() => setDropdownOpen(!dropdownOpen)}
            className="flex items-center gap-3 hover:bg-gray-50 dark:hover:bg-white/5 rounded-lg px-3 py-2 transition"
          >
            <div className="text-right hidden sm:block">
              <p className="text-sm font-medium text-gray-700 dark:text-gray-200">
                {session?.user?.name || "Usuario"}
              </p>
              <p className="text-xs text-gray-500 dark:text-gray-400">{session?.user?.email}</p>
            </div>
            <div className="w-9 h-9 bg-gold-500 rounded-full flex items-center justify-center">
              {session?.user?.image ? (
                <img src={session.user.image} alt={session.user.name || ""} className="w-9 h-9 rounded-full" />
              ) : (
                <span className="text-white font-semibold text-sm">
                  {session?.user?.name?.charAt(0)?.toUpperCase() || "U"}
                </span>
              )}
            </div>
          </button>

          {dropdownOpen && (
            <>
              <div className="fixed inset-0 z-10" onClick={() => setDropdownOpen(false)} />
              <div className="absolute right-0 mt-2 w-48 bg-white dark:bg-[#1a1a2e] rounded-lg shadow-lg border border-gray-200 dark:border-white/10 z-20">
                <div className="px-4 py-3 border-b border-gray-100 dark:border-white/5">
                  <p className="text-sm font-medium text-gray-900 dark:text-gray-100">{session?.user?.name}</p>
                  <p className="text-xs text-gray-500 dark:text-gray-400 truncate">{session?.user?.email}</p>
                </div>
                <Link
                  href="/dashboard/perfil"
                  onClick={() => setDropdownOpen(false)}
                  className="block px-4 py-2.5 text-sm text-gray-700 dark:text-gray-300 hover:bg-gold-50 dark:hover:bg-gold-500/10 hover:text-gold-600 dark:hover:text-gold-400 transition"
                >
                  Mi Perfil
                </Link>
                <button
                  onClick={() => signOut({ callbackUrl: "/login" })}
                  className="w-full text-left px-4 py-2.5 text-sm text-red-600 dark:text-red-400 hover:bg-red-50 dark:hover:bg-red-500/10 transition"
                >
                  Cerrar Sesión
                </button>
              </div>
            </>
          )}
        </div>
      </div>
    </header>
  );
}
