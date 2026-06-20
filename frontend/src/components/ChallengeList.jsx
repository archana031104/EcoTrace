import React, { useState, useEffect } from 'react';
import { CheckCircle2, Circle, Award, RefreshCw } from 'lucide-react';

const INITIAL_CHALLENGES = [
  { id: 1, text: 'Bike or walk for a trip under 5km', points: 15, completed: false, category: 'transportation' },
  { id: 2, text: 'Unplug idle chargers and standby appliances', points: 10, completed: false, category: 'electricity' },
  { id: 3, text: 'Eat only plant-based (vegan/vegetarian) meals today', points: 20, completed: false, category: 'food' },
  { id: 4, text: 'Limit shower time to under 5 minutes', points: 10, completed: false, category: 'water' },
  { id: 5, text: 'Avoid any single-use plastic packaging today', points: 15, completed: false, category: 'waste' },
];

export default function ChallengeList() {
  const [challenges, setChallenges] = useState(() => {
    const saved = localStorage.getItem('eco_challenges');
    const savedDate = localStorage.getItem('eco_challenges_date');
    const today = new Date().toDateString();

    if (saved && savedDate === today) {
      return JSON.parse(saved);
    }
    return INITIAL_CHALLENGES;
  });

  const [points, setPoints] = useState(() => {
    return parseInt(localStorage.getItem('eco_points') || '0', 10);
  });

  useEffect(() => {
    localStorage.setItem('eco_challenges', JSON.stringify(challenges));
    localStorage.setItem('eco_challenges_date', new Date().toDateString());
  }, [challenges]);

  useEffect(() => {
    localStorage.setItem('eco_points', points.toString());
  }, [points]);

  const toggleChallenge = (id, pointsValue) => {
    setChallenges(prev => 
      prev.map(c => {
        if (c.id === id) {
          const nextState = !c.completed;
          setPoints(pts => nextState ? pts + pointsValue : Math.max(0, pts - pointsValue));
          return { ...c, completed: nextState };
        }
        return c;
      })
    );
  };

  const resetChallenges = () => {
    setChallenges(INITIAL_CHALLENGES.map(c => ({ ...c, completed: false })));
    setPoints(0);
  };

  const completedCount = challenges.filter(c => c.completed).length;
  const progressPercent = Math.round((completedCount / challenges.length) * 100);

  return (
    <div className="glass-panel p-6 border-slate-200/50 dark:border-slate-800/50">
      <div className="flex items-center justify-between mb-4">
        <div>
          <h3 className="text-lg font-bold text-slate-800 dark:text-slate-100 flex items-center gap-1.5">
            <Award className="text-brand-500" size={20} />
            Daily Eco Challenges
          </h3>
          <p className="text-xs text-slate-500 dark:text-slate-400">Complete tasks to earn green points</p>
        </div>
        <div className="flex items-center gap-2">
          <div className="bg-brand-50 dark:bg-brand-950/40 text-brand-600 dark:text-brand-400 font-bold px-3 py-1 rounded-full text-sm border border-brand-100/50 dark:border-brand-900/30">
            {points} pts
          </div>
          <button 
            onClick={resetChallenges}
            className="p-1.5 text-slate-400 hover:text-slate-600 dark:hover:text-slate-200 rounded-lg hover:bg-slate-100 dark:hover:bg-slate-800 transition-colors"
            title="Reset challenges"
          >
            <RefreshCw size={14} />
          </button>
        </div>
      </div>

      {/* Progress Bar */}
      <div className="mb-6">
        <div className="flex justify-between text-xs font-semibold text-slate-500 dark:text-slate-400 mb-1">
          <span>Daily Progress</span>
          <span>{completedCount}/{challenges.length} Done ({progressPercent}%)</span>
        </div>
        <div className="w-full bg-slate-100 dark:bg-slate-800 h-2 rounded-full overflow-hidden">
          <div 
            className="bg-gradient-to-r from-brand-500 to-emerald-400 h-full rounded-full transition-all duration-500"
            style={{ width: `${progressPercent}%` }}
          />
        </div>
      </div>

      {/* Checklist */}
      <div className="space-y-2.5">
        {challenges.map(c => (
          <button
            key={c.id}
            onClick={() => toggleChallenge(c.id, c.points)}
            className={`w-full flex items-center justify-between p-3.5 rounded-xl border text-left transition-all ${
              c.completed
                ? 'bg-brand-50/30 dark:bg-brand-950/20 border-brand-200 dark:border-brand-900/50 text-slate-700 dark:text-slate-300'
                : 'bg-white dark:bg-slate-900 hover:bg-slate-50 dark:hover:bg-slate-850 border-slate-100 dark:border-slate-800 text-slate-600 dark:text-slate-400'
            }`}
          >
            <div className="flex items-center gap-3">
              {c.completed ? (
                <CheckCircle2 className="text-brand-500 shrink-0" size={18} />
              ) : (
                <Circle className="text-slate-300 dark:text-slate-600 shrink-0" size={18} />
              )}
              <span className={`text-sm ${c.completed ? 'line-through opacity-70' : ''}`}>
                {c.text}
              </span>
            </div>
            <span className={`text-xs font-bold font-mono px-2 py-0.5 rounded shrink-0 ${
              c.completed 
                ? 'bg-brand-100 dark:bg-brand-900/50 text-brand-700 dark:text-brand-400' 
                : 'bg-slate-100 dark:bg-slate-800 text-slate-500'
            }`}>
              +{c.points}
            </span>
          </button>
        ))}
      </div>
    </div>
  );
}
