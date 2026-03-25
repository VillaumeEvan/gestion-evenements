'use client';

import { Bell, Calendar } from 'lucide-react';

export default function Header() {
  return (
    <header className="bg-white border-b border-gray-100 sticky top-0 z-30 shadow-sm">
      <div className="max-w-7xl mx-auto px-6 h-16 flex items-center justify-between">
        <div className="flex items-center gap-3">
          <div
            className="w-8 h-8 rounded-lg flex items-center justify-center"
            style={{ background: 'linear-gradient(to bottom right, #00B8DB, #2B7FFF)' }}
          >
            <Calendar className="w-4 h-4 text-white" />
          </div>
          <div>
            <span className="font-bold text-gray-900 text-lg">EventFlow</span>
            <p className="text-xs text-gray-400 leading-none">Organisez votre Événement</p>
          </div>
        </div>
      </div>
    </header>
  );
}