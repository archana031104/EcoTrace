import React, { useState } from 'react';
import { 
  Car, 
  Zap, 
  Droplet, 
  Utensils, 
  Trash2, 
  PlusCircle, 
  AlertCircle, 
  CheckCircle2,
  Bike,
  Train,
  Footprints,
  Bus,
  Activity
} from 'lucide-react';

const CATEGORIES = [
  { id: 'transportation', label: 'Transportation', icon: Car, color: 'text-blue-500 bg-blue-500/10' },
  { id: 'electricity', label: 'Electricity', icon: Zap, color: 'text-yellow-500 bg-yellow-500/10' },
  { id: 'water', label: 'Water', icon: Droplet, color: 'text-cyan-500 bg-cyan-500/10' },
  { id: 'food', label: 'Food Habits', icon: Utensils, color: 'text-emerald-500 bg-emerald-500/10' },
  { id: 'waste', label: 'Waste Generated', icon: Trash2, color: 'text-pink-500 bg-pink-500/10' }
];

export default function ActivityForm({ API_BASE }) {
  const [activeTab, setActiveTab] = useState('transportation');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);
  const [success, setSuccess] = useState(null);
  
  // Custom Date
  const [customDate, setCustomDate] = useState(() => {
    return new Date().toISOString().split('T')[0];
  });

  // Form Fields State
  const [formData, setFormData] = useState({
    // Transportation
    transportMode: 'car',
    distance: '',
    // Electricity
    electricityUnits: '',
    // Water
    waterLiters: '',
    // Food
    foodHabit: 'vegetarian',
    // Waste
    wasteType: 'plastic',
    wasteWeight: ''
  });

  const handleInputChange = (e) => {
    const { name, value } = e.target;
    setFormData(prev => ({ ...prev, [name]: value }));
  };

  // Real-time Preview calculations
  const getPreviewEmission = () => {
    try {
      if (activeTab === 'transportation') {
        const dist = parseFloat(formData.distance) || 0;
        const factors = { car: 0.21, bike: 0.10, bus: 0.08, train: 0.05, walking: 0.0 };
        return dist * (factors[formData.transportMode] || 0);
      }
      if (activeTab === 'electricity') {
        const units = parseFloat(formData.electricityUnits) || 0;
        return units * 0.82;
      }
      if (activeTab === 'water') {
        const liters = parseFloat(formData.waterLiters) || 0;
        return liters * 0.0003;
      }
      if (activeTab === 'food') {
        const factors = { vegetarian: 1.5, 'non-vegetarian': 4.5, vegan: 1.0 };
        return factors[formData.foodHabit] || 0;
      }
      if (activeTab === 'waste') {
        const weight = parseFloat(formData.wasteWeight) || 0;
        const factors = { plastic: 2.5, paper: 1.2, organic: 0.5 };
        return weight * (factors[formData.wasteType] || 0);
      }
    } catch {
      return 0;
    }
    return 0;
  };

  const validateForm = () => {
    if (!customDate) return 'Please select a date.';

    if (activeTab === 'transportation') {
      if (!formData.distance) return 'Distance is required.';
      const d = parseFloat(formData.distance);
      if (isNaN(d) || d < 0) return 'Distance must be a positive number.';
    }
    if (activeTab === 'electricity') {
      if (!formData.electricityUnits) return 'Electricity units consumed is required.';
      const u = parseFloat(formData.electricityUnits);
      if (isNaN(u) || u < 0) return 'Units must be a positive number.';
    }
    if (activeTab === 'water') {
      if (!formData.waterLiters) return 'Water volume is required.';
      const w = parseFloat(formData.waterLiters);
      if (isNaN(w) || w < 0) return 'Liters must be a positive number.';
    }
    if (activeTab === 'waste') {
      if (!formData.wasteWeight) return 'Waste weight is required.';
      const wt = parseFloat(formData.wasteWeight);
      if (isNaN(wt) || wt < 0) return 'Weight must be a positive number.';
    }
    return null;
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError(null);
    setSuccess(null);

    const validationError = validateForm();
    if (validationError) {
      setError(validationError);
      return;
    }

    setLoading(true);

    // Form payload extraction
    let activity = '';
    let value = 0;

    if (activeTab === 'transportation') {
      activity = formData.transportMode;
      value = parseFloat(formData.distance);
    } else if (activeTab === 'electricity') {
      activity = 'units';
      value = parseFloat(formData.electricityUnits);
    } else if (activeTab === 'water') {
      activity = 'liters';
      value = parseFloat(formData.waterLiters);
    } else if (activeTab === 'food') {
      activity = formData.foodHabit;
      value = 1.0; // Represents 1 day of food intake
    } else if (activeTab === 'waste') {
      activity = formData.wasteType;
      value = parseFloat(formData.wasteWeight);
    }

    // Convert date YYYY-MM-DD to backend expectations (YYYY-MM-DD HH:MM:SS)
    // We append the current time to the date so it stores correctly.
    const timeStr = new Date().toTimeString().split(' ')[0];
    const created_at_formatted = `${customDate} ${timeStr}`;

    const payload = {
      category: activeTab,
      activity,
      value,
      created_at: created_at_formatted
    };

    try {
      const response = await fetch(`${API_BASE}/records`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(payload)
      });

      const json = await response.json();
      if (!response.ok) {
        throw new Error(json.error || 'Failed to submit records.');
      }

      setSuccess(`Successfully logged ${activeTab} entry! Emission: ${json.carbon_emission.toFixed(2)} kg CO2.`);
      
      // Clear form inputs
      setFormData(prev => ({
        ...prev,
        distance: '',
        electricityUnits: '',
        waterLiters: '',
        wasteWeight: ''
      }));
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  const previewVal = getPreviewEmission();

  return (
    <div className="max-w-4xl mx-auto px-4 py-8 space-y-6">
      
      {/* Header */}
      <div>
        <h1 className="text-3xl font-extrabold tracking-tight text-slate-900 dark:text-white">
          Log Environmental Activities
        </h1>
        <p className="text-sm text-slate-500 dark:text-slate-400">
          Select an environmental category to calculate and record emissions
        </p>
      </div>

      {/* Tabs */}
      <div className="grid grid-cols-2 sm:grid-cols-5 gap-2 bg-slate-100 dark:bg-slate-900/50 p-1.5 rounded-2xl border border-slate-200/40 dark:border-slate-800/30">
        {CATEGORIES.map(cat => {
          const Icon = cat.icon;
          const isActive = activeTab === cat.id;
          return (
            <button
              key={cat.id}
              onClick={() => {
                setActiveTab(cat.id);
                setError(null);
                setSuccess(null);
              }}
              className={`flex items-center justify-center gap-2 px-3 py-3 rounded-xl text-xs sm:text-sm font-bold transition-all ${
                isActive
                  ? 'bg-white dark:bg-slate-800 text-slate-900 dark:text-white shadow-sm border border-slate-200/50 dark:border-slate-700/30'
                  : 'text-slate-500 hover:text-slate-700 dark:hover:text-slate-350'
              }`}
            >
              <Icon size={16} />
              <span className="hidden md:inline">{cat.label}</span>
              <span className="md:hidden">{cat.label.split(' ')[0]}</span>
            </button>
          );
        })}
      </div>

      {/* Form Area */}
      <div className="grid grid-cols-1 md:grid-cols-12 gap-6 items-start">
        
        {/* Main Form Fields */}
        <form onSubmit={handleSubmit} className="glass-panel p-6 border-slate-200/50 dark:border-slate-800/50 md:col-span-8 space-y-5">
          
          {/* Notification banners */}
          {error && (
            <div className="flex items-start gap-2.5 p-3.5 bg-red-50 dark:bg-red-950/20 border border-red-200 dark:border-red-900/50 rounded-xl text-red-700 dark:text-red-400 text-sm">
              <AlertCircle className="shrink-0 mt-0.5" size={16} />
              <span>{error}</span>
            </div>
          )}

          {success && (
            <div className="flex items-start gap-2.5 p-3.5 bg-emerald-50 dark:bg-emerald-950/20 border border-emerald-200 dark:border-emerald-900/50 rounded-xl text-emerald-700 dark:text-emerald-400 text-sm">
              <CheckCircle2 className="shrink-0 mt-0.5" size={16} />
              <span>{success}</span>
            </div>
          )}

          {/* Date Selector */}
          <div>
            <label className="block text-xs font-bold text-slate-400 uppercase tracking-wide mb-1.5">
              Activity Date
            </label>
            <input
              type="date"
              name="customDate"
              value={customDate}
              onChange={(e) => setCustomDate(e.target.value)}
              className="w-full px-4 py-3 rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 text-slate-700 dark:text-slate-300 focus:outline-none focus:ring-2 focus:ring-brand-500/50 transition-all font-semibold"
              required
            />
          </div>

          {/* Tabs Fields */}
          {activeTab === 'transportation' && (
            <div className="space-y-4">
              <div>
                <label className="block text-xs font-bold text-slate-400 uppercase tracking-wide mb-1.5">
                  Transportation Mode
                </label>
                <div className="grid grid-cols-2 sm:grid-cols-5 gap-2">
                  {[
                    { id: 'car', label: 'Car', icon: Car },
                    { id: 'bike', label: 'Bike', icon: Bike },
                    { id: 'bus', label: 'Bus', icon: Bus },
                    { id: 'train', label: 'Train', icon: Train },
                    { id: 'walking', label: 'Walk', icon: Footprints }
                  ].map(mode => {
                    const ModeIcon = mode.icon;
                    const isSelected = formData.transportMode === mode.id;
                    return (
                      <button
                        type="button"
                        key={mode.id}
                        onClick={() => setFormData(prev => ({ ...prev, transportMode: mode.id }))}
                        className={`flex flex-col items-center gap-1.5 p-3 rounded-xl border text-center transition-all ${
                          isSelected
                            ? 'border-brand-500 bg-brand-50/50 dark:bg-brand-950/20 text-brand-700 dark:text-brand-400 font-bold'
                            : 'border-slate-100 dark:border-slate-800 text-slate-500 hover:bg-slate-50 dark:hover:bg-slate-850'
                        }`}
                      >
                        <ModeIcon size={18} />
                        <span className="text-xs">{mode.label}</span>
                      </button>
                    );
                  })}
                </div>
              </div>

              <div>
                <label className="block text-xs font-bold text-slate-400 uppercase tracking-wide mb-1.5">
                  Distance Traveled (km)
                </label>
                <input
                  type="number"
                  name="distance"
                  placeholder="e.g. 15.5"
                  step="any"
                  min="0"
                  value={formData.distance}
                  onChange={handleInputChange}
                  className="w-full px-4 py-3 rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 text-slate-700 dark:text-slate-300 focus:outline-none focus:ring-2 focus:ring-brand-500/50 transition-all font-semibold"
                />
              </div>
            </div>
          )}

          {activeTab === 'electricity' && (
            <div>
              <label className="block text-xs font-bold text-slate-400 uppercase tracking-wide mb-1.5">
                Electricity Consumed (Units / kWh)
              </label>
              <input
                type="number"
                name="electricityUnits"
                placeholder="e.g. 12"
                step="any"
                min="0"
                value={formData.electricityUnits}
                onChange={handleInputChange}
                className="w-full px-4 py-3 rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 text-slate-700 dark:text-slate-300 focus:outline-none focus:ring-2 focus:ring-brand-500/50 transition-all font-semibold"
              />
            </div>
          )}

          {activeTab === 'water' && (
            <div>
              <label className="block text-xs font-bold text-slate-400 uppercase tracking-wide mb-1.5">
                Water Consumed (Liters)
              </label>
              <input
                type="number"
                name="waterLiters"
                placeholder="e.g. 250"
                step="any"
                min="0"
                value={formData.waterLiters}
                onChange={handleInputChange}
                className="w-full px-4 py-3 rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 text-slate-700 dark:text-slate-300 focus:outline-none focus:ring-2 focus:ring-brand-500/50 transition-all font-semibold"
              />
            </div>
          )}

          {activeTab === 'food' && (
            <div>
              <label className="block text-xs font-bold text-slate-400 uppercase tracking-wide mb-1.5">
                Daily Dietary Habits
              </label>
              <div className="grid grid-cols-3 gap-2">
                {[
                  { id: 'vegetarian', label: 'Vegetarian', desc: 'Plant and dairy diet (1.5 kg)' },
                  { id: 'vegan', label: 'Vegan', desc: '100% plant diet (1.0 kg)' },
                  { id: 'non-vegetarian', label: 'Non-Vegetarian', desc: 'Includes poultry/meat (4.5 kg)' }
                ].map(habit => {
                  const isSelected = formData.foodHabit === habit.id;
                  return (
                    <button
                      type="button"
                      key={habit.id}
                      onClick={() => setFormData(prev => ({ ...prev, foodHabit: habit.id }))}
                      className={`flex flex-col items-center justify-between p-4 rounded-2xl border text-center transition-all min-h-[100px] ${
                        isSelected
                          ? 'border-brand-500 bg-brand-50/50 dark:bg-brand-950/20 text-brand-700 dark:text-brand-400 font-bold'
                          : 'border-slate-100 dark:border-slate-800 text-slate-500 hover:bg-slate-50 dark:hover:bg-slate-850'
                      }`}
                    >
                      <Utensils size={18} />
                      <div className="mt-2">
                        <div className="text-xs font-bold">{habit.label}</div>
                        <div className="text-[10px] text-slate-400 font-medium mt-0.5">{habit.desc}</div>
                      </div>
                    </button>
                  );
                })}
              </div>
            </div>
          )}

          {activeTab === 'waste' && (
            <div className="space-y-4">
              <div>
                <label className="block text-xs font-bold text-slate-400 uppercase tracking-wide mb-1.5">
                  Waste Material Type
                </label>
                <div className="grid grid-cols-3 gap-2">
                  {[
                    { id: 'plastic', label: 'Plastic', desc: 'Coeff: 2.5' },
                    { id: 'paper', label: 'Paper', desc: 'Coeff: 1.2' },
                    { id: 'organic', label: 'Organic', desc: 'Coeff: 0.5' }
                  ].map(material => {
                    const isSelected = formData.wasteType === material.id;
                    return (
                      <button
                        type="button"
                        key={material.id}
                        onClick={() => setFormData(prev => ({ ...prev, wasteType: material.id }))}
                        className={`flex flex-col items-center p-3.5 rounded-xl border text-center transition-all ${
                          isSelected
                            ? 'border-brand-500 bg-brand-50/50 dark:bg-brand-950/20 text-brand-700 dark:text-brand-400 font-bold'
                            : 'border-slate-100 dark:border-slate-800 text-slate-500 hover:bg-slate-50 dark:hover:bg-slate-850'
                        }`}
                      >
                        <Trash2 size={16} className={isSelected ? 'text-brand-500' : 'text-slate-450'} />
                        <span className="text-xs font-bold mt-1">{material.label}</span>
                        <span className="text-[9px] text-slate-400 mt-0.5">{material.desc}</span>
                      </button>
                    );
                  })}
                </div>
              </div>

              <div>
                <label className="block text-xs font-bold text-slate-400 uppercase tracking-wide mb-1.5">
                  Weight (kg)
                </label>
                <input
                  type="number"
                  name="wasteWeight"
                  placeholder="e.g. 1.2"
                  step="any"
                  min="0"
                  value={formData.wasteWeight}
                  onChange={handleInputChange}
                  className="w-full px-4 py-3 rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 text-slate-700 dark:text-slate-300 focus:outline-none focus:ring-2 focus:ring-brand-500/50 transition-all font-semibold"
                />
              </div>
            </div>
          )}

          {/* Submit button */}
          <button
            type="submit"
            disabled={loading}
            className="w-full py-4 rounded-xl bg-brand-600 hover:bg-brand-700 text-white font-bold transition-all shadow-md shadow-brand-600/10 hover:shadow-lg disabled:opacity-60 flex items-center justify-center gap-2"
          >
            {loading ? (
              <>
                <Activity className="animate-spin" size={18} />
                Saving Activity Record...
              </>
            ) : (
              <>
                <PlusCircle size={18} />
                Save Activity Record
              </>
            )}
          </button>

        </form>

        {/* Real-time footprint Preview Sidebar */}
        <div className="md:col-span-4 space-y-4">
          <div className="glass-panel p-6 border-slate-200/50 dark:border-slate-800/50 bg-gradient-to-br from-slate-900 to-slate-950 dark:from-slate-900 dark:to-black text-white">
            <h3 className="text-sm font-bold text-slate-400 uppercase tracking-wider mb-2 flex items-center gap-1.5">
              <Activity size={16} className="text-brand-400 pulse-subtle" />
              Live CO2 Preview
            </h3>
            
            <div className="my-6">
              <span className="text-4xl font-black text-brand-400 tracking-tight">
                {previewVal.toFixed(2)}
              </span>
              <span className="text-sm text-slate-400 ml-1.5 font-bold">kg CO2</span>
            </div>
            
            <p className="text-xs text-slate-400 leading-relaxed">
              This is the estimated carbon emission of the current input before database insertion. Values are calculated utilizing standardized scientific environmental factors.
            </p>

            <hr className="my-4 border-slate-800" />
            
            {/* Display factors reference based on tab */}
            <div className="text-xs text-slate-400 space-y-1.5">
              <span className="font-bold text-slate-350 block mb-1">Calculation standard:</span>
              {activeTab === 'transportation' && (
                <>
                  <div>Car: 0.21 kg/km</div>
                  <div>Bike: 0.10 kg/km</div>
                  <div>Bus: 0.08 kg/km</div>
                  <div>Train: 0.05 kg/km</div>
                </>
              )}
              {activeTab === 'electricity' && (
                <div>Coefficient: 0.82 kg CO2 per kWh unit</div>
              )}
              {activeTab === 'water' && (
                <div>Coefficient: 0.0003 kg CO2 per Liter</div>
              )}
              {activeTab === 'food' && (
                <>
                  <div>Vegetarian: 1.5 kg CO2/day</div>
                  <div>Non-Vegetarian: 4.5 kg CO2/day</div>
                  <div>Vegan: 1.0 kg CO2/day</div>
                </>
              )}
              {activeTab === 'waste' && (
                <>
                  <div>Plastic: 2.5 kg CO2/kg</div>
                  <div>Paper: 1.2 kg CO2/kg</div>
                  <div>Organic: 0.5 kg CO2/kg</div>
                </>
              )}
            </div>
          </div>
        </div>

      </div>

    </div>
  );
}
