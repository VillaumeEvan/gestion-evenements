import React from 'react';
import Link from 'next/link';

interface NavbarProps {
  readonly showLoginButton?: boolean;
}

export default function Navbar({ showLoginButton = true }: NavbarProps) {
  return (
    <header className="fixed top-0 w-full z-50 bg-[#FCFCFD]/80 backdrop-saturate-180 backdrop-blur-[10px] border-b border-slate-200/30 h-16 px-8 flex justify-between items-center">
      <div className="text-xl font-extrabold tracking-tighter text-slate-900 font-sans">EventFlow</div>
      <div className="flex items-center gap-8">
        {showLoginButton && (
          <Link href="/auth" className="cursor-pointer px-5 py-2 text-sm font-semibold bg-slate-900 text-white rounded-full hover:bg-slate-800 transition-all shadow-sm">
            Connexion
          </Link>
        )}
      </div>
    </header>
  );
}
