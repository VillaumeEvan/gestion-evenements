import React from 'react';
import { Layers, Ticket, ArrowUpRight } from 'lucide-react';
import Link from 'next/link';
import Navbar from './navbar';

export default function ChooseJourney() {
  return (
    <div 
      className="bg-slate-50 text-slate-900 font-sans min-h-screen flex flex-col selection:bg-blue-600/10 selection:text-blue-600"
      style={{
        background: 'radial-gradient(circle at top left, rgba(37, 99, 235, 0.05), transparent), radial-gradient(circle at bottom right, rgba(15, 23, 42, 0.03), transparent)'
      }}
    >
      <Navbar />
      <main className="grow flex items-center justify-center px-6 pt-32 pb-24">
        <div className="max-w-6xl w-full flex flex-col items-center">
          {/* Hero Section */}
          <div className="text-center mb-20 space-y-6">
            <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-blue-600/5 border border-blue-600/10 text-blue-600 text-[10px] font-bold uppercase tracking-[0.2em]">
              <span className="relative flex h-2 w-2">
                <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-blue-600 opacity-75"></span>
                <span className="relative inline-flex rounded-full h-2 w-2 bg-blue-600"></span>
              </span> LE CHOIX PREMIUM
            </div>
            <h1 className="text-5xl md:text-7xl font-extrabold text-slate-900 tracking-[-0.04em] leading-[1.1] max-w-4xl mx-auto font-sans">
              Élever le monde des <br className="hidden md:block"/><span className="text-blue-600 italic">expériences événementielles.</span>
            </h1>
            <p className="text-slate-500 text-lg md:text-xl max-w-2xl mx-auto font-light leading-relaxed">
              Un pont harmonieux entre vision et réalité. Choisissez votre perspective pour commencer l&apos;aventure.
            </p>
          </div>
          {/* Role Cards */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-8 w-full">
            {/* Organizer */}
            <div className="bg-white/70 backdrop-blur-[20px] border border-white/50 shadow-[0_4px_6px_-1px_rgba(0,0,0,0.02),0_2px_4px_-1px_rgba(0,0,0,0.01)] hover:border-blue-600/20 hover:shadow-[0_20px_25px_-5px_rgba(0,0,0,0.05),0_10px_10px_-5px_rgba(0,0,0,0.02)] rounded-[2rem] p-10 flex flex-col transition-all duration-700 hover:-translate-y-2">
              <div className="w-14 h-14 rounded-2xl bg-slate-900 text-white flex items-center justify-center mb-10 shadow-lg">
                <Layers className="w-6 h-6" />
              </div>
              <div className="grow">
                <h2 className="text-3xl font-bold text-slate-900 mb-4 tracking-tight font-sans">Architecte</h2>
                <p className="text-slate-500 leading-relaxed mb-10 font-light">
                  Concevez et supervisez des événements à enjeux élevés avec une précision clinique. Accédez à votre centre de commande principal.
                </p>
                <div className="space-y-4 mb-12">
                  <div className="flex items-center gap-4 group">
                    <div className="w-1.5 h-1.5 rounded-full bg-blue-600 group-hover:scale-150 transition-transform"></div>
                    <span className="text-sm text-slate-900/80 font-medium">Orchestration de bout en bout</span>
                  </div>
                  <div className="flex items-center gap-4 group">
                    <div className="w-1.5 h-1.5 rounded-full bg-blue-600 group-hover:scale-150 transition-transform"></div>
                    <span className="text-sm text-slate-900/80 font-medium">Analyses prédictives des invités</span>
                  </div>
                  <div className="flex items-center gap-4 group">
                    <div className="w-1.5 h-1.5 rounded-full bg-blue-600 group-hover:scale-150 transition-transform"></div>
                    <span className="text-sm text-slate-900/80 font-medium">Gestion des ressources en temps réel</span>
                  </div>
                </div>
              </div>
              <Link href="/auth" className="cursor-pointer group w-full py-5 rounded-3xl bg-slate-900 text-white font-bold text-sm tracking-widest uppercase transition-all hover:bg-slate-800 hover:shadow-xl active:scale-[0.98] flex items-center justify-center gap-3">
                ACCÉDER AU TABLEAU DE BORD <ArrowUpRight className="w-5 h-5 group-hover:translate-x-1 transition-transform" />
              </Link>
            </div>
            {/* Participant */}
            <div className="bg-white/70 backdrop-blur-[20px] border border-white/50 shadow-[0_4px_6px_-1px_rgba(0,0,0,0.02),0_2px_4px_-1px_rgba(0,0,0,0.01)] hover:border-blue-600/20 hover:shadow-[0_20px_25px_-5px_rgba(0,0,0,0.05),0_10px_10px_-5px_rgba(0,0,0,0.02)] rounded-[2rem] p-10 flex flex-col transition-all duration-700 hover:-translate-y-2">
              <div className="w-14 h-14 rounded-2xl bg-white text-slate-900 border border-slate-200/50 flex items-center justify-center mb-10 shadow-sm">
                <Ticket className="w-6 h-6" />
              </div>
              <div className="grow">
                <h2 className="text-3xl font-bold text-slate-900 mb-4 tracking-tight font-sans">Invité</h2>
                <p className="text-slate-500 leading-relaxed mb-10 font-light">
                  Immergez-vous dans des événements de classe mondiale. Accédez à des itinéraires exclusifs et des portails de réseautage personnalisés.
                </p>
                <div className="space-y-4 mb-12">
                  <div className="flex items-center gap-4 group">
                    <div className="w-1.5 h-1.5 rounded-full bg-slate-500 group-hover:bg-blue-600 group-hover:scale-150 transition-all"></div>
                    <span className="text-sm text-slate-900/80 font-medium">Accès concierge numérique</span>
                  </div>
                  <div className="flex items-center gap-4 group">
                    <div className="w-1.5 h-1.5 rounded-full bg-slate-500 group-hover:bg-blue-600 group-hover:scale-150 transition-all"></div>
                    <span className="text-sm text-slate-900/80 font-medium">Pass d&apos;entrée en un clic</span>
                  </div>
                  <div className="flex items-center gap-4 group">
                    <div className="w-1.5 h-1.5 rounded-full bg-slate-500 group-hover:bg-blue-600 group-hover:scale-150 transition-all"></div>
                    <span className="text-sm text-slate-900/80 font-medium">Cercles de réseautage sélectionnés</span>
                  </div>
                </div>
              </div>
              <Link href="/participant" className="cursor-pointer group w-full py-5 rounded-3xl border-2 border-slate-900/10 text-slate-900 font-bold text-sm tracking-widest uppercase transition-all hover:bg-slate-900/5 active:scale-[0.98] flex items-center justify-center gap-3">
                TROUVER UN ÉVÉNEMENT <ArrowUpRight className="w-5 h-5 group-hover:rotate-45 transition-transform" />
              </Link>
            </div>
          </div>
          {/* Footer */}
          <div className="mt-20 text-center">
            <p className="text-slate-500/70 text-sm font-medium">
              Déjà utilisateur ? <Link href="/auth" className="text-blue-600 hover:text-blue-600/80 underline decoration-blue-600/30 underline-offset-4">Connectez-vous à votre tableau de bord</Link>
            </p>
          </div>
        </div>
      </main>
      {/* Subtle Visual Depth */}
      <div className="fixed bottom-0 left-0 w-full h-px bg-linear-to-r from-transparent via-blue-600/20 to-transparent"></div>
    </div>
  );
}
