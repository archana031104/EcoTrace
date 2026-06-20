import React, { useEffect, useState } from 'react';
import { 
  Search, 
  Trash2, 
  Car, 
  Zap, 
  Droplet, 
  Utensils, 
  Trash, 
  Calendar, 
  AlertCircle, 
  RefreshCw, 
  Filter 
} from 'lucide-react';

const CATEGORY_MAP = {
  transportation: { label: 'Transportation', icon: Car, bg: 'bg-blue-500/10 text-blue-500', unit: 'km' },
  electricity: { label: 'Electricity', icon: Zap, bg: 'bg-yellow-500/10 text-yellow-500', unit: 'kWh' },
  water: { label: 'Water', icon: Droplet, bg: 'bg-cyan-500/10 text-cyan-500', unit: 'liters' },
  food: { label: 'Food Habits', icon: Utensils, bg: 'bg-emerald-500/10 text-emerald-500', unit: 'day' },
  waste: { label: 'Waste Generated', icon: Trash2, bg: 'bg-pink-500/10 text-pink-500', unit: 'kg' }
};

export default function History({ API_BASE }) {
  const [records, setRecords] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  
  // Search & Filter
  const [search, setSearch] = useState('');
  const [selectedCategory, setSelectedCategory] = useState('all');

  const fetchRecords = async () => {
    setLoading(true);
    setError(null);
    try {
      // If we filtered by category in GET query, we can query it directly
      const url = selectedCategory === 'all' 
        ? `${API_BASE}/records` 
        : `${API_BASE}/records?category=${selectedCategory}`;
        
      const response = await fetch(url);
      if (!response.ok) throw new Error('Failed to load footprint history.');
      const data = await response.json();
      setRecords(data);
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchRecords();
  }, [selectedCategory, API_BASE]);

  const handleDelete = async (id) => {
    if (!window.confirm('Are you sure you want to delete this footprint record?')) return;
    
    try {
      const response = await fetch(`${API_BASE}/records/${id}`, {
        method: 'DELETE'
      });
      if (!response.ok) throw new Error('Failed to delete the record.');
      
      // Update local state
      setRecords(prev => prev.filter(r => r.id !== id));
    } catch (err) {
      alert(err.message);
    }
  };

  // Local Search Filtering
  const filteredRecords = records.filter(record => {
    const activityStr = String(record.activity).toLowerCase();
    const valueStr = String(record.value).toLowerCase();
    const emissionStr = String(record.carbon_emission.toFixed(2)).toLowerCase();
    const dateStr = String(record.created_at).toLowerCase();
    const query = search.toLowerCase();

    return activityStr.includes(query) || 
           valueStr.includes(query) || 
           emissionStr.includes(query) || 
           dateStr.includes(query);
  });

  const getActivityLabel = (category, activity, value) => {
    const act = String(activity).toLowerCase();
    if (category === 'transportation') {
      return `${act.charAt(0).toUpperCase() + act.slice(1)} trip`;
    }
    if (category === 'electricity') {
      return 'Electricity units consumed';
    }
    if (category === 'water') {
      return 'Water consumption';
    }
    if (category === 'food') {
      return `${act.charAt(0).toUpperCase() + act.slice(1)} diet`;
    }
    if (category === 'waste') {
      return `${act.charAt(0).toUpperCase() + act.slice(1)} waste`;
    }
    return activity;
  };

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 space-y-6">
      
      {/* Header */}
      <div className="flex justify-between items-center">
        <div>
          <h1 className="text-3xl font-extrabold tracking-tight text-slate-900 dark:text-white">
            Footprint History
          </h1>
          <p className="text-sm text-slate-500 dark:text-slate-400">
            Audit, filter, and delete your environmental inputs
          </p>
        </div>
        <button
          onClick={fetchRecords}
          className="p-2.5 rounded-xl border border-slate-200 dark:border-slate-800 hover:bg-slate-50 dark:hover:bg-slate-800 text-slate-600 dark:text-slate-350 transition-all"
          title="Reload history"
        >
          <RefreshCw size={18} />
        </button>
      </div>

      {/* Filters Bar */}
      <div className="flex flex-col md:flex-row gap-4 items-stretch md:items-center justify-between">
        
        {/* Search */}
        <div className="relative flex-grow max-w-md">
          <span className="absolute inset-y-0 left-0 pl-3.5 flex items-center pointer-events-none text-slate-400">
            <Search size={16} />
          </span>
          <input
            type="text"
            placeholder="Search activity, date, or emissions value..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            className="w-full pl-10 pr-4 py-3 rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 text-slate-700 dark:text-slate-300 focus:outline-none focus:ring-2 focus:ring-brand-500/50 transition-all text-sm font-semibold"
          />
        </div>

        {/* Category Filter pills */}
        <div className="flex items-center gap-1.5 overflow-x-auto pb-1 md:pb-0 scrollbar-thin">
          <div className="flex items-center gap-1 text-xs font-bold text-slate-400 uppercase mr-1">
            <Filter size={12} />
            <span>Filter:</span>
          </div>
          {[
            { id: 'all', label: 'All' },
            { id: 'transportation', label: 'Transportation' },
            { id: 'electricity', label: 'Electricity' },
            { id: 'water', label: 'Water' },
            { id: 'food', label: 'Food' },
            { id: 'waste', label: 'Waste' }
          ].map(opt => (
            <button
              key={opt.id}
              onClick={() => setSelectedCategory(opt.id)}
              className={`px-3 py-2 rounded-lg text-xs font-bold shrink-0 transition-all ${
                selectedCategory === opt.id
                  ? 'bg-slate-800 dark:bg-slate-250 text-white dark:text-slate-900 shadow-sm'
                  : 'bg-white hover:bg-slate-50 dark:bg-slate-900 dark:hover:bg-slate-800 border border-slate-200/50 dark:border-slate-800/40 text-slate-500'
              }`}
            >
              {opt.label}
            </button>
          ))}
        </div>

      </div>

      {/* History content */}
      {loading ? (
        <div className="glass-panel p-16 flex flex-col items-center justify-center min-h-[40vh] border-slate-200/50 dark:border-slate-800/50">
          <RefreshCw className="animate-spin text-brand-600 mb-2" size={30} />
          <p className="text-slate-500 text-sm">Retrieving database audits...</p>
        </div>
      ) : error ? (
        <div className="glass-panel p-16 flex flex-col items-center justify-center text-center border-slate-200/50 dark:border-slate-800/50">
          <AlertCircle className="text-red-500 mb-2" size={30} />
          <p className="text-red-600 dark:text-red-400 font-semibold">{error}</p>
        </div>
      ) : filteredRecords.length === 0 ? (
        <div className="glass-panel p-16 flex flex-col items-center justify-center text-center border-slate-200/50 dark:border-slate-800/50 text-slate-400">
          <Calendar size={40} className="mb-3 text-slate-300" />
          <p className="font-bold text-sm">No environmental records found</p>
          <p className="text-xs text-slate-500 mt-1 max-w-[280px]">Try adjusting your search queries or log new environmental entries.</p>
        </div>
      ) : (
        <div className="glass-panel overflow-hidden border-slate-200/50 dark:border-slate-800/50 shadow-sm">
          <div className="overflow-x-auto">
            <table className="min-w-full divide-y divide-slate-100 dark:divide-slate-850">
              <thead className="bg-slate-50 dark:bg-slate-900/50">
                <tr>
                  <th className="px-6 py-4 text-left text-xs font-bold text-slate-400 uppercase tracking-wide">Category</th>
                  <th className="px-6 py-4 text-left text-xs font-bold text-slate-400 uppercase tracking-wide">Activity Details</th>
                  <th className="px-6 py-4 text-left text-xs font-bold text-slate-400 uppercase tracking-wide">Logged Value</th>
                  <th className="px-6 py-4 text-left text-xs font-bold text-slate-400 uppercase tracking-wide">Carbon Footprint</th>
                  <th className="px-6 py-4 text-left text-xs font-bold text-slate-400 uppercase tracking-wide">Record Date</th>
                  <th className="px-6 py-4 text-center text-xs font-bold text-slate-400 uppercase tracking-wide">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100 dark:divide-slate-850 bg-white dark:bg-slate-950/20">
                {filteredRecords.map((record) => {
                  const catConfig = CATEGORY_MAP[record.category] || {
                    label: record.category,
                    icon: Calendar,
                    bg: 'bg-slate-100 text-slate-600',
                    unit: ''
                  };
                  const CatIcon = catConfig.icon;
                  const recordDate = new Date(record.created_at).toLocaleDateString('en-US', {
                    year: 'numeric',
                    month: 'short',
                    day: 'numeric',
                    hour: '2-digit',
                    minute: '2-digit'
                  });

                  return (
                    <tr 
                      key={record.id}
                      className="hover:bg-slate-50/50 dark:hover:bg-slate-900/10 transition-colors"
                    >
                      {/* Category Label */}
                      <td className="px-6 py-4 whitespace-nowrap">
                        <div className="flex items-center gap-2.5">
                          <div className={`p-2.5 rounded-xl ${catConfig.bg}`}>
                            <CatIcon size={16} />
                          </div>
                          <span className="text-xs font-extrabold text-slate-800 dark:text-slate-200">
                            {catConfig.label}
                          </span>
                        </div>
                      </td>

                      {/* Description */}
                      <td className="px-6 py-4 whitespace-nowrap">
                        <span className="text-sm font-semibold text-slate-700 dark:text-slate-350">
                          {getActivityLabel(record.category, record.activity, record.value)}
                        </span>
                      </td>

                      {/* Logged Value */}
                      <td className="px-6 py-4 whitespace-nowrap font-mono text-sm text-slate-500">
                        {record.category === 'food' 
                          ? '1 day' 
                          : `${record.value.toFixed(1)} ${catConfig.unit}`}
                      </td>

                      {/* Carbon Emission */}
                      <td className="px-6 py-4 whitespace-nowrap">
                        <span className="text-sm font-bold text-slate-900 dark:text-brand-400">
                          {record.carbon_emission.toFixed(2)} kg CO2
                        </span>
                      </td>

                      {/* Date */}
                      <td className="px-6 py-4 whitespace-nowrap text-xs text-slate-400 font-medium">
                        {recordDate}
                      </td>

                      {/* Delete */}
                      <td className="px-6 py-4 whitespace-nowrap text-center">
                        <button
                          onClick={() => handleDelete(record.id)}
                          className="p-2 rounded-xl text-slate-400 hover:text-red-500 hover:bg-red-50 dark:hover:bg-red-950/20 transition-all"
                          title="Delete record"
                        >
                          <Trash size={16} />
                        </button>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        </div>
      )}

    </div>
  );
}
