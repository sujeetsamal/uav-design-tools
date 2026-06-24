/**
 * @file ThrustRequiredChart.tsx
 * @description Interactive thrust required vs velocity chart using Recharts
 */

import React, { useMemo } from 'react';
import {
  Line,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  Legend,
  ResponsiveContainer,
  ReferenceLine,
  ComposedChart,
} from 'recharts';
import { LiftDragResult } from '../../types/aerodynamics';

interface ThrustRequiredChartProps {
  result: LiftDragResult | null;
  minDragVelocity: number;
  maxEnduranceVelocity: number;
  unitSystem: 'metric' | 'imperial';
}

export const ThrustRequiredChart: React.FC<ThrustRequiredChartProps> = ({
  result,
  minDragVelocity,
  maxEnduranceVelocity,
  unitSystem,
}) => {
  const velocityUnit = unitSystem === 'metric' ? 'm/s' : 'knots';
  const thrustUnit = unitSystem === 'metric' ? 'N' : 'lbf';

  const chartData = useMemo(() => {
    if (!result) return [];

    return result.thrustRequired.map((point) => ({
      velocity: parseFloat(point.velocity.toFixed(2)),
      thrust: parseFloat(point.thrust.toFixed(2)),
    }));
  }, [result]);

  if (!result) {
    return (
      <div className="w-full h-96 flex items-center justify-center bg-slate-800 rounded-lg border border-slate-700 text-slate-400">
        <p>Calculate lift/drag analysis to see thrust required curve</p>
      </div>
    );
  }

  return (
    <div className="w-full bg-slate-800 rounded-lg border border-slate-700 p-4">
      <h3 className="text-lg font-bold text-sky-400 mb-4">
        Thrust Required vs Velocity
      </h3>

      <ResponsiveContainer width="100%" height={400}>
        <ComposedChart data={chartData} margin={{ top: 5, right: 30, left: 0, bottom: 50 }}>
          <CartesianGrid strokeDasharray="3 3" stroke="#475569" />
          <XAxis
            dataKey="velocity"
            label={{ value: `Velocity (${velocityUnit})`, position: 'insideBottomRight', offset: -10 }}
            tick={{ fill: '#cbd5e1' }}
          />
          <YAxis
            label={{ value: `Thrust (${thrustUnit})`, angle: -90, position: 'insideLeft' }}
            tick={{ fill: '#cbd5e1' }}
          />
          <Tooltip
            contentStyle={{ backgroundColor: '#1e293b', border: '1px solid #475569' }}
            cursor={{ stroke: '#0ea5e9' }}
            formatter={(value: number) => [value.toFixed(2), '']}
          />
          <Legend />

          <Line
            type="monotone"
            dataKey="thrust"
            stroke="#0ea5e9"
            strokeWidth={2}
            dot={false}
            name="Thrust Required"
            isAnimationActive={true}
          />

          {/* Reference lines for optimal speeds */}
          <ReferenceLine
            x={minDragVelocity}
            stroke="#10b981"
            strokeDasharray="5 5"
            label={{
              value: `V_min_drag: ${minDragVelocity.toFixed(1)}`,
              position: 'top',
              fill: '#10b981',
              fontSize: 11,
            }}
          />

          <ReferenceLine
            x={maxEnduranceVelocity}
            stroke="#f59e0b"
            strokeDasharray="5 5"
            label={{
              value: `V_max_endurance: ${maxEnduranceVelocity.toFixed(1)}`,
              position: 'top',
              fill: '#f59e0b',
              fontSize: 11,
            }}
          />
        </ComposedChart>
      </ResponsiveContainer>

      <div className="mt-4 grid grid-cols-2 gap-3">
        <div className="bg-slate-700 rounded p-3 border-l-4 border-green-500">
          <p className="text-xs text-slate-400">Minimum Drag Velocity</p>
          <p className="text-lg font-mono font-bold text-green-400">
            {minDragVelocity.toFixed(2)} {velocityUnit}
          </p>
        </div>
        <div className="bg-slate-700 rounded p-3 border-l-4 border-amber-500">
          <p className="text-xs text-slate-400">Max Endurance Velocity</p>
          <p className="text-lg font-mono font-bold text-amber-400">
            {maxEnduranceVelocity.toFixed(2)} {velocityUnit}
          </p>
        </div>
      </div>
    </div>
  );
};
