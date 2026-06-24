/**
 * @file csv-export.ts
 * @description CSV export utilities for aerodynamic calculations
 */

import {
  LiftDragResult,
  VnDiagramResult,
  PlanformResult,
  LiftDragParams,
  VnDiagramParams,
  PlanformParams,
  UnitSystem,
} from '../types/aerodynamics';
import { UnitConverter } from './units';

/**
 * Export lift/drag analysis to CSV
 */
export function exportLiftDragToCsv(
  params: LiftDragParams,
  result: LiftDragResult,
  unitSystem: UnitSystem = 'metric'
): string {
  const units = UnitConverter.getUnits(unitSystem);
  const wingLoadingUnit = `${units.force}/${units.area}`;
  let csv = 'Lift & Drag Analysis Export\n';
  csv += `Generated: ${new Date().toISOString()}\n\n`;

  // Parameters
  csv += 'Parameters\n';
  csv += `Wing Area (${units.area}),${params.wingArea}\n`;
  csv += `Aspect Ratio,${params.aspectRatio}\n`;
  csv += `Taper Ratio,${params.taperRatio}\n`;
  csv += `Sweep Angle (°),${params.sweepAngle}\n`;
  csv += `CL Max,${params.clMax}\n`;
  csv += `CL Min,${params.clMin}\n`;
  csv += `CD0,${params.cd0}\n`;
  csv += `Oswald Efficiency,${params.oswaldEfficiency}\n`;
  csv += `Altitude (${units.length}),${params.altitude}\n`;
  csv += `Temperature (${units.temperature}),${params.temperature}\n`;
  csv += `Velocity (${units.velocity}),${params.velocity}\n`;
  csv += `Weight (${units.force}),${params.weight}\n`;
  csv += `Wing Loading (${wingLoadingUnit}),${params.weightPerUnitArea}\n\n`;

  // Results
  csv += 'Results\n';
  csv += `Lift (${units.force}),${result.lift}\n`;
  csv += `Drag (${units.force}),${result.drag}\n`;
  csv += `L/D Ratio,${result.liftToDragRatio}\n`;
  csv += `Dynamic Pressure (${units.pressure}),${result.dynamicPressure}\n`;
  csv += `Min Drag Velocity (${units.velocity}),${result.minDragVelocity}\n`;
  csv += `Max Endurance Velocity (${units.velocity}),${result.maxEnduranceVelocity}\n\n`;

  // Drag Polar
  csv += 'Drag Polar\n';
  csv += 'CL,CD\n';
  result.dragPolar.forEach((point) => {
    csv += `${point.cl},${point.cd}\n`;
  });

  csv += '\nThrust Required Curve\n';
  csv += `Velocity (${units.velocity}),Thrust (${units.force})\n`;
  result.thrustRequired.forEach((point) => {
    csv += `${point.velocity},${point.thrust}\n`;
  });

  return csv;
}

/**
 * Export V-n diagram to CSV
 */
export function exportVnDiagramToCsv(
  params: VnDiagramParams,
  result: VnDiagramResult,
  unitSystem: UnitSystem = 'metric'
): string {
  const units = UnitConverter.getUnits(unitSystem);
  const wingLoadingUnit = `${units.force}/${units.area}`;
  let csv = 'V-n Diagram Export\n';
  csv += `Generated: ${new Date().toISOString()}\n\n`;

  // Parameters
  csv += 'Parameters\n';
  csv += `Wing Loading (${wingLoadingUnit}),${params.wingLoadingWS}\n`;
  csv += `CL Max,${params.clMax}\n`;
  csv += `CL Min,${params.clMin}\n`;
  csv += `N Max (g),${params.nMax}\n`;
  csv += `N Min (g),${params.nMin}\n`;
  csv += `Maneuvering Speed (${units.velocity}),${params.maneuvering}\n`;
  csv += `Cruise Speed (${units.velocity}),${params.cruise}\n`;
  csv += `Dive Speed (${units.velocity}),${params.dive}\n`;
  csv += `Gust Intensities (${units.velocity}),${params.gustIntensities.join('/')}\n`;
  csv += `Gust Alleviation Factor,${params.gustAlleviationFactor}\n\n`;

  // Design Points
  csv += 'Design Points\n';
  csv += `VS (Stall),${result.designPoints.vs.v},${result.designPoints.vs.n}\n`;
  csv += `VA (Maneuvering),${result.designPoints.va.v},${result.designPoints.va.n}\n`;
  csv += `VC (Cruise),${result.designPoints.vc.v},${result.designPoints.vc.n}\n`;
  csv += `VD (Dive),${result.designPoints.vd.v},${result.designPoints.vd.n}\n`;
  csv += `Corner Speed,${result.cornerSpeed}\n`;
  csv += `Safety Margin,${result.safetyMargin}\n\n`;

  // Envelope curves
  csv += 'Positive Stall Curve\n';
  csv += `Velocity (${units.velocity}),Load Factor (g)\n`;
  result.stallCurvePositive.forEach((point) => {
    csv += `${point.velocity},${point.loadFactor}\n`;
  });

  csv += '\nNegative Stall Curve\n';
  csv += `Velocity (${units.velocity}),Load Factor (g)\n`;
  result.stallCurveNegative.forEach((point) => {
    csv += `${point.velocity},${point.loadFactor}\n`;
  });

  csv += '\nGust Envelope\n';
  csv += `Velocity (${units.velocity}),Load Factor (g)\n`;
  result.gustEnvelope.forEach((point) => {
    csv += `${point.velocity},${point.loadFactor}\n`;
  });

  return csv;
}

/**
 * Export planform sizing to CSV
 */
export function exportPlanformToCsv(
  params: PlanformParams,
  result: PlanformResult,
  unitSystem: UnitSystem = 'metric'
): string {
  const units = UnitConverter.getUnits(unitSystem);
  const wingLoadingUnit = `${units.force}/${units.area}`;
  let csv = 'Planform Sizing Export\n';
  csv += `Generated: ${new Date().toISOString()}\n\n`;

  // Parameters
  csv += 'Parameters\n';
  csv += `Weight (${units.force}),${params.weight}\n`;
  csv += `Wing Loading (${wingLoadingUnit}),${params.weightPerUnitArea}\n`;
  csv += `Aspect Ratio,${params.aspectRatio}\n`;
  csv += `Taper Ratio,${params.taperRatio}\n`;
  csv += `Sweep Angle (°),${params.sweepAngle}\n\n`;

  // Results
  csv += 'Results\n';
  csv += `Wing Area (${units.area}),${result.wingArea}\n`;
  csv += `Wingspan (${units.length}),${result.wingspan}\n`;
  csv += `Mean Aerodynamic Chord (${units.length}),${result.meanAerodynamicChord}\n`;
  csv += `Root Chord (${units.length}),${result.rootChord}\n`;
  csv += `Tip Chord (${units.length}),${result.tipChord}\n`;

  return csv;
}

/**
 * Format data for JSON export (includes all three tools)
 */
export function createJsonExport(data: {
  liftDrag?: { params: LiftDragParams; result: LiftDragResult };
  vnDiagram?: { params: VnDiagramParams; result: VnDiagramResult };
  planform?: { params: PlanformParams; result: PlanformResult };
}): string {
  return JSON.stringify(
    {
      exportDate: new Date().toISOString(),
      ...data,
    },
    null,
    2
  );
}
