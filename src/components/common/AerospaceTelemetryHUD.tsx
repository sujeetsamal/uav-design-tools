/**
 * @file AerospaceTelemetryHUD.tsx
 * @description Aerospace-grade HUD overlay for real-time metrics
 * Displays key aerodynamic parameters in telemetry-style readouts
 */

import React from 'react';
import { LiftDragResult } from '../../types/aerodynamics';

interface AerospaceTelemetryHUDProps {
  result: LiftDragResult | null;
  unitSystem: 'metric' | 'imperial';
  velocity: number;
  altitude: number;
}

export const AerospaceTelemetryHUD: React.FC<AerospaceTelemetryHUDProps> = ({
  result,
  unitSystem,
  velocity,
  altitude,
}) => {
  const velocityUnit = unitSystem === 'metric' ? 'm/s' : 'kt';
  const altitudeUnit = unitSystem === 'metric' ? 'm' : 'ft';
  const forceUnit = unitSystem === 'metric' ? 'N' : 'lbf';

  return (
    <div className="fixed top-4 right-4 z-10 font-mono text-xs tracking-wider">
      {/* Primary Flight Display */}
      <div className="mb-4 bg-slate-950 border-2 border-cyan-500 rounded p-3 shadow-lg shadow-cyan-500/20">
        <div className="text-cyan-400 font-bold mb-2 text-xs uppercase tracking-widest">
          Primary Flight Data
        </div>
        <div className="space-y-1 text-slate-300">
          <div className="flex justify-between gap-6">
            <span>ALT</span>
            <span className="text-amber-400 font-bold">{altitude.toFixed(0)} {altitudeUnit}</span>
          </div>
          <div className="flex justify-between gap-6">
            <span>VEL</span>
            <span className="text-amber-400 font-bold">{velocity.toFixed(1)} {velocityUnit}</span>
          </div>
        </div>
      </div>

      {/* Aerodynamic Parameters */}
      {result && (
        <div className="bg-slate-950 border-2 border-cyan-500 rounded p-3 shadow-lg shadow-cyan-500/20">
          <div className="text-cyan-400 font-bold mb-2 text-xs uppercase tracking-widest">
            Aero Data
          </div>
          <div className="space-y-1 text-slate-300">
            <div className="flex justify-between gap-6">
              <span>L/D MAX</span>
              <span className="text-green-400 font-bold">
                {result.liftToDragRatio.toFixed(2)}
              </span>
            </div>
            <div className="flex justify-between gap-6">
              <span>LIFT</span>
              <span className="text-green-400 font-bold">
                {result.lift.toFixed(1)} {forceUnit}
              </span>
            </div>
            <div className="flex justify-between gap-6">
              <span>DRAG</span>
              <span className="text-red-400 font-bold">
                {result.drag.toFixed(1)} {forceUnit}
              </span>
            </div>
            <div className="flex justify-between gap-6">
              <span>VMIN</span>
              <span className="text-blue-400 font-bold">
                {result.minDragVelocity.toFixed(1)} {velocityUnit}
              </span>
            </div>
          </div>
        </div>
      )}

      {/* Status Indicator */}
      <div className="mt-4 flex items-center gap-2">
        <div className="w-2 h-2 bg-green-500 rounded-full animate-pulse" />
        <span className="text-cyan-400 text-xs">SYSTEM ACTIVE</span>
      </div>
    </div>
  );
};
