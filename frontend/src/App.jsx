import React, { useState } from 'react';
import Navbar from './components/Navbar';
import Landing from './pages/Landing';
import Dashboard from './pages/Dashboard';
import ActivityForm from './pages/ActivityForm';
import History from './pages/History';
import Insights from './pages/Insights';

const API_BASE = import.meta.env.VITE_API_URL || 'http://localhost:5000/api';

export default function App() {
  const [page, setPage] = useState('landing');

  // Simple page router
  const renderPage = () => {
    switch (page) {
      case 'landing':
        return <Landing setPage={setPage} />;
      case 'dashboard':
        return <Dashboard API_BASE={API_BASE} setPage={setPage} />;
      case 'form':
        return <ActivityForm API_BASE={API_BASE} />;
      case 'history':
        return <History API_BASE={API_BASE} />;
      case 'insights':
        return <Insights API_BASE={API_BASE} />;
      default:
        return <Landing setPage={setPage} />;
    }
  };

  return (
    <div className="min-h-screen bg-slate-50 text-slate-800 dark:bg-slate-950 dark:text-slate-100 flex flex-col">
      <Navbar currentPage={page} setPage={setPage} />
      <main className="flex-grow">
        {renderPage()}
      </main>
      
      {/* Footer */}
      <footer className="border-t border-slate-200/50 dark:border-slate-800/50 py-6 text-center text-xs text-slate-400 dark:text-slate-500 bg-white dark:bg-slate-950 font-medium">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <p>© {new Date().getFullYear()} EcoTrace Carbon Platform. All rights reserved.</p>
          <p className="mt-1 text-[10px] opacity-75">Designed to foster sustainability and individual climate action.</p>
        </div>
      </footer>
    </div>
  );
}
