'use client';

import React, { useState } from 'react';
import Link from 'next/link';
import { Star, ArrowRight, BarChart3, CheckCircle2, Sparkles, Bell, User } from 'lucide-react';

export default function PostEventRating() {
  const [rating, setRating] = useState(4);
  const [hoveredStar, setHoveredStar] = useState(0);
  const [feedback, setFeedback] = useState('');
  const [submitted, setSubmitted] = useState(false);

  const handleSubmit = () => {
    if (rating > 0) {
      setSubmitted(true);
    }
  };

  if (submitted) {
    return (
      <div className="min-h-screen bg-[#F8FAFC] flex items-center justify-center">
        <div className="text-center space-y-6 animate-in zoom-in-95 fade-in duration-500">
          <div className="mx-auto w-20 h-20 bg-green-100 rounded-full flex items-center justify-center">
            <CheckCircle2 className="w-10 h-10 text-green-600" />
          </div>
          <h2 className="text-3xl font-bold text-slate-900">Merci pour votre retour !</h2>
          <p className="text-slate-500 text-lg">Votre avis nous aide à améliorer vos futures expériences.</p>
          <Link href="/home" className="inline-flex items-center gap-2 px-8 py-3 bg-blue-600 text-white rounded-full font-semibold hover:bg-blue-700 transition-all">
            Retour à l&apos;accueil
          </Link>
        </div>
      </div>
    );
  }

  return (
    <div 
      className="min-h-screen flex flex-col"
      style={{
        background: 'linear-gradient(180deg, #F0F4FF 0%, #F8FAFC 50%, #F8FAFC 100%)'
      }}
    >
      {/* Header */}
      <header className="w-full bg-white/80 backdrop-blur-sm border-b border-slate-200/50 h-16 px-8 flex justify-between items-center sticky top-0 z-50">
        <Link href="/home" className="text-xl font-extrabold tracking-tighter text-slate-900">
          EventFlow
        </Link>
        <nav className="hidden md:flex items-center gap-8">
          <Link href="#" className="text-sm font-medium text-slate-500 hover:text-slate-900 transition-colors">
            Dashboard
          </Link>
          <Link href="#" className="text-sm font-semibold text-blue-600">
            Events
          </Link>
          <Link href="#" className="text-sm font-medium text-slate-500 hover:text-slate-900 transition-colors">
            Schedule
          </Link>
        </nav>
        <div className="flex items-center gap-4">
          <button className="relative text-slate-500 hover:text-slate-900 transition-colors">
            <Bell className="w-5 h-5" />
          </button>
          <div className="w-8 h-8 rounded-full bg-blue-600 flex items-center justify-center">
            <User className="w-4 h-4 text-white" />
          </div>
        </div>
      </header>

      {/* Main Content */}
      <main className="flex-grow flex flex-col items-center px-6 pt-16 pb-24">
        <div className="max-w-2xl w-full flex flex-col items-center">
          {/* Title Section */}
          <div className="text-center mb-12">
            <p className="text-xs font-bold uppercase tracking-[0.25em] text-blue-600 mb-4">
              POST-EVENT SURVEY
            </p>
            <h1 className="text-4xl md:text-5xl font-extrabold text-slate-900 tracking-tight leading-tight">
              Rate the event<br />
              <span className="text-blue-600">you attended</span>
            </h1>
          </div>

          {/* Feedback Card */}
          <div 
            className="w-full max-w-lg rounded-[2rem] p-8 md:p-10 flex flex-col items-center space-y-8"
            style={{
              background: 'rgba(255, 255, 255, 0.85)',
              backdropFilter: 'blur(20px)',
              border: '1px solid rgba(255, 255, 255, 0.6)',
              boxShadow: '0 8px 32px rgba(0, 0, 0, 0.04), 0 2px 8px rgba(0, 0, 0, 0.02)'
            }}
          >
            {/* Star Rating */}
            <div className="flex items-center gap-3">
              {[1, 2, 3, 4, 5].map((star) => (
                <button
                  key={star}
                  onMouseEnter={() => setHoveredStar(star)}
                  onMouseLeave={() => setHoveredStar(0)}
                  onClick={() => setRating(star)}
                  className="transition-all duration-200 hover:scale-125 active:scale-95"
                >
                  <Star
                    className={`w-10 h-10 md:w-12 md:h-12 transition-colors duration-200 ${
                      star <= (hoveredStar || rating)
                        ? 'fill-blue-500 text-blue-500'
                        : 'fill-slate-200 text-slate-200'
                    }`}
                  />
                </button>
              ))}
            </div>

            {/* Event Info */}
            <div className="text-center space-y-1">
              <p className="font-semibold text-slate-800 text-lg">
                &quot;The Future of Digital Concierge&quot; Workshop
              </p>
              <p className="text-xs font-bold uppercase tracking-[0.15em] text-slate-400">
                OCTOBER 24, 2023 • GRAND HALL A
              </p>
            </div>

            {/* Additional Thoughts */}
            <div className="w-full space-y-2">
              <label className="text-xs font-bold uppercase tracking-[0.15em] text-slate-700">
                ADDITIONAL THOUGHTS (OPTIONAL)
              </label>
              <textarea
                value={feedback}
                onChange={(e) => setFeedback(e.target.value)}
                placeholder="What stood out to you during this session?"
                rows={4}
                className="w-full px-4 py-3 bg-slate-100/80 border border-slate-200/60 rounded-xl text-sm text-slate-800 placeholder:text-slate-400 resize-none focus:outline-none focus:ring-2 focus:ring-blue-500/20 focus:border-blue-500/30 transition-all"
              />
            </div>

            {/* Submit Button */}
            <button
              onClick={handleSubmit}
              disabled={rating === 0}
              className="group px-10 py-3.5 bg-blue-600 text-white font-semibold rounded-full flex items-center gap-3 hover:bg-blue-700 hover:shadow-xl hover:shadow-blue-600/20 transition-all duration-300 hover:scale-[1.03] active:scale-[0.98] disabled:opacity-50 disabled:pointer-events-none"
            >
              Submit Feedback
              <ArrowRight className="w-5 h-5 group-hover:translate-x-1 transition-transform" />
            </button>
          </div>

          {/* Footer Features */}
          <div className="grid grid-cols-1 md:grid-cols-3 gap-8 mt-16 w-full max-w-2xl">
            <div className="flex flex-col items-start gap-3">
              <div className="w-10 h-10 rounded-xl bg-blue-600/10 flex items-center justify-center">
                <BarChart3 className="w-5 h-5 text-blue-600" />
              </div>
              <h3 className="font-bold text-slate-900 text-sm">Speaker Impact</h3>
              <p className="text-xs text-slate-500 leading-relaxed">
                Your feedback helps our keynote speakers refine their delivery.
              </p>
            </div>
            <div className="flex flex-col items-start gap-3">
              <div className="w-10 h-10 rounded-xl bg-blue-600/10 flex items-center justify-center">
                <CheckCircle2 className="w-5 h-5 text-blue-600" />
              </div>
              <h3 className="font-bold text-slate-900 text-sm">Event Credits</h3>
              <p className="text-xs text-slate-500 leading-relaxed">
                Completion of this survey awards 50 points to your profile.
              </p>
            </div>
            <div className="flex flex-col items-start gap-3">
              <div className="w-10 h-10 rounded-xl bg-blue-600/10 flex items-center justify-center">
                <Sparkles className="w-5 h-5 text-blue-600" />
              </div>
              <h3 className="font-bold text-slate-900 text-sm">Personalized Recs</h3>
              <p className="text-xs text-slate-500 leading-relaxed">
                Ratings improve your future event recommendations.
              </p>
            </div>
          </div>
        </div>
      </main>
    </div>
  );
}
