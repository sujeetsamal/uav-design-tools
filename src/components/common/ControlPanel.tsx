/**
 * @file ControlPanel.tsx
 * @description Reusable control panel component for parameter input
 */

import React from 'react';

interface ControlPanelProps {
  title: string;
  children: React.ReactNode;
  onCalculate?: () => void;
  isCalculating?: boolean;
}

export const ControlPanel: React.FC<ControlPanelProps> = ({
  title,
  children,
  onCalculate,
  isCalculating = false,
}) => {
  return (
    <div className="bg-slate-800 border border-slate-700 rounded-lg p-6 space-y-6">
      <h2 className="text-xl font-bold text-sky-400">{title}</h2>

      <div className="space-y-4">{children}</div>

      {onCalculate && (
        <button
          onClick={onCalculate}
          disabled={isCalculating}
          className="w-full bg-sky-500 hover:bg-sky-600 disabled:bg-slate-600 text-white font-bold py-3 rounded-lg transition-colors"
        >
          {isCalculating ? 'Calculating...' : 'Calculate'}
        </button>
      )}
    </div>
  );
};

/**
 * Input field component with label and unit display
 */
interface InputFieldProps {
  label: string;
  value: number;
  onChange: (value: number) => void;
  unit: string;
  min?: number;
  max?: number;
  step?: number;
  description?: string;
}

export const InputField: React.FC<InputFieldProps> = ({
  label,
  value,
  onChange,
  unit,
  min,
  max,
  step = 0.01,
  description,
}) => {
  return (
    <div className="space-y-2">
      <div className="flex justify-between items-start">
        <label className="text-sm font-semibold text-slate-300">{label}</label>
        <span className="text-xs text-slate-400">{unit}</span>
      </div>

      <input
        type="number"
        value={value}
        onChange={(e) => onChange(parseFloat(e.target.value) || 0)}
        min={min}
        max={max}
        step={step}
        className="w-full bg-slate-700 border border-slate-600 rounded px-3 py-2 text-white focus:outline-none focus:border-sky-500 focus:ring-1 focus:ring-sky-500"
      />

      {description && (
        <p className="text-xs text-slate-400 italic">{description}</p>
      )}
    </div>
  );
};

/**
 * Range slider component
 */
interface SliderFieldProps {
  label: string;
  value: number;
  onChange: (value: number) => void;
  unit: string;
  min: number;
  max: number;
  step?: number;
}

export const SliderField: React.FC<SliderFieldProps> = ({
  label,
  value,
  onChange,
  unit,
  min,
  max,
  step = 0.01,
}) => {
  return (
    <div className="space-y-2">
      <div className="flex justify-between">
        <label className="text-sm font-semibold text-slate-300">{label}</label>
        <div className="flex gap-2">
          <span className="text-sm font-mono text-sky-400">{value.toFixed(2)}</span>
          <span className="text-xs text-slate-400">{unit}</span>
        </div>
      </div>

      <input
        type="range"
        value={value}
        onChange={(e) => onChange(parseFloat(e.target.value))}
        min={min}
        max={max}
        step={step}
        className="w-full h-2 bg-slate-700 rounded-lg appearance-none cursor-pointer accent-sky-500"
      />

      <div className="flex justify-between text-xs text-slate-500">
        <span>{min}</span>
        <span>{max}</span>
      </div>
    </div>
  );
};

/**
 * Display field for read-only results
 */
interface DisplayFieldProps {
  label: string;
  value: number | string;
  unit: string;
  precision?: number;
  highlight?: boolean;
}

export const DisplayField: React.FC<DisplayFieldProps> = ({
  label,
  value,
  unit,
  precision = 3,
  highlight = false,
}) => {
  const displayValue =
    typeof value === 'number' ? value.toFixed(precision) : value;

  return (
    <div
      className={`p-3 rounded-lg border-l-4 ${
        highlight
          ? 'bg-sky-900 border-sky-500 text-sky-100'
          : 'bg-slate-700 border-slate-600 text-slate-300'
      }`}
    >
      <div className="flex justify-between items-center">
        <span className="text-sm font-semibold">{label}</span>
        <div className="flex gap-2 items-baseline">
          <span className="font-mono text-lg font-bold">{displayValue}</span>
          <span className="text-xs">{unit}</span>
        </div>
      </div>
    </div>
  );
};
