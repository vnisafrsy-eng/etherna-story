import React from 'react';

export default function Navbar() {
  return (
    <header className="bg-slate-900 border-b border-slate-800 text-white shadow-sm sticky top-0 z-50">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-16 flex items-center justify-between">
        <div className="flex items-center space-x-3">
          <div className="w-9 h-9 rounded-lg bg-indigo-600 flex items-center justify-center font-bold text-lg shadow-md shadow-indigo-500/20">
            ES
          </div>
          <div>
            <span className="text-xl font-bold tracking-tight bg-gradient-to-r from-indigo-400 to-purple-400 bg-clip-text text-transparent">
              Etherna Story
            </span>
            <span className="hidden sm:inline-block ml-2 text-xs px-2 py-0.5 rounded-full bg-indigo-950 text-indigo-300 border border-indigo-800/50">
              Fullstack
            </span>
          </div>
        </div>

        <nav className="flex items-center space-x-4 text-sm font-medium">
          <a
            href="#features"
            className="text-slate-300 hover:text-white transition-colors"
          >
            Fitur
          </a>
          <a
            href="#backend-status"
            className="text-slate-300 hover:text-white transition-colors"
          >
            API Status
          </a>
          <a
            href="https://github.com"
            target="_blank"
            rel="noreferrer"
            className="px-3 py-1.5 rounded-md bg-slate-800 text-slate-200 hover:bg-slate-700 transition"
          >
            Docs
          </a>
        </nav>
      </div>
    </header>
  );
}
