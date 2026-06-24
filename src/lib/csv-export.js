/**
 * @file csv-export.ts
 * @description CSV export utilities for aerodynamic calculations
 */
/**
 * Export lift/drag analysis to CSV
 */
export function exportLiftDragToCsv(params, result) {
    let csv = 'Lift & Drag Analysis Export\n';
    csv += `Generated: ${new Date().toISOString()}\n\n`;
    // Parameters
    csv += 'Parameters\n';
    csv += `Wing Area (m²),${params.wingArea}\n`;
    csv += `Aspect Ratio,${params.aspectRatio}\n`;
    csv += `Taper Ratio,${params.taperRatio}\n`;
    csv += `Sweep Angle (°),${params.sweepAngle}\n`;
    csv += `CL Max,${params.clMax}\n`;
    csv += `CL Min,${params.clMin}\n`;
    csv += `CD0,${params.cd0}\n`;
    csv += `Oswald Efficiency,${params.oswaldEfficiency}\n`;
    csv += `Altitude (m),${params.altitude}\n`;
    csv += `Temperature (K),${params.temperature}\n`;
    csv += `Velocity (m/s),${params.velocity}\n`;
    csv += `Weight (kg),${params.weight}\n`;
    csv += `Wing Loading (kg/m²),${params.weightPerUnitArea}\n\n`;
    // Results
    csv += 'Results\n';
    csv += `Lift (N),${result.lift}\n`;
    csv += `Drag (N),${result.drag}\n`;
    csv += `L/D Ratio,${result.liftToDragRatio}\n`;
    csv += `Dynamic Pressure (Pa),${result.dynamicPressure}\n`;
    csv += `Min Drag Velocity (m/s),${result.minDragVelocity}\n`;
    csv += `Max Endurance Velocity (m/s),${result.maxEnduranceVelocity}\n\n`;
    // Drag Polar
    csv += 'Drag Polar\n';
    csv += 'CL,CD\n';
    result.dragPolar.forEach((point) => {
        csv += `${point.cl},${point.cd}\n`;
    });
    csv += '\nThrust Required Curve\n';
    csv += 'Velocity (m/s),Thrust (N)\n';
    result.thrustRequired.forEach((point) => {
        csv += `${point.velocity},${point.thrust}\n`;
    });
    return csv;
}
/**
 * Export V-n diagram to CSV
 */
export function exportVnDiagramToCsv(params, result) {
    let csv = 'V-n Diagram Export\n';
    csv += `Generated: ${new Date().toISOString()}\n\n`;
    // Parameters
    csv += 'Parameters\n';
    csv += `Wing Loading (kg/m²),${params.wingLoadingWS}\n`;
    csv += `CL Max,${params.clMax}\n`;
    csv += `CL Min,${params.clMin}\n`;
    csv += `N Max (g),${params.nMax}\n`;
    csv += `N Min (g),${params.nMin}\n`;
    csv += `Maneuvering Speed (m/s),${params.maneuvering}\n`;
    csv += `Cruise Speed (m/s),${params.cruise}\n`;
    csv += `Dive Speed (m/s),${params.dive}\n`;
    csv += `Gust Intensities,${params.gustIntensities.join('/')}\n`;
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
    csv += 'Velocity (m/s),Load Factor (g)\n';
    result.stallCurvePositive.forEach((point) => {
        csv += `${point.velocity},${point.loadFactor}\n`;
    });
    csv += '\nNegative Stall Curve\n';
    csv += 'Velocity (m/s),Load Factor (g)\n';
    result.stallCurveNegative.forEach((point) => {
        csv += `${point.velocity},${point.loadFactor}\n`;
    });
    csv += '\nGust Envelope\n';
    csv += 'Velocity (m/s),Load Factor (g)\n';
    result.gustEnvelope.forEach((point) => {
        csv += `${point.velocity},${point.loadFactor}\n`;
    });
    return csv;
}
/**
 * Export planform sizing to CSV
 */
export function exportPlanformToCsv(params, result) {
    let csv = 'Planform Sizing Export\n';
    csv += `Generated: ${new Date().toISOString()}\n\n`;
    // Parameters
    csv += 'Parameters\n';
    csv += `Weight (kg),${params.weight}\n`;
    csv += `Wing Loading (kg/m²),${params.weightPerUnitArea}\n`;
    csv += `Aspect Ratio,${params.aspectRatio}\n`;
    csv += `Taper Ratio,${params.taperRatio}\n`;
    csv += `Sweep Angle (°),${params.sweepAngle}\n\n`;
    // Results
    csv += 'Results\n';
    csv += `Wing Area (m²),${result.wingArea}\n`;
    csv += `Wingspan (m),${result.wingspan}\n`;
    csv += `Mean Aerodynamic Chord (m),${result.meanAerodynamicChord}\n`;
    csv += `Root Chord (m),${result.rootChord}\n`;
    csv += `Tip Chord (m),${result.tipChord}\n`;
    return csv;
}
/**
 * Format data for JSON export (includes all three tools)
 */
export function createJsonExport(data) {
    return JSON.stringify({
        exportDate: new Date().toISOString(),
        ...data,
    }, null, 2);
}
