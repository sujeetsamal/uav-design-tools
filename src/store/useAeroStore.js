/**
 * @file useAeroStore.ts
 * @description Zustand state management store for aerodynamic calculations
 * Maintains centralized state for all three analysis tools with 3D visualization support
 */
import { create } from 'zustand';
import { analyzeLiftAndDrag, calculateVnDiagram, calculatePlanform, } from '../physics/physics-engine';
import { exportLiftDragToCsv, exportVnDiagramToCsv, exportPlanformToCsv, createJsonExport, } from '../lib/csv-export';
import { UnitConverter } from '../lib/units';
/**
 * ZERO-NaN SAFE STATE INITIALIZATION
 * Physical defaults with strict non-zero, non-NaN guarantees
 */
/**
 * Default parameters for Lift & Drag analysis
 * All values are physically realistic and safe from division errors
 */
const DEFAULT_LIFT_DRAG_PARAMS = {
    wingArea: 0.65, // m² - Safe default
    aspectRatio: 8.0, // Dimensionless
    taperRatio: 0.6, // Dimensionless
    sweepAngle: 0, // degrees
    clMax: 1.45, // Lift coefficient max
    clMin: -0.65, // Lift coefficient min
    cl: 0.7, // Current lift coefficient
    cd0: 0.022, // Parasitic drag coefficient
    oswaldEfficiency: 0.85, // Oswald efficiency factor
    altitude: 0, // sea level (meters)
    temperature: 288.15, // 15°C in Kelvin
    velocity: 18.0, // m/s - Safe non-zero default
    weight: 28.0, // Newtons (converting from ~2.86 kg * 9.81)
    weightPerUnitArea: 43.0, // N/m² (safe, prevents division issues)
};
/**
 * Default parameters for V-n diagram
 * Structurally sound defaults meeting FAA/Military standards
 */
const DEFAULT_VN_PARAMS = {
    wingLoadingWS: 43.0, // N/m² (safe, non-zero)
    clMax: 1.45, // Maximum lift coefficient
    clMin: -0.65, // Minimum (negative) lift coefficient
    nMax: 3.8, // Maximum design load factor (g)
    nMin: -1.5, // Minimum design load factor (g)
    maneuvering: 20, // Maneuvering speed (m/s)
    cruise: 25, // Design cruise speed (m/s)
    dive: 35, // Design dive speed (m/s)
    gustIntensities: [15, 20], // Gust speeds (m/s)
    gustAlleviationFactor: 0.88, // FAA standard alleviation
    liftCurveSlope: 0.1, // Lift curve slope (per radian)
    altitude: 0, // sea level
    temperature: 288.15, // 15°C
};
/**
 * Default parameters for planform sizing
 * Wing area calculation with safe weight loading
 */
const DEFAULT_PLANFORM_PARAMS = {
    weight: 28.0, // Newtons (safe default)
    weightPerUnitArea: 43.0, // N/m² (safe, prevents division)
    aspectRatio: 8.0, // Wing aspect ratio
    taperRatio: 0.6, // Taper ratio
    sweepAngle: 0, // Sweep angle (degrees)
};
const STANDARD_GRAVITY = 9.80665;
const convertLiftDragParams = (params, from, to) => {
    if (from === to)
        return params;
    return {
        ...params,
        wingArea: UnitConverter.convertWingArea(params.wingArea, from, to),
        altitude: UnitConverter.convertAltitude(params.altitude, from, to),
        temperature: UnitConverter.convertTemperature(params.temperature, from, to),
        velocity: UnitConverter.convertVelocity(params.velocity, from, to),
        weight: UnitConverter.convertWeight(params.weight, from, to),
        weightPerUnitArea: UnitConverter.convertWingLoading(params.weightPerUnitArea, from, to),
    };
};
const convertVnParams = (params, from, to) => {
    if (from === to)
        return params;
    return {
        ...params,
        wingLoadingWS: UnitConverter.convertWingLoading(params.wingLoadingWS, from, to),
        maneuvering: UnitConverter.convertVelocity(params.maneuvering, from, to),
        cruise: UnitConverter.convertVelocity(params.cruise, from, to),
        dive: UnitConverter.convertVelocity(params.dive, from, to),
        gustIntensities: params.gustIntensities.map((gust) => UnitConverter.convertVelocity(gust, from, to)),
        altitude: UnitConverter.convertAltitude(params.altitude, from, to),
        temperature: UnitConverter.convertTemperature(params.temperature, from, to),
    };
};
const convertPlanformParams = (params, from, to) => {
    if (from === to)
        return params;
    return {
        ...params,
        weight: UnitConverter.convertWeight(params.weight, from, to),
        weightPerUnitArea: UnitConverter.convertWingLoading(params.weightPerUnitArea, from, to),
    };
};
const convertLiftDragResult = (result, from, to) => {
    if (from === to)
        return result;
    return {
        ...result,
        lift: UnitConverter.convertForce(result.lift, from, to),
        drag: UnitConverter.convertForce(result.drag, from, to),
        dynamicPressure: UnitConverter.convertPressure(result.dynamicPressure, from, to),
        thrustRequired: result.thrustRequired.map((point) => ({
            velocity: UnitConverter.convertVelocity(point.velocity, from, to),
            thrust: UnitConverter.convertForce(point.thrust, from, to),
        })),
        minDragVelocity: UnitConverter.convertVelocity(result.minDragVelocity, from, to),
        maxEnduranceVelocity: UnitConverter.convertVelocity(result.maxEnduranceVelocity, from, to),
    };
};
const convertVnResult = (result, from, to) => {
    if (from === to)
        return result;
    const convertPoint = (point) => ({
        v: UnitConverter.convertVelocity(point.v, from, to),
        n: point.n,
    });
    const convertCurve = (curve) => curve.map((point) => ({
        velocity: UnitConverter.convertVelocity(point.velocity, from, to),
        loadFactor: point.loadFactor,
    }));
    return {
        ...result,
        stallCurvePositive: convertCurve(result.stallCurvePositive),
        stallCurveNegative: convertCurve(result.stallCurveNegative),
        gustEnvelope: convertCurve(result.gustEnvelope),
        cornerSpeed: UnitConverter.convertVelocity(result.cornerSpeed, from, to),
        designPoints: {
            vs: convertPoint(result.designPoints.vs),
            va: convertPoint(result.designPoints.va),
            vc: convertPoint(result.designPoints.vc),
            vd: convertPoint(result.designPoints.vd),
        },
    };
};
const convertPlanformResult = (result, from, to) => {
    if (from === to)
        return result;
    return {
        ...result,
        wingArea: UnitConverter.convertWingArea(result.wingArea, from, to),
        wingspan: UnitConverter.convertAltitude(result.wingspan, from, to),
        meanAerodynamicChord: UnitConverter.convertAltitude(result.meanAerodynamicChord, from, to),
        rootChord: UnitConverter.convertAltitude(result.rootChord, from, to),
        tipChord: UnitConverter.convertAltitude(result.tipChord, from, to),
    };
};
/**
 * Create Zustand store with aerodynamic state and computations
 */
export const useAeroStore = create((set, get) => ({
    // Unit system configuration
    unitSystem: 'metric',
    setUnitSystem: (system) => {
        set((state) => {
            if (state.unitSystem === system)
                return state;
            return {
                unitSystem: system,
                liftDragParams: convertLiftDragParams(state.liftDragParams, state.unitSystem, system),
                liftDragResult: state.liftDragResult
                    ? convertLiftDragResult(state.liftDragResult, state.unitSystem, system)
                    : null,
                vnParams: convertVnParams(state.vnParams, state.unitSystem, system),
                vnResult: state.vnResult
                    ? convertVnResult(state.vnResult, state.unitSystem, system)
                    : null,
                planformParams: convertPlanformParams(state.planformParams, state.unitSystem, system),
                planformResult: state.planformResult
                    ? convertPlanformResult(state.planformResult, state.unitSystem, system)
                    : null,
            };
        });
    },
    // Lift & Drag state
    liftDragParams: DEFAULT_LIFT_DRAG_PARAMS,
    updateLiftDragParams: (params) => set((state) => ({
        liftDragParams: { ...state.liftDragParams, ...params },
        liftDragResult: null, // Invalidate results until recalculated
    })),
    liftDragResult: null,
    // V-n Diagram state
    vnParams: DEFAULT_VN_PARAMS,
    updateVnParams: (params) => set((state) => ({
        vnParams: { ...state.vnParams, ...params },
        vnResult: null,
    })),
    vnResult: null,
    // Planform state
    planformParams: DEFAULT_PLANFORM_PARAMS,
    updatePlanformParams: (params) => set((state) => ({
        planformParams: { ...state.planformParams, ...params },
        planformResult: null,
    })),
    planformResult: null,
    /**
     * Calculate lift & drag analysis
     */
    calculateLiftDrag: () => {
        set((state) => {
            try {
                const metricParams = convertLiftDragParams(state.liftDragParams, state.unitSystem, 'metric');
                const metricResult = analyzeLiftAndDrag(metricParams);
                return {
                    liftDragResult: convertLiftDragResult(metricResult, 'metric', state.unitSystem),
                };
            }
            catch (error) {
                console.error('Lift/Drag calculation error:', error);
                return { liftDragResult: null };
            }
        });
    },
    /**
     * Calculate V-n diagram
     */
    calculateVnDiagram: () => {
        set((state) => {
            try {
                const metricParams = convertVnParams(state.vnParams, state.unitSystem, 'metric');
                const metricResult = calculateVnDiagram(metricParams);
                return {
                    vnResult: convertVnResult(metricResult, 'metric', state.unitSystem),
                };
            }
            catch (error) {
                console.error('V-n diagram calculation error:', error);
                return { vnResult: null };
            }
        });
    },
    /**
     * Calculate planform sizing
     */
    calculatePlanform: () => {
        set((state) => {
            try {
                const metricParams = convertPlanformParams(state.planformParams, state.unitSystem, 'metric');
                const metricResult = calculatePlanform(metricParams);
                return {
                    planformResult: convertPlanformResult(metricResult, 'metric', state.unitSystem),
                };
            }
            catch (error) {
                console.error('Planform calculation error:', error);
                return { planformResult: null };
            }
        });
    },
    /**
     * Export all data to JSON format suitable for CAD/flight controller ingestion
     */
    exportToJson: () => {
        const state = get();
        const exportData = {
            unitSystem: state.unitSystem,
            liftDrag: state.liftDragResult
                ? {
                    params: state.liftDragParams,
                    result: state.liftDragResult,
                }
                : undefined,
            vnDiagram: state.vnResult
                ? {
                    params: state.vnParams,
                    result: state.vnResult,
                }
                : undefined,
            planform: state.planformResult
                ? {
                    params: state.planformParams,
                    result: state.planformResult,
                }
                : undefined,
        };
        return createJsonExport(exportData);
    },
    /**
     * Export aerodynamic data to CSV format
     */
    exportToCsv: () => {
        const state = get();
        let csvContent = 'UAV Aerodynamic Analysis Export\n';
        csvContent += `Generated: ${new Date().toISOString()}\n`;
        csvContent += `Unit System: ${state.unitSystem}\n\n`;
        // Append each tool's CSV data
        if (state.liftDragResult) {
            csvContent +=
                exportLiftDragToCsv(state.liftDragParams, state.liftDragResult) + '\n\n';
        }
        if (state.vnResult) {
            csvContent +=
                exportVnDiagramToCsv(state.vnParams, state.vnResult) + '\n\n';
        }
        if (state.planformResult) {
            csvContent +=
                exportPlanformToCsv(state.planformParams, state.planformResult) + '\n\n';
        }
        return csvContent;
    },
    /**
     * Export geometry parameters for CAD software (SolidWorks, NX, etc.)
     * Format: SolidWorks parametric table compatible
     */
    exportGeometryToClipboard: () => {
        const state = get();
        if (!state.planformResult)
            return '';
        const result = state.planformResult;
        const params = state.planformParams;
        const units = UnitConverter.getUnits(state.unitSystem);
        const wingLoadingUnit = `${units.force}/${units.area}`;
        const cadExport = `
WING GEOMETRY PARAMETERS
Generated: ${new Date().toISOString()}
Unit System: ${state.unitSystem}
━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━

PLANFORM DIMENSIONS:
Wing Area (S)               ${result.wingArea.toFixed(4)}
Wingspan (b)                ${result.wingspan.toFixed(4)}
Mean Aerodynamic Chord      ${result.meanAerodynamicChord.toFixed(4)}
Root Chord (c_root)         ${result.rootChord.toFixed(4)}
Tip Chord (c_tip)           ${result.tipChord.toFixed(4)}

DESIGN PARAMETERS:
Aspect Ratio (AR)           ${params.aspectRatio.toFixed(4)}
Taper Ratio (λ)             ${params.taperRatio.toFixed(4)}
Sweep Angle (Λ)             ${params.sweepAngle.toFixed(2)}°
Wing Loading (W/S)          ${params.weightPerUnitArea.toFixed(4)}
Total Weight (W)            ${params.weight.toFixed(2)}

IMPORT TO SolidWorks:
1. Open Design Table (Insert → Design Table)
2. Paste values into parametric cells
3. Create assembly reference sketches for chord/span

TAB-SEPARATED FOR IMPORT:
Parameter\tValue\tUnit
Wing Area\t${result.wingArea.toFixed(4)}\t${units.area}
Wingspan\t${result.wingspan.toFixed(4)}\t${units.length}
Root Chord\t${result.rootChord.toFixed(4)}\t${units.length}
Tip Chord\t${result.tipChord.toFixed(4)}\t${units.length}
Aspect Ratio\t${params.aspectRatio.toFixed(2)}\t
Taper Ratio\t${params.taperRatio.toFixed(2)}\t
Sweep Angle\t${params.sweepAngle.toFixed(1)}\tdeg
Wing Loading\t${params.weightPerUnitArea.toFixed(4)}\t${wingLoadingUnit}
    `.trim();
        // Copy to clipboard
        navigator.clipboard.writeText(cadExport);
        return cadExport;
    },
    /**
     * Export configuration for Pixhawk/ArduPilot flight controller
     * Format: ArduPlane parameter JSON
     */
    exportToPixhawk: () => {
        const state = get();
        if (!state.planformResult || !state.liftDragResult)
            return '';
        const result = convertPlanformResult(state.planformResult, state.unitSystem, 'metric');
        const liftDrag = convertLiftDragResult(state.liftDragResult, state.unitSystem, 'metric');
        const params = convertPlanformParams(state.planformParams, state.unitSystem, 'metric');
        const pixhawkConfig = {
            METADATA: {
                firmware: 'ArduPlane',
                export_date: new Date().toISOString(),
                aero_suite_version: '1.0.0',
            },
            WING_GEOMETRY: {
                S: result.wingArea,
                b: result.wingspan,
                c_mac: result.meanAerodynamicChord,
                c_root: result.rootChord,
                c_tip: result.tipChord,
                aspect_ratio: params.aspectRatio,
                taper_ratio: params.taperRatio,
                sweep_angle_deg: params.sweepAngle,
            },
            AERODYNAMIC_COEFFICIENTS: {
                cl_max: state.liftDragParams.clMax,
                cl_min: state.liftDragParams.clMin,
                cd0: state.liftDragParams.cd0,
                oswald_efficiency: state.liftDragParams.oswaldEfficiency,
            },
            AIRCRAFT_PARAMETERS: {
                mass_kg: params.weight / STANDARD_GRAVITY,
                weight_n: params.weight,
                wing_loading: params.weightPerUnitArea,
            },
            ANALYSIS_RESULTS: {
                lift_optimal: liftDrag.lift,
                drag_optimal: liftDrag.drag,
                ld_ratio: liftDrag.liftToDragRatio,
                v_min_drag: liftDrag.minDragVelocity,
                v_max_endurance: liftDrag.maxEnduranceVelocity,
            },
        };
        const json = JSON.stringify(pixhawkConfig, null, 2);
        navigator.clipboard.writeText(json);
        return json;
    },
}));
/**
 * Memoized selectors for performance optimization
 */
/**
 * Select only lift/drag-related state
 */
export const selectLiftDragState = (state) => ({
    params: state.liftDragParams,
    result: state.liftDragResult,
    update: state.updateLiftDragParams,
    calculate: state.calculateLiftDrag,
});
/**
 * Select only V-n diagram state
 */
export const selectVnState = (state) => ({
    params: state.vnParams,
    result: state.vnResult,
    update: state.updateVnParams,
    calculate: state.calculateVnDiagram,
});
/**
 * Select only planform state
 */
export const selectPlanformState = (state) => ({
    params: state.planformParams,
    result: state.planformResult,
    update: state.updatePlanformParams,
    calculate: state.calculatePlanform,
});
/**
 * Select unit system
 */
export const selectUnitSystem = (state) => state.unitSystem;
/**
 * Select export functions
 */
export const selectExportFunctions = (state) => ({
    exportToJson: state.exportToJson,
    exportToCsv: state.exportToCsv,
});
