import React from 'react';
import { Leaf, ArrowRight, ShieldCheck, Zap, Compass, HeartHandshake } from 'lucide-react';

export default function Landing({ setPage }) {
  const benefits = [
    {
      icon: Zap,
      title: 'Reduce Energy Bills',
      description: 'Simple energy conservation changes like upgrading to LED lighting or shutting off standby power save both CO2 and money.',
      color: 'bg-amber-500/10 text-amber-500 dark:bg-amber-500/20'
    },
    {
      icon: ShieldCheck,
      title: 'Improve Public Health',
      description: 'Reducing greenhouse gases leads to cleaner air and water, reducing chronic illnesses and creating healthier communities.',
      color: 'bg-sky-500/10 text-sky-500 dark:bg-sky-500/20'
    },
    {
      icon: Compass,
      title: 'Drive Green Economy',
      description: 'Individual demand drives growth in solar energy, electric vehicles, and local organic farms, shaping sustainable job markets.',
      color: 'bg-emerald-500/10 text-emerald-500 dark:bg-emerald-500/20'
    },
    {
      icon: HeartHandshake,
      title: 'Preserve Biodiversity',
      description: 'Slowing temperature rises protects coral reefs, forests, and endangered wildlife from catastrophic climate changes.',
      color: 'bg-rose-500/10 text-rose-500 dark:bg-rose-500/20'
    }
  ];

  return (
    <div className="relative min-h-[calc(100vh-4rem)] bg-grid flex flex-col justify-between overflow-hidden">
      {/* Background blobs */}
      <div className="absolute top-1/4 left-1/4 -translate-x-1/2 -translate-y-1/2 w-72 h-72 bg-emerald-300/20 dark:bg-emerald-500/5 rounded-full blur-3xl" />
      <div className="absolute bottom-1/4 right-1/4 translate-x-1/2 translate-y-1/2 w-80 h-80 bg-teal-300/20 dark:bg-teal-500/5 rounded-full blur-3xl" />

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pt-10 pb-16 relative z-10 flex-grow flex flex-col justify-center">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-12 items-center">
          
          {/* Hero text */}
          <div className="lg:col-span-7 space-y-6 text-center lg:text-left">
            <div className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full bg-brand-50 dark:bg-brand-950/30 border border-brand-100 dark:border-brand-900/30 text-brand-700 dark:text-brand-400 text-xs font-semibold uppercase tracking-wider">
              <Leaf size={12} className="animate-spin-slow" />
              Empowering Climate Action
            </div>
            
            <h1 className="text-4xl sm:text-5xl lg:text-6xl font-black tracking-tight leading-[1.1] text-slate-900 dark:text-white">
              Track, Understand, and{' '}
              <span className="bg-gradient-to-r from-brand-600 to-emerald-500 bg-clip-text text-transparent dark:from-brand-400 dark:to-emerald-400">
                Reduce
              </span>{' '}
              Your Footprint.
            </h1>
            
            <p className="text-base sm:text-lg text-slate-600 dark:text-slate-350 max-w-xl mx-auto lg:mx-0">
              EcoTrace helps you measure daily carbon emissions across transportation, home utilities, food, and waste. Log your activities, see trends, unlock green achievements, and receive tailored advice.
            </p>
            
            <div className="flex flex-col sm:flex-row items-center justify-center lg:justify-start gap-4">
              <button
                id="hero-cta-btn"
                onClick={() => setPage('form')}
                className="w-full sm:w-auto px-8 py-4 rounded-2xl bg-brand-600 text-white font-bold hover:bg-brand-700 active:scale-95 transition-all shadow-lg shadow-brand-600/30 flex items-center justify-center gap-2 group"
              >
                Start Tracking Free
                <ArrowRight size={18} className="group-hover:translate-x-1 transition-transform" />
              </button>
              <button
                onClick={() => setPage('dashboard')}
                className="w-full sm:w-auto px-8 py-4 rounded-2xl bg-white dark:bg-slate-900 text-slate-700 dark:text-slate-200 font-bold border border-slate-200 dark:border-slate-800 hover:bg-slate-50 dark:hover:bg-slate-800 transition-all flex items-center justify-center gap-2"
              >
                Go to Dashboard
              </button>
            </div>
          </div>

          {/* Graphical element */}
          <div className="lg:col-span-5 flex justify-center items-center">
            <div className="relative w-72 h-72 sm:w-80 sm:h-80 lg:w-96 lg:h-96 rounded-full bg-gradient-to-tr from-brand-500 to-emerald-400 p-[3px] shadow-2xl shadow-brand-500/20">
              <div className="w-full h-full rounded-full bg-slate-900 flex flex-col items-center justify-center p-6 text-center text-white relative overflow-hidden">
                {/* Overlay design */}
                <div className="absolute inset-0 bg-[radial-gradient(ellipse_at_top,_var(--tw-gradient-stops))] from-emerald-500/20 via-transparent to-transparent" />
                
                <Leaf size={48} className="text-brand-400 mb-4 animate-bounce" />
                <h3 className="text-2xl font-black mb-2 tracking-tight">Small Changes, Big Impact</h3>
                <p className="text-sm text-slate-400 max-w-[200px]">
                  If everyone reduced their carbon footprint by just 10%, we could meet global climate goals.
                </p>
                
                {/* Small indicator */}
                <div className="mt-6 px-3 py-1 bg-slate-800 rounded-full border border-slate-700/50 text-xs font-mono text-emerald-400">
                  Target: 10 kg CO2 / day
                </div>
              </div>
            </div>
          </div>

        </div>

        {/* Benefits Section */}
        <div className="mt-20">
          <div className="text-center max-w-3xl mx-auto mb-10">
            <h2 className="text-2xl sm:text-3xl font-extrabold text-slate-900 dark:text-white">
              Why Reduce Your Carbon Footprint?
            </h2>
            <p className="text-sm sm:text-base text-slate-500 dark:text-slate-400 mt-2">
              Lowering emissions does not just help the planet—it enhances your lifestyle, finances, and community health.
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
            {benefits.map((b, idx) => {
              const Icon = b.icon;
              return (
                <div 
                  key={idx}
                  className="glass-panel p-6 border-slate-200/50 dark:border-slate-800/50 glass-panel-hover flex flex-col justify-between"
                >
                  <div>
                    <div className={`p-3 rounded-xl w-12 h-12 flex items-center justify-center mb-4 ${b.color}`}>
                      <Icon size={20} />
                    </div>
                    <h3 className="text-base font-bold text-slate-900 dark:text-white mb-2">{b.title}</h3>
                    <p className="text-xs sm:text-sm text-slate-500 dark:text-slate-400 leading-relaxed">{b.description}</p>
                  </div>
                </div>
              );
            })}
          </div>
        </div>

      </div>
    </div>
  );
}
