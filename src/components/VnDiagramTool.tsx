/**
 * @file VnDiagramTool.tsx
 * @description V-n Diagram (Maneuver & Gust Envelope) calculation tool
 */

import React from 'react';
import { useAeroStore, selectVnState } from '../store/useAeroStore';
import { UnitConverter } from '../lib/units';
import { ControlPanel, InputField, SliderField, DisplayField } from './common/ControlPanel';
import { VnDiagramChart } from './charts/VnDiagramChart';

export const VnDiagramTool: React.FC = () => {
  const state = useAeroStore(selectVnState);
  const unitSystem = useAeroStore((s) => s.unitSystem);

  const units = UnitConverter.getUnits(unitSystem);

  const handleParameterChange = (key: string, value: number | number[]) => {
    state.update({ [key]: value } as any);
  };

  return (
    <div className="space-y-6">
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Control Panel */}
        <ControlPanel
          title="V-n Envelope Parameters"
          onCalculate={state.calculate}
        >
          <div className="space-y-4">
            <h4 className="font-semibold text-slate-300 text-sm">
              Aerodynamic Limits
            </h4>
            <InputField
              label="Wing Loading (W/S)"
              value={state.params.wingLoadingWS}
              onChange={(v) => handleParameterChange('wingLoadingWS', v)}
              unit={`${units.force}/${units.area}`}
              min={1}
              step={1}
            />
            <SliderField
              label="CL Max (Positive Stall)"
              value={state.params.clMax}
              onChange={(v) => handleParameterChange('clMax', v)}
              unit="dimensionless"
              min={0.5}
              max={3}
              step={0.05}
            />
            <SliderField
              label="CL Min (Negative Stall)"
              value={Math.abs(state.params.clMin)}
              onChange={(v) => handleParameterChange('clMin', -v)}
              unit="dimensionless"
              min={0.1}
              max={1.5}
              step={0.05}
            />

            <h4 className="font-semibold text-slate-300 text-sm pt-4">
              Structural Limits
            </h4>
            <SliderField
              label="N Max (Positive g-load)"
              value={state.params.nMax}
              onChange={(v) => handleParameterChange('nMax', v)}
              unit="g"
              min={1.5}
              max={9}
              step={0.5}
            />
            <SliderField
              label="N Min (Negative g-load)"
              value={Math.abs(state.params.nMin)}
              onChange={(v) => handleParameterChange('nMin', -v)}
              unit="g"
              min={0.5}
              max={4}
              step={0.5}
            />

            <h4 className="font-semibold text-slate-300 text-sm pt-4">
              Speed Envelope
            </h4>
            <InputField
              label="Maneuvering Speed (VA)"
              value={state.params.maneuvering}
              onChange={(v) => handleParameterChange('maneuvering', v)}
              unit={units.velocity}
              min={1}
              step={0.5}
              description="Best maneuvering speed"
            />
            <InputField
              label="Cruise Speed (VC)"
              value={state.params.cruise}
              onChange={(v) => handleParameterChange('cruise', v)}
              unit={units.velocity}
              min={1}
              step={0.5}
            />
            <InputField
              label="Dive Speed (VD)"
              value={state.params.dive}
              onChange={(v) => handleParameterChange('dive', v)}
              unit={units.velocity}
              min={1}
              step={0.5}
              description="Never exceed speed"
            />

            <h4 className="font-semibold text-slate-300 text-sm pt-4">
              Gust Model Parameters
            </h4>
            <InputField
              label="Lift Curve Slope"
              value={state.params.liftCurveSlope}
              onChange={(v) => handleParameterChange('liftCurveSlope', v)}
              unit="rad⁻¹"
              min={0.01}
              step={0.01}
              description="Typical: 0.08-0.12 rad⁻¹"
            />
            <SliderField
              label="Gust Alleviation Factor (Kg)"
              value={state.params.gustAlleviationFactor}
              onChange={(v) => handleParameterChange('gustAlleviationFactor', v)}
              unit="dimensionless"
              min={0.3}
              max={1}
              step={0.05}
            />

            <h4 className="font-semibold text-slate-300 text-sm pt-4">
              Atmosphere
            </h4>
            <InputField
              label="Altitude"
              value={state.params.altitude}
              onChange={(v) => handleParameterChange('altitude', v)}
              unit={units.length}
              min={-500}
              max={40000}
              step={100}
            />
            <InputField
              label="Temperature"
              value={state.params.temperature}
              onChange={(v) => handleParameterChange('temperature', v)}
              unit={units.temperature}
              min={173}
              max={373}
              step={1}
            />
          </div>
        </ControlPanel>

        {/* Results */}
        <div className="space-y-4">
          {state.result && (
            <>
              <ControlPanel title="Design Points">
                <div className="space-y-3">
                  <DisplayField
                    label="Stall Speed (VS)"
                    value={state.result.designPoints.vs.v}
                    unit={units.velocity}
                    precision={2}
                  />
                  <DisplayField
                    label="Maneuvering Speed (VA)"
                    value={state.result.designPoints.va.v}
                    unit={units.velocity}
                    precision={2}
                    highlight
                  />
                  <DisplayField
                    label="Cruise Speed (VC)"
                    value={state.result.designPoints.vc.v}
                    unit={units.velocity}
                    precision={2}
                  />
                  <DisplayField
                    label="Dive Speed (VD)"
                    value={state.result.designPoints.vd.v}
                    unit={units.velocity}
                    precision={2}
                  />
                  <DisplayField
                    label="Corner Speed (VA)"
                    value={state.result.cornerSpeed}
                    unit={units.velocity}
                    precision={2}
                    highlight
                  />
                </div>
              </ControlPanel>

              <ControlPanel title="Safety Analysis">
                <DisplayField
                  label="Safety Margin"
                  value={state.result.safetyMargin}
                  unit="%"
                  precision={1}
                  highlight={state.result.safetyMargin > 15}
                />
                <p className="text-xs text-slate-400 pt-2">
                  {state.result.safetyMargin > 15
                    ? '✓ Adequate safety margin'
                    : '⚠ Check structural limits'}
                </p>
              </ControlPanel>
            </>
          )}
        </div>
      </div>

      {/* V-n Diagram Chart */}
      {state.result && (
        <VnDiagramChart result={state.result} unitSystem={unitSystem} />
      )}
    </div>
  );
};
