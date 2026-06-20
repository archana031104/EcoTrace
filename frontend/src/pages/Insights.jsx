import React, { useEffect, useState } from 'react';
import { 
  BarChart2, 
  Lightbulb, 
  ArrowUpRight, 
  ArrowDownRight, 
  Activity, 
  CheckCircle, 
  RefreshCw, 
  AlertCircle,
  HelpCircle,
  TrendingDown
} from 'lucide-react';
import ChallengeList from '../components/ChallengeList';

const CATEGORY_LABELS = {
  transportation: 'Transportation',
  electricity: 'Electricity',
  water: 'Water',
  food: 'Food Habits',
  waste: 'Waste Generated',
  none: 'None'
};

const CATEGORY_COLORS = {
  transportation: 'text-blue-500 bg-blue-500/10 border-blue-500/20',
  electricity: 'text-yellow-500 bg-yellow-500/10 border-yellow-500/20',
  water: 'text-cyan-500 bg-cyan-500/10 border-cyan-500/20',
  food: 'text-emerald-500 bg-emerald-500/10 border-emerald-500/20',
  waste: 'text-pink-500 bg-pink-500/10 border-pink-500/20',
  none: 'text-slate-400 bg-slate-500/10 border-slate-500/20'
};

export default function Insights({ API_BASE }) {
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  
  const [recData, setRecData] = useState(null);
  const [dashData, setDashData] = useState(null);

  const fetchInsightsData = async () => {
    setLoading(true);
    setError(null);
    try {
      const [recRes, dashRes] = await Promise.all([
        fetch(`${API_BASE}/recommendations`),
        fetch(`${API_BASE}/dashboard`)
      ]);

      if (!recRes.ok || !dashRes.ok) {
        throw new Error('Failed to retrieve environmental insights.');
      }

      const recJson = await recRes.json();
      const dashJson = await dashRes.json();

      setRecData(recJson);
      setDashData(dashJson);
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchInsightsData();
  }, [API_BASE]);

  if (loading) {
    return (
      <div className="max-w-7xl mx-auto px-4 py-16 flex flex-col items-center justify-center min-h-[50vh]">
        <RefreshCw className="animate-spin text-brand-600 mb-4" size={40} />
        <p className="text-slate-500 dark:text-slate-400 font-medium">Generating personalized environmental insights...</p>
      </div>
    );
  }

  if (error) {
    return (
      <div className="max-w-7xl mx-auto px-4 py-16 flex flex-col items-center justify-center min-h-[50vh]">
        <AlertCircle className="text-red-500 mb-4" size={40} />
        <p className="text-red-600 dark:text-red-400 font-semibold mb-2">Error: {error}</p>
        <button
          onClick={fetchInsightsData}
          className="px-4 py-2 bg-brand-600 hover:bg-brand-700 text-white rounded-xl font-bold transition-all"
        >
          Try Again
        </button>
      </div>
    );
  }

  const { highest_category, lowest_category, top_recommendations, sustainability_tips } = recData;
  const isDataEmpty = dashData.monthly_total === 0;

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 space-y-6">
      
      {/* Header */}
      <div className="flex justify-between items-center">
        <div>
          <h1 className="text-3xl font-extrabold tracking-tight text-slate-900 dark:text-white">
            Personalized Eco Insights
          </h1>
          <p className="text-sm text-slate-500 dark:text-slate-400">
            Actionable feedback and daily challenges based on your footprint records
          </p>
        </div>
        <button
          onClick={fetchInsightsData}
          className="p-2.5 rounded-xl border border-slate-200 dark:border-slate-800 hover:bg-slate-50 dark:hover:bg-slate-800 text-slate-600 dark:text-slate-350 transition-all"
          title="Reload insights"
        >
          <RefreshCw size={18} />
        </button>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        
        {/* Left Column: Diagnostics and Recommendations */}
        <div className="lg:col-span-8 space-y-6">
          
          {/* Diagnostic Stats */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            
            {/* Highest emission */}
            <div className="glass-panel p-5 border-slate-200/50 dark:border-slate-800/50 flex items-center justify-between">
              <div className="space-y-1">
                <span className="text-[11px] font-bold text-slate-400 uppercase tracking-wide">Highest Contributor</span>
                <h4 className="text-base font-extrabold text-slate-800 dark:text-white">
                  {isDataEmpty ? 'No Data Logged' : CATEGORY_LABELS[highest_category]}
                </h4>
                <p className="text-[10px] text-slate-500 leading-normal">
                  {isDataEmpty ? 'Log activities to identify major sources.' : 'This category represents your largest environmental impact.'}
                </p>
              </div>
              {!isDataEmpty && (
                <div className={`p-3 rounded-full border ${CATEGORY_COLORS[highest_category]}`}>
                  <ArrowUpRight size={20} />
                </div>
              )}
            </div>

            {/* Lowest emission */}
            <div className="glass-panel p-5 border-slate-200/50 dark:border-slate-800/50 flex items-center justify-between">
              <div className="space-y-1">
                <span className="text-[11px] font-bold text-slate-400 uppercase tracking-wide">Lowest Contributor</span>
                <h4 className="text-base font-extrabold text-slate-800 dark:text-white">
                  {isDataEmpty ? 'No Data Logged' : CATEGORY_LABELS[lowest_category]}
                </h4>
                <p className="text-[10px] text-slate-500 leading-normal">
                  {isDataEmpty ? 'Log activities to evaluate lowest sources.' : 'Great job! You have kept emissions low in this category.'}
                </p>
              </div>
              {!isDataEmpty && (
                <div className={`p-3 rounded-full border ${CATEGORY_COLORS[lowest_category]}`}>
                  <ArrowDownRight size={20} />
                </div>
              )}
            </div>

          </div>

          {/* Recommendations Card */}
          <div className="glass-panel p-6 border-slate-200/50 dark:border-slate-800/50">
            <h3 className="text-base font-bold text-slate-900 dark:text-white flex items-center gap-1.5 mb-4">
              <Lightbulb className="text-brand-500" size={18} />
              Top 5 Actions for You
            </h3>

            {top_recommendations.length === 0 ? (
              <p className="text-sm text-slate-500">Log entries to get custom recommendations.</p>
            ) : (
              <div className="space-y-4">
                {top_recommendations.map((rec, index) => (
                  <div 
                    key={index}
                    className="p-4 rounded-2xl border border-slate-100 dark:border-slate-850 bg-slate-50/20 dark:bg-slate-900/10 flex items-start gap-3.5 transition-all hover:bg-slate-50 dark:hover:bg-slate-900/30"
                  >
                    <div className="flex flex-col items-center justify-center shrink-0">
                      <span className="w-6 h-6 rounded-full bg-brand-500 text-white font-extrabold text-xs flex items-center justify-center">
                        {index + 1}
                      </span>
                      <span className={`text-[9px] font-bold px-1.5 py-0.5 rounded mt-1.5 ${
                        rec.impact === 'High' 
                          ? 'bg-red-50 dark:bg-red-950/25 text-red-600 dark:text-red-400' 
                          : rec.impact === 'Medium' 
                          ? 'bg-amber-50 dark:bg-amber-950/25 text-amber-600 dark:text-amber-400' 
                          : 'bg-slate-100 dark:bg-slate-850 text-slate-500'
                      }`}>
                        {rec.impact}
                      </span>
                    </div>

                    <div className="space-y-1">
                      <h4 className="text-sm font-extrabold text-slate-800 dark:text-slate-200">
                        {rec.title}
                      </h4>
                      <p className="text-xs text-slate-500 dark:text-slate-400 leading-relaxed">
                        {rec.description}
                      </p>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>

        </div>

        {/* Right Column: Challenges and Sustainability Tips */}
        <div className="lg:col-span-4 space-y-6">
          
          {/* Challenge list */}
          <ChallengeList />

          {/* Sustainability tips Catalog */}
          <div className="glass-panel p-6 border-slate-200/50 dark:border-slate-800/50">
            <h3 className="text-base font-bold text-slate-900 dark:text-white flex items-center gap-1.5 mb-4">
              <TrendingDown className="text-emerald-500" size={18} />
              Sustainability Tips
            </h3>
            
            <div className="space-y-3">
              {sustainability_tips.map((tip, idx) => (
                <div 
                  key={idx}
                  className="flex items-start gap-2.5 p-3 rounded-xl border border-slate-100 dark:border-slate-850 bg-slate-50/20 dark:bg-slate-900/10 text-xs text-slate-500 dark:text-slate-400 hover:text-slate-700 dark:hover:text-slate-350 transition-colors"
                >
                  <CheckCircle size={14} className="text-brand-500 shrink-0 mt-0.5" />
                  <p className="leading-relaxed">{tip}</p>
                </div>
              ))}
            </div>
          </div>

        </div>

      </div>

    </div>
  );
}
