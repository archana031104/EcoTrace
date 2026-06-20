import React, { useEffect, useState } from 'react';
import { Line, Pie } from 'react-chartjs-2';
import {
  Chart as ChartJS,
  CategoryScale,
  LinearScale,
  PointElement,
  LineElement,
  Title,
  Tooltip,
  Legend,
  ArcElement,
  Filler
} from 'chart.js';
import { 
  TrendingDown, 
  Award, 
  Calendar, 
  ChevronRight, 
  AlertCircle, 
  RefreshCw, 
  Download, 
  Flame, 
  Droplet, 
  Trash2, 
  Activity, 
  Car, 
  Sparkles 
} from 'lucide-react';

ChartJS.register(
  CategoryScale,
  LinearScale,
  PointElement,
  LineElement,
  Title,
  Tooltip,
  Legend,
  ArcElement,
  Filler
);

export default function Dashboard({ API_BASE, setPage }) {
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [data, setData] = useState(null);
  const [trendRange, setTrendRange] = useState('weekly'); // 'weekly' or 'monthly'

  const fetchDashboardData = async () => {
    setLoading(true);
    setError(null);
    try {
      const res = await fetch(`${API_BASE}/dashboard`);
      if (!res.ok) throw new Error('Failed to load dashboard metrics');
      const json = await res.json();
      setData(json);
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchDashboardData();
  }, [API_BASE]);

  // Export dashboard to PDF using html2pdf.js
  const handleExportPDF = () => {
    const element = document.getElementById('dashboard-report-content');
    if (!element) return;
    
    // Dynamically load html2pdf from window if it's installed (it is installed via npm and bundled)
    // To ensure compatibility, we've installed html2pdf.js, but since it's a browser package,
    // we can import it or use a script version.
    // Let's import html2pdf dynamically
    import('html2pdf.js').then((html2pdfModule) => {
      const html2pdf = html2pdfModule.default;
      const opt = {
        margin:       0.5,
        filename:     `EcoTrace_Environmental_Report_${new Date().toISOString().split('T')[0]}.pdf`,
        image:        { type: 'jpeg', quality: 0.98 },
        html2canvas:  { scale: 2, useCORS: true },
        jsPDF:        { unit: 'in', format: 'letter', orientation: 'portrait' }
      };
      
      // Temporary add light-theme classes so the PDF prints nicely
      element.classList.add('pdf-export-mode');
      
      html2pdf().from(element).set(opt).save().then(() => {
        element.classList.remove('pdf-export-mode');
      });
    }).catch(err => {
      alert('Error exporting PDF: ' + err.message);
    });
  };

  if (loading) {
    return (
      <div className="max-w-7xl mx-auto px-4 py-16 flex flex-col items-center justify-center min-h-[50vh]">
        <RefreshCw className="animate-spin text-brand-600 mb-4" size={40} />
        <p className="text-slate-500 dark:text-slate-400 font-medium">Analyzing environmental analytics...</p>
      </div>
    );
  }

  if (error) {
    return (
      <div className="max-w-7xl mx-auto px-4 py-16 flex flex-col items-center justify-center min-h-[50vh]">
        <AlertCircle className="text-red-500 mb-4" size={40} />
        <p className="text-red-600 dark:text-red-400 font-semibold mb-2">Error: {error}</p>
        <button
          onClick={fetchDashboardData}
          className="px-4 py-2 bg-brand-600 hover:bg-brand-700 text-white rounded-xl font-bold transition-all"
        >
          Try Again
        </button>
      </div>
    );
  }

  if (!data) return null;

  // Chart 1: Line Chart for Weekly/Monthly Trend
  const trendDataList = trendRange === 'weekly' ? data.weekly_trend : data.monthly_trend;
  const lineChartData = {
    labels: trendDataList.map(item => item.label),
    datasets: [
      {
        label: 'Emissions (kg CO2)',
        data: trendDataList.map(item => item.emission),
        borderColor: '#22c55e',
        backgroundColor: 'rgba(34, 197, 94, 0.15)',
        borderWidth: 3,
        tension: 0.35,
        fill: true,
        pointBackgroundColor: '#22c55e',
        pointRadius: trendRange === 'weekly' ? 5 : 2,
        pointHoverRadius: 7,
      }
    ]
  };

  const lineChartOptions = {
    responsive: true,
    maintainAspectRatio: false,
    plugins: {
      legend: { display: false },
      tooltip: {
        callbacks: {
          label: (context) => ` ${context.parsed.y} kg CO2`
        }
      }
    },
    scales: {
      x: {
        grid: { display: false },
        ticks: { color: 'rgba(156, 163, 175, 0.8)', font: { size: 11 } }
      },
      y: {
        grid: { color: 'rgba(156, 163, 175, 0.1)' },
        ticks: { color: 'rgba(156, 163, 175, 0.8)', font: { size: 11 } }
      }
    }
  };

  // Chart 2: Pie Chart for Category Distribution
  const dist = data.category_distribution;
  const pieChartData = {
    labels: ['Transportation', 'Electricity', 'Water', 'Food', 'Waste'],
    datasets: [
      {
        data: [
          dist.transportation || 0,
          dist.electricity || 0,
          dist.water || 0,
          dist.food || 0,
          dist.waste || 0
        ],
        backgroundColor: [
          '#3b82f6', // blue (transport)
          '#eab308', // yellow (electricity)
          '#06b6d4', // cyan (water)
          '#10b981', // emerald (food)
          '#ec4899'  // pink (waste)
        ],
        borderWidth: 1,
        borderColor: 'transparent',
      }
    ]
  };

  const pieChartOptions = {
    responsive: true,
    maintainAspectRatio: false,
    plugins: {
      legend: {
        position: 'right',
        labels: {
          boxWidth: 12,
          padding: 15,
          font: { size: 12 },
          color: 'rgba(156, 163, 175, 0.9)'
        }
      },
      tooltip: {
        callbacks: {
          label: (context) => ` ${context.label}: ${context.parsed} kg CO2`
        }
      }
    }
  };

  // Score display metrics
  const score = data.carbon_score;
  let scoreColor = 'text-red-500';
  let scoreBg = 'border-red-500';
  let scoreLabel = 'High Footprint';
  if (score >= 80) {
    scoreColor = 'text-emerald-500';
    scoreBg = 'border-emerald-500';
    scoreLabel = 'Excellent (Eco Guardian)';
  } else if (score >= 50) {
    scoreColor = 'text-amber-500';
    scoreBg = 'border-amber-500';
    scoreLabel = 'Moderate Impact';
  }

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 space-y-8" id="dashboard-report-content">
      {/* Top Header */}
      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
        <div>
          <h1 className="text-3xl font-extrabold tracking-tight text-slate-900 dark:text-white">
            Environmental Dashboard
          </h1>
          <p className="text-sm text-slate-500 dark:text-slate-400">
            Real-time analytics of your carbon footprint and accomplishments
          </p>
        </div>
        <div className="flex gap-2">
          <button
            onClick={fetchDashboardData}
            className="p-2.5 rounded-xl border border-slate-200 dark:border-slate-800 hover:bg-slate-50 dark:hover:bg-slate-800 text-slate-600 dark:text-slate-350 transition-all"
            title="Refresh statistics"
          >
            <RefreshCw size={18} />
          </button>
          <button
            onClick={handleExportPDF}
            className="flex items-center gap-1.5 px-4 py-2.5 rounded-xl bg-brand-600 hover:bg-brand-700 text-white font-bold text-sm shadow-md shadow-brand-600/10 active:scale-95 transition-all"
          >
            <Download size={16} />
            Export PDF Report
          </button>
        </div>
      </div>

      {/* Grid of Key Totals and Score */}
      <div className="grid grid-cols-1 md:grid-cols-4 gap-6">
        
        {/* Total Today */}
        <div className="glass-panel p-6 border-slate-200/50 dark:border-slate-800/50 flex flex-col justify-between">
          <div>
            <span className="text-xs font-bold text-slate-400 uppercase tracking-wide">Total CO2 Today</span>
            <h2 className="text-3xl font-black text-slate-800 dark:text-white mt-2">
              {data.today_total} <span className="text-sm font-normal text-slate-400">kg</span>
            </h2>
          </div>
          <div className="flex items-center gap-1 mt-4 text-xs font-semibold text-slate-500 dark:text-slate-400">
            <Flame size={14} className="text-amber-500" />
            <span>Target: &lt; 10 kg CO2</span>
          </div>
        </div>

        {/* Weekly Footprint */}
        <div className="glass-panel p-6 border-slate-200/50 dark:border-slate-800/50 flex flex-col justify-between">
          <div>
            <span className="text-xs font-bold text-slate-400 uppercase tracking-wide">Weekly CO2 (7d)</span>
            <h2 className="text-3xl font-black text-slate-800 dark:text-white mt-2">
              {data.weekly_total} <span className="text-sm font-normal text-slate-400">kg</span>
            </h2>
          </div>
          <div className="flex items-center gap-1 mt-4 text-xs font-semibold text-slate-500 dark:text-slate-400">
            <Calendar size={14} className="text-sky-500" />
            <span>Avg: {round(data.weekly_total / 7, 2)} kg/day</span>
          </div>
        </div>

        {/* Monthly Footprint */}
        <div className="glass-panel p-6 border-slate-200/50 dark:border-slate-800/50 flex flex-col justify-between">
          <div>
            <span className="text-xs font-bold text-slate-400 uppercase tracking-wide">Monthly CO2 (30d)</span>
            <h2 className="text-3xl font-black text-slate-800 dark:text-white mt-2">
              {data.monthly_total} <span className="text-sm font-normal text-slate-400">kg</span>
            </h2>
          </div>
          <div className="flex items-center gap-1 mt-4 text-xs font-semibold text-slate-500 dark:text-slate-400">
            <TrendingDown size={14} className="text-emerald-500" />
            <span>Avg: {round(data.monthly_total / 30, 2)} kg/day</span>
          </div>
        </div>

        {/* Carbon score */}
        <div className="glass-panel p-6 border-slate-200/50 dark:border-slate-800/50 flex items-center justify-between">
          <div className="space-y-1">
            <span className="text-xs font-bold text-slate-400 uppercase tracking-wide">Daily Eco Score</span>
            <div className={`text-2xl font-black ${scoreColor}`}>
              {score}/100
            </div>
            <p className="text-[11px] text-slate-500 dark:text-slate-400 font-medium leading-tight">{scoreLabel}</p>
          </div>
          
          {/* Visual ring */}
          <div className="relative w-16 h-16 flex items-center justify-center shrink-0">
            <svg className="w-full h-full transform -rotate-90">
              <circle
                cx="32"
                cy="32"
                r="28"
                className="stroke-slate-100 dark:stroke-slate-800 fill-transparent"
                strokeWidth="5"
              />
              <circle
                cx="32"
                cy="32"
                r="28"
                className="stroke-brand-500 fill-transparent transition-all duration-1000"
                strokeWidth="5"
                strokeDasharray={`${2 * Math.PI * 28}`}
                strokeDashoffset={`${2 * Math.PI * 28 * (1 - score / 100)}`}
              />
            </svg>
            <span className="absolute text-xs font-black text-slate-700 dark:text-slate-350">{score}%</span>
          </div>
        </div>

      </div>

      {/* Charts Grid */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        
        {/* Line Chart */}
        <div className="glass-panel p-6 border-slate-200/50 dark:border-slate-800/50 lg:col-span-8 flex flex-col justify-between">
          <div className="flex items-center justify-between mb-4">
            <div>
              <h3 className="text-base font-bold text-slate-900 dark:text-white">Emission Trend</h3>
              <p className="text-xs text-slate-400">Total emissions tracked over time</p>
            </div>
            <div className="flex bg-slate-100 dark:bg-slate-800 p-0.5 rounded-xl border border-slate-200/20">
              <button
                onClick={() => setTrendRange('weekly')}
                className={`px-3 py-1 text-xs font-bold rounded-lg transition-all ${
                  trendRange === 'weekly'
                    ? 'bg-white dark:bg-slate-700 text-slate-800 dark:text-white shadow-sm'
                    : 'text-slate-500 hover:text-slate-700 dark:hover:text-slate-300'
                }`}
              >
                Weekly
              </button>
              <button
                onClick={() => setTrendRange('monthly')}
                className={`px-3 py-1 text-xs font-bold rounded-lg transition-all ${
                  trendRange === 'monthly'
                    ? 'bg-white dark:bg-slate-700 text-slate-800 dark:text-white shadow-sm'
                    : 'text-slate-500 hover:text-slate-700 dark:hover:text-slate-300'
                }`}
              >
                Monthly
              </button>
            </div>
          </div>

          <div className="h-64 relative">
            <Line data={lineChartData} options={lineChartOptions} />
          </div>
        </div>

        {/* Pie Chart */}
        <div className="glass-panel p-6 border-slate-200/50 dark:border-slate-800/50 lg:col-span-4 flex flex-col justify-between">
          <div>
            <h3 className="text-base font-bold text-slate-900 dark:text-white">Category Distribution</h3>
            <p className="text-xs text-slate-400">Emissions breakdown for last 30 days</p>
          </div>

          <div className="h-56 relative my-4 flex items-center justify-center">
            {Object.values(dist).every(v => v === 0) ? (
              <div className="text-center text-xs text-slate-400 flex flex-col items-center">
                <Activity size={24} className="mb-2 text-slate-300" />
                No emissions recorded in the last 30 days
              </div>
            ) : (
              <Pie data={pieChartData} options={pieChartOptions} />
            )}
          </div>

          <div className="text-[10px] text-slate-400 font-medium text-center italic">
            Values are measured in total kilograms of CO2 equivalent
          </div>
        </div>

      </div>

      {/* Badges Section */}
      <div className="glass-panel p-6 border-slate-200/50 dark:border-slate-800/50">
        <div className="flex justify-between items-center mb-6">
          <div>
            <h3 className="text-base font-bold text-slate-900 dark:text-white flex items-center gap-1.5">
              <Award className="text-amber-500" size={18} />
              Sustainability Badges
            </h3>
            <p className="text-xs text-slate-400">Unlock credentials by engaging in eco-friendly actions</p>
          </div>
          <span className="text-xs font-bold text-brand-600 dark:text-brand-400 bg-brand-50 dark:bg-brand-950/30 px-2.5 py-1 rounded-full">
            {data.badges.filter(b => b.unlocked).length} / {data.badges.length} Unlocked
          </span>
        </div>

        <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-6 gap-4">
          {data.badges.map((badge) => (
            <div
              key={badge.id}
              className={`flex flex-col items-center text-center p-4 rounded-2xl border transition-all ${
                badge.unlocked
                  ? 'bg-gradient-to-b from-brand-50/20 to-emerald-50/10 dark:from-brand-950/10 dark:to-emerald-950/5 border-brand-100 dark:border-brand-900/40 text-slate-800 dark:text-slate-200'
                  : 'bg-slate-50/30 dark:bg-slate-900/10 border-slate-100 dark:border-slate-900/30 text-slate-400 opacity-60'
              }`}
            >
              <div
                className={`p-3 rounded-full mb-3 flex items-center justify-center transition-all ${
                  badge.unlocked
                    ? 'bg-brand-500 text-white shadow-md shadow-brand-500/20'
                    : 'bg-slate-200 dark:bg-slate-800 text-slate-400'
                }`}
              >
                {getBadgeIcon(badge.id, badge.unlocked)}
              </div>
              <h4 className="text-xs font-bold tracking-tight">{badge.title}</h4>
              <p className="text-[10px] text-slate-400 mt-1 leading-tight">{badge.description}</p>
            </div>
          ))}
        </div>
      </div>

      {/* CTA Box */}
      <div className="glass-panel p-6 border-slate-200/50 dark:border-slate-800/50 bg-gradient-to-r from-brand-600 to-emerald-600 text-white flex flex-col md:flex-row justify-between items-center gap-4">
        <div>
          <h3 className="text-lg font-bold flex items-center gap-1.5">
            <Sparkles size={20} className="animate-pulse" />
            Have a new activity to log?
          </h3>
          <p className="text-xs text-white/80 mt-1 max-w-lg">
            Keep your footprint up to date! Log commutes, meal selections, household energy, and water values to keep your environmental analytics precise.
          </p>
        </div>
        <button
          onClick={() => setPage('form')}
          className="px-6 py-3 rounded-xl bg-white text-brand-700 hover:bg-slate-50 font-bold text-sm shadow-md active:scale-95 transition-all flex items-center gap-1 shrink-0"
        >
          Add Record
          <ChevronRight size={16} />
        </button>
      </div>

    </div>
  );
}

// Helpers
function round(value, decimals) {
  return Number(Math.round(value + 'e' + decimals) + 'e-' + decimals);
}

function getBadgeIcon(id, unlocked) {
  // Return different icons based on badge type
  const colorClass = unlocked ? 'text-white' : 'text-slate-400';
  switch (id) {
    case 'eco_novice':
      return <Award size={18} className={colorClass} />;
    case 'green_transit':
      return <Car size={18} className={colorClass} />;
    case 'plant_based':
      return <Flame size={18} className={colorClass} />;
    case 'water_saver':
      return <Droplet size={18} className={colorClass} />;
    case 'carbon_minimizer':
      return <TrendingDown size={18} className={colorClass} />;
    case 'eco_warrior':
      return <Sparkles size={18} className={colorClass} />;
    default:
      return <Award size={18} className={colorClass} />;
  }
}
