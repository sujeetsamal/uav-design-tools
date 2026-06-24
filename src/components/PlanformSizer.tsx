/**
 * @file PlanformSizer.tsx
 * @description Planform Sizing & Wing Area Estimator tool
 */

import React from 'react';
import { useAeroStore, selectPlanformState } from '../store/useAeroStore';
import { UnitConverter } from '../lib/units';
import { ControlPanel, InputField, SliderField, DisplayField } from './common/ControlPanel';
import { WingPlanformVisualization } from './charts/WingPlanformVisualization';

export const PlanformSizer: React.FC = () => {
  const state = useAeroStore(selectPlanformState);
  const unitSystem = useAeroStore((s) => s.unitSystem);

  const units = UnitConverter.getUnits(unitSystem);

  const handleParameterChange = (key: string, value: number) => {
    state.update({ [key]: value } as any);
  };

  return (
    <div className="space-y-6">
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Control Panel */}
        <ControlPanel title="Planform Sizing Parameters" onCalculate={state.calculate}>
          <div className="space-y-4">
            <h4 className="font-semibold text-slate-300 text-sm">
              Aircraft Parameters
            </h4>
            <InputField
              label="Total Weight (Empty + Payload)"
              value={state.params.weight}
              onChange={(v) => handleParameterChange('weight', v)}
              unit={units.force}
              min={0.1}
              step={0.1}
            />
            <InputField
              label="Target Wing Loading (W/S)"
              value={state.params.weightPerUnitArea}
              onChange={(v) => handleParameterChange('weightPerUnitArea', v)}
              unit={`${units.force}/${units.area}`}
              min={1}
              step={1}
              description="Lower W/S = slower, easier to control"
            />

            <h4 className="font-semibold text-slate-300 text-sm pt-4">
              Wing Geometry
            </h4>
            <SliderField
              label="Aspect Ratio (AR)"
              value={state.params.aspectRatio}
              onChange={(v) => handleParameterChange('aspectRatio', v)}
              unit="dimensionless"
              min={1}
              max={25}
              step={0.5}
            />
            <SliderField
              label="Taper Ratio (λ)"
              value={state.params.taperRatio}
              onChange={(v) => handleParameterChange('taperRatio', v)}
              unit="c_tip / c_root"
              min={0.1}
              max={1}
              step={0.05}
            />
            <SliderField
              label="Sweep Angle (Λ)"
              value={state.params.sweepAngle}
              onChange={(v) => handleParameterChange('sweepAngle', v)}
              unit="degrees"
              min={-45}
              max={45}
              step={1}
            />
          </div>
        </ControlPanel>

        {/* Results */}
        <div className="space-y-4">
          {state.result && (
            <>
              <ControlPanel title="Calculated Dimensions">
                <DisplayField
                  label="Required Wing Area"
                  value={state.result.wingArea}
                  unit={units.area}
                  precision={4}
                  highlight
                />
                <DisplayField
                  label="Wingspan"
                  value={state.result.wingspan}
                  unit={units.length}
                  precision={3}
                  highlight
                />
                <DisplayField
                  label="Mean Aerodynamic Chord (MAC)"
                  value={state.result.meanAerodynamicChord}
                  unit={units.length}
                  precision={3}
                />
              </ControlPanel>

              <ControlPanel title="Chord Dimensions">
                <DisplayField
                  label="Root Chord (c_root)"
                  value={state.result.rootChord}
                  unit={units.length}
                  precision={3}
                  highlight
                />
                <DisplayField
                  label="Tip Chord (c_tip)"
                  value={state.result.tipChord}
                  unit={units.length}
                  precision={3}
                  highlight
                />
                <div className="text-xs text-slate-400 p-3 bg-slate-700 rounded">
                  <p>
                    Taper Ratio (λ) ={' '}
                    <span className="font-mono">
                      {(state.result.tipChord / state.result.rootChord).toFixed(3)}
                    </span>
                  </p>
                </div>
              </ControlPanel>
            </>
          )}
        </div>
      </div>

      {/* Wing Planform Visualization */}
      {state.result && (
        <WingPlanformVisualization result={state.result} />
      )}
    </div>
  );
};
