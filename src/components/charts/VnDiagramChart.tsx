/**
 * @file VnDiagramChart.tsx
 * @description Interactive V-n diagram visualization using Recharts
 */

import React, { useMemo } from 'react';
import {
  ComposedChart,
  Line,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  Legend,
  ResponsiveContainer,
  ReferenceLine,
} from 'recharts';
import { VnDiagramResult } from '../../types/aerodynamics';

interface VnDiagramChartProps {
  result: VnDiagramResult | null;
  unitSystem: 'metric' | 'imperial';
}

export const VnDiagramChart: React.FC<VnDiagramChartProps> = ({
  result,
  unitSystem,
}) => {
  const velocityUnit = unitSystem === 'metric' ? 'm/s' : 'knots';

  const chartData = useMemo(() => {
    if (!result) return [];

    // Merge all curves into a single dataset
    const data: any[] = [];

    // Positive stall curve
    result.stallCurvePositive.forEach((point, idx) => {
      data.push({
        velocity: point.velocity,
        stallPositive: point.loadFactor,
        key: `pos-${idx}`,
      });
    });

    // Negative stall curve
    result.stallCurveNegative.forEach((point) => {
      const existing = data.find((d) => Math.abs(d.velocity - point.velocity) < 0.1);
      if (existing) {
        existing.stallNegative = point.loadFactor;
      } else {
        data.push({
          velocity: point.velocity,
          stallNegative: point.loadFactor,
        });
      }
    });

    // Gust envelope
    result.gustEnvelope.forEach((point) => {
      const existing = data.find((d) => Math.abs(d.velocity - point.velocity) < 0.1);
      if (existing) {
        existing.gust = point.loadFactor;
      } else {
        data.push({
          velocity: point.velocity,
          gust: point.loadFactor,
        });
      }
    });

    return data.sort((a, b) => a.velocity - b.velocity);
  }, [result]);

  if (!result) {
    return (
      <div className="w-full h-96 flex items-center justify-center bg-slate-800 rounded-lg border border-slate-700 text-slate-400">
        <p>Calculate V-n diagram to see envelope</p>
      </div>
    );
  }

  return (
    <div className="w-full bg-slate-800 rounded-lg border border-slate-700 p-4 space-y-4">
      <h3 className="text-lg font-bold text-sky-400">V-n Diagram (Maneuver & Gust Envelope)</h3>

      <ResponsiveContainer width="100%" height={450}>
        <ComposedChart data={chartData} margin={{ top: 5, right: 30, left: 0, bottom: 50 }}>
          <CartesianGrid strokeDasharray="3 3" stroke="#475569" />
          <XAxis
            dataKey="velocity"
            label={{
              value: `Velocity (${velocityUnit})`,
              position: 'insideBottomRight',
              offset: -10,
            }}
            tick={{ fill: '#cbd5e1' }}
          />
          <YAxis
            label={{ value: 'Load Factor (g)', angle: -90, position: 'insideLeft' }}
            tick={{ fill: '#cbd5e1' }}
          />
          <Tooltip
            contentStyle={{ backgroundColor: '#1e293b', border: '1px solid #475569' }}
            cursor={{ stroke: '#0ea5e9' }}
          />
          <Legend />

          {/* Stall curves */}
          <Line
            type="monotone"
            dataKey="stallPositive"
            stroke="#ef4444"
            strokeWidth={2.5}
            dot={false}
            name="Positive Stall Curve"
            connectNulls={true}
          />
          <Line
            type="monotone"
            dataKey="stallNegative"
            stroke="#8b5cf6"
            strokeWidth={2.5}
            dot={false}
            name="Negative Stall Curve"
            connectNulls={true}
          />

          {/* Gust envelope */}
          <Line
            type="monotone"
            dataKey="gust"
            stroke="#f59e0b"
            strokeWidth={2}
            strokeDasharray="5 5"
            dot={false}
            name="Gust Envelope"
            connectNulls={true}
          />

          {/* Design point reference lines */}
          <ReferenceLine
            x={result.designPoints.vs.v}
            stroke="#10b981"
            strokeDasharray="3 3"
            label={{
              value: `VS: ${result.designPoints.vs.v.toFixed(1)}`,
              position: 'top',
              fill: '#10b981',
              fontSize: 10,
            }}
          />
          <ReferenceLine
            x={result.designPoints.va.v}
            stroke="#3b82f6"
            strokeDasharray="3 3"
            label={{
              value: `VA: ${result.designPoints.va.v.toFixed(1)}`,
              position: 'top',
              fill: '#3b82f6',
              fontSize: 10,
            }}
          />
          <ReferenceLine
            x={result.designPoints.vc.v}
            stroke="#ec4899"
            strokeDasharray="3 3"
            label={{
              value: `VC: ${result.designPoints.vc.v.toFixed(1)}`,
              position: 'top',
              fill: '#ec4899',
              fontSize: 10,
            }}
          />
          <ReferenceLine
            x={result.designPoints.vd.v}
            stroke="#f97316"
            strokeDasharray="3 3"
            label={{
              value: `VD: ${result.designPoints.vd.v.toFixed(1)}`,
              position: 'top',
              fill: '#f97316',
              fontSize: 10,
            }}
          />

          {/* Horizontal reference lines for g-loads */}
          <ReferenceLine y={0} stroke="#64748b" strokeWidth={1} />
        </ComposedChart>
      </ResponsiveContainer>

      <div className="grid grid-cols-2 md:grid-cols-4 gap-2">
        {[
          { label: 'VS (Stall)', value: result.designPoints.vs.v, color: 'green' },
          { label: 'VA (Maneuvering)', value: result.designPoints.va.v, color: 'blue' },
          { label: 'VC (Cruise)', value: result.designPoints.vc.v, color: 'pink' },
          { label: 'VD (Dive)', value: result.designPoints.vd.v, color: 'orange' },
        ].map((point) => (
          <div
            key={point.label}
            className={`bg-slate-700 rounded p-2 border-l-4 border-${point.color}-500`}
          >
            <p className="text-xs text-slate-400">{point.label}</p>
            <p className={`text-base font-mono font-bold text-${point.color}-400`}>
              {point.value.toFixed(1)} {velocityUnit}
            </p>
          </div>
        ))}
      </div>

      <div className="bg-slate-700 rounded p-3 border-l-4 border-sky-500">
        <p className="text-xs text-slate-400">Safety Margin</p>
        <p className="text-lg font-mono font-bold text-sky-400">
          {result.safetyMargin.toFixed(1)}%
        </p>
      </div>
    </div>
  );
};
