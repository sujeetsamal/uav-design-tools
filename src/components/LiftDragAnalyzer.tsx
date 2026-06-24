/**
 * @file LiftDragAnalyzer.tsx
 * @description Advanced Lift & Drag analysis tool with 3D parametric visualization
 * Left control panel + Right 3D viewport with real-time geometry morphing
 */

import React from 'react';
import { useAeroStore, selectLiftDragState } from '../store/useAeroStore';
import { UnitConverter } from '../lib/units';
import { ControlPanel } from './common/ControlPanel';
import { DualBindControl } from './common/DualBindControl';
import { DisplayField } from './common/ControlPanel';
import { ThrustRequiredChart } from './charts/ThrustRequiredChart';
import { ParametricUAVModel } from './charts/ParametricUAVModel';
import { AerospaceTelemetryHUD } from './common/AerospaceTelemetryHUD';

export const LiftDragAnalyzer: React.FC = () => {
  const state = useAeroStore(selectLiftDragState);
  const unitSystem = useAeroStore((s) => s.unitSystem);
  const [showCanvas, setShowCanvas] = React.useState(false);

  const units = UnitConverter.getUnits(unitSystem);

  const handleParameterChange = (key: string, value: number) => {
    state.update({ [key]: value } as any);
  };

  return (
    <div className="space-y-6 p-4">
      <ControlPanel title="Wing Geometry" onCalculate={state.calculate}>
        <div className="space-y-3">
          <DualBindControl
            label="Wing Area"
            value={state.params.wingArea}
            onChange={(v) => handleParameterChange('wingArea', v)}
            unit={units.area}
            min={0.1}
            max={5}
            step={0.01}
          />
          <DualBindControl
            label="Aspect Ratio"
            value={state.params.aspectRatio}
            onChange={(v) => handleParameterChange('aspectRatio', v)}
            unit="dimensionless"
            min={1}
            max={25}
            step={0.1}
          />
          <DualBindControl
            label="Taper Ratio"
            value={state.params.taperRatio}
            onChange={(v) => handleParameterChange('taperRatio', v)}
            unit="dimensionless"
            min={0.1}
            max={1}
            step={0.05}
          />
          <DualBindControl
            label="Sweep Angle"
            value={state.params.sweepAngle}
            onChange={(v) => handleParameterChange('sweepAngle', v)}
            unit="degrees"
            min={-45}
            max={45}
            step={1}
          />
        </div>
      </ControlPanel>

      <ControlPanel title="Aerodynamic Coefficients">
        <div className="space-y-3">
          <DualBindControl
            label="CL (Current)"
            value={state.params.cl}
            onChange={(v) => handleParameterChange('cl', v)}
            unit="dimensionless"
            min={state.params.clMin}
            max={state.params.clMax}
            step={0.05}
          />
          <DualBindControl
            label="CL Max (Stall)"
            value={state.params.clMax}
            onChange={(v) => handleParameterChange('clMax', v)}
            unit="dimensionless"
            min={0.5}
            max={3}
            step={0.05}
          />
          <DualBindControl
            label="CD0 (Zero-Lift)"
            value={state.params.cd0}
            onChange={(v) => handleParameterChange('cd0', v)}
            unit="dimensionless"
            min={0.01}
            max={0.5}
            step={0.01}
          />
          <DualBindControl
            label="Oswald Efficiency (e)"
            value={state.params.oswaldEfficiency}
            onChange={(v) => handleParameterChange('oswaldEfficiency', v)}
            unit="dimensionless"
            min={0.5}
            max={1}
            step={0.05}
          />
        </div>
      </ControlPanel>

      <ControlPanel title="Flight Conditions">
        <div className="space-y-3">
          <DualBindControl
            label="Altitude"
            value={state.params.altitude}
            onChange={(v) => handleParameterChange('altitude', v)}
            unit={units.length}
            min={-500}
            max={40000}
            step={100}
          />
          <DualBindControl
            label="Velocity"
            value={state.params.velocity}
            onChange={(v) => handleParameterChange('velocity', v)}
            unit={units.velocity}
            min={0.1}
            max={100}
            step={0.5}
          />
          <DualBindControl
            label="Weight"
            value={state.params.weight}
            onChange={(v) => handleParameterChange('weight', v)}
            unit={units.force}
            min={0.1}
            max={100}
            step={0.1}
          />
        </div>
      </ControlPanel>

      {/* Results Panel */}
      {state.result && (
        <ControlPanel title="Analysis Results">
          <DisplayField
            label="Lift Force"
            value={state.result.lift}
            unit={units.force}
            highlight
          />
          <DisplayField
            label="Drag Force"
            value={state.result.drag}
            unit={units.force}
          />
          <DisplayField
            label="L/D Ratio"
            value={state.result.liftToDragRatio}
            unit="dimensionless"
            highlight
          />
          <DisplayField
            label="Min Drag Velocity"
            value={state.result.minDragVelocity}
            unit={units.velocity}
            highlight
          />
        </ControlPanel>
      )}

      {/* Thrust Required Chart */}
      {state.result && (
        <ThrustRequiredChart
          result={state.result}
          minDragVelocity={state.result.minDragVelocity}
          maxEnduranceVelocity={state.result.maxEnduranceVelocity}
          unitSystem={unitSystem}
        />
      )}

      {/* 3D Parametric Visualization (Optional) */}
      {state.result && (
        <div className="mt-8 space-y-4">
          <div className="border-2 border-cyan-500/30 rounded-lg p-4 bg-slate-900/50">
            <div className="flex items-center justify-between mb-4">
              <h3 className="text-lg font-bold text-cyan-400">3D Parametric Wing</h3>
              <button
                onClick={() => setShowCanvas(!showCanvas)}
                className="px-4 py-2 bg-cyan-600 hover:bg-cyan-700 text-white rounded font-semibold transition-colors"
              >
                {showCanvas ? 'Hide' : 'Show'} 3D Model
              </button>
            </div>

            {showCanvas && (
              <div className="rounded-lg overflow-hidden border border-cyan-500/50 bg-slate-950" style={{ height: '600px' }}>
                <ParametricUAVModel
                  params={state.params}
                  result={state.result}
                />
                <AerospaceTelemetryHUD
                  result={state.result}
                  unitSystem={unitSystem}
                  velocity={state.params.velocity}
                  altitude={state.params.altitude}
                />
              </div>
            )}

            {!showCanvas && (
              <div className="bg-slate-800/50 rounded p-6 text-center text-slate-400">
                <p>Click "Show 3D Model" to render real-time parametric wing visualization</p>
                <p className="text-sm mt-2 text-slate-500">Uses WebGL and React Three Fiber</p>
              </div>
            )}
          </div>
        </div>
      )}
    </div>
  );
};
