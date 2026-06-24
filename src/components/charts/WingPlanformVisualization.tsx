/**
 * @file WingPlanformVisualization.tsx
 * @description SVG-based wing planform visualization with real-time morphing
 */

import React from 'react';
import { PlanformResult } from '../../types/aerodynamics';

interface WingPlanformVisualizationProps {
  result: PlanformResult | null;
}

export const WingPlanformVisualization: React.FC<WingPlanformVisualizationProps> = ({
  result,
}) => {
  if (!result) {
    return (
      <div className="w-full h-96 flex items-center justify-center bg-slate-800 rounded-lg border border-slate-700 text-slate-400">
        <p>Calculate planform sizing to see wing visualization</p>
      </div>
    );
  }

  return (
    <div className="w-full bg-slate-800 rounded-lg border border-slate-700 p-6 space-y-4">
      <h3 className="text-lg font-bold text-sky-400">Wing Planform Visualization</h3>

      <div className="flex flex-col lg:flex-row gap-6">
        {/* SVG Visualization */}
        <div className="flex-1 flex items-center justify-center bg-slate-900 rounded border border-slate-700 p-4 min-h-64">
          <svg
            viewBox="0 0 400 400"
            className="w-full h-full max-w-sm"
            style={{ aspectRatio: '1/1' }}
          >
            {/* Grid background */}
            <defs>
              <pattern
                id="grid"
                width="20"
                height="20"
                patternUnits="userSpaceOnUse"
              >
                <path
                  d="M 20 0 L 0 0 0 20"
                  fill="none"
                  stroke="#475569"
                  strokeWidth="0.5"
                />
              </pattern>
            </defs>
            <rect width="400" height="400" fill="url(#grid)" />

            {/* Wing planform */}
            <g transform="translate(200, 200)">
              {/* Starboard wing */}
              <path
                d={`${result.svgPath}`}
                fill="#0ea5e9"
                fillOpacity="0.3"
                stroke="#0ea5e9"
                strokeWidth="2"
              />

              {/* Chord lines */}
              <line
                x1="-50"
                y1="0"
                x2="50"
                y2="0"
                stroke="#64748b"
                strokeWidth="1"
                strokeDasharray="2 2"
              />

              {/* Center reference */}
              <circle cx="0" cy="0" r="2" fill="#f59e0b" />
            </g>

            {/* Axes labels */}
            <text x="10" y="20" className="text-xs fill-slate-400">
              Span
            </text>
            <text x="10" y="360" className="text-xs fill-slate-400">
              Chord
            </text>
          </svg>
        </div>

        {/* Specifications */}
        <div className="flex-1 space-y-3">
          <div className="bg-slate-700 rounded p-3 border-l-4 border-sky-500">
            <p className="text-xs text-slate-400">Wing Area</p>
            <p className="text-xl font-mono font-bold text-sky-400">
              {result.wingArea.toFixed(3)} m²
            </p>
          </div>

          <div className="bg-slate-700 rounded p-3 border-l-4 border-sky-500">
            <p className="text-xs text-slate-400">Wingspan</p>
            <p className="text-xl font-mono font-bold text-sky-400">
              {result.wingspan.toFixed(3)} m
            </p>
          </div>

          <div className="bg-slate-700 rounded p-3 border-l-4 border-sky-500">
            <p className="text-xs text-slate-400">Mean Aerodynamic Chord</p>
            <p className="text-xl font-mono font-bold text-sky-400">
              {result.meanAerodynamicChord.toFixed(3)} m
            </p>
          </div>

          <div className="bg-slate-700 rounded p-3 border-l-4 border-sky-500">
            <p className="text-xs text-slate-400">Root Chord</p>
            <p className="text-xl font-mono font-bold text-sky-400">
              {result.rootChord.toFixed(3)} m
            </p>
          </div>

          <div className="bg-slate-700 rounded p-3 border-l-4 border-sky-500">
            <p className="text-xs text-slate-400">Tip Chord</p>
            <p className="text-xl font-mono font-bold text-sky-400">
              {result.tipChord.toFixed(3)} m
            </p>
          </div>
        </div>
      </div>
    </div>
  );
};
