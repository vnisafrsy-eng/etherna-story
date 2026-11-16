import React from 'react';
import Navbar from './components/Navbar';
import Home from './pages/Home';

export default function App() {
  return (
    <div className="min-h-screen bg-slate-50 text-slate-800 flex flex-col font-sans">
      <Navbar />
      <div className="flex-1">
        <Home />
      </div>
      <footer className="py-6 border-t border-slate-200 text-center text-xs text-slate-500">
        &copy; {new Date().getFullYear()} Etherna Story. Fullstack React + Vite + Tailwind + MySQL.
      </footer>
    </div>
  );
}
