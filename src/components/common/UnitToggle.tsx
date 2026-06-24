/**
 * @file UnitToggle.tsx
 * @description Toggle component for switching between metric/imperial units
 */

import React from 'react';
import { useAeroStore } from '../../store/useAeroStore';

export const UnitToggle: React.FC = () => {
  const { unitSystem, setUnitSystem } = useAeroStore();

  return (
    <div className="flex items-center gap-3 bg-slate-800 p-3 rounded-lg border border-slate-700">
      <label className="text-sm font-semibold text-slate-300">Unit System:</label>
      <div className="flex gap-2">
        <button
          onClick={() => setUnitSystem('metric')}
          className={`px-4 py-2 rounded font-medium transition-colors ${
            unitSystem === 'metric'
              ? 'bg-sky-500 text-white'
              : 'bg-slate-700 text-slate-300 hover:bg-slate-600'
          }`}
        >
          Metric (SI)
        </button>
        <button
          onClick={() => setUnitSystem('imperial')}
          className={`px-4 py-2 rounded font-medium transition-colors ${
            unitSystem === 'imperial'
              ? 'bg-sky-500 text-white'
              : 'bg-slate-700 text-slate-300 hover:bg-slate-600'
          }`}
        >
          Imperial (US)
        </button>
      </div>
    </div>
  );
};
