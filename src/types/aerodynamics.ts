/**
 * @file aerodynamics.ts
 * @description Type definitions for aerodynamic calculations and domain entities
 */

export type UnitSystem = 'metric' | 'imperial';

/**
 * Lift and Drag analysis parameters
 */
export interface LiftDragParams {
  // Wing geometry
  wingArea: number; // m^2 or ft^2
  aspectRatio: number; // dimensionless
  taperRatio: number; // 0-1
  sweepAngle: number; // degrees
  
  // Aerodynamic coefficients
  clMax: number; // max lift coefficient
  clMin: number; // min lift coefficient (negative)
  cl: number; // current lift coefficient
  cd0: number; // zero-lift drag coefficient
  oswaldEfficiency: number; // e factor (0-1)
  
  // Atmosphere
  altitude: number; // m or ft
  temperature: number; // K or F
  velocity: number; // m/s or knots
  
  // Aircraft parameters
  weight: number; // N or lbf
  weightPerUnitArea: number; // N/m^2 or lbf/ft^2
}

/**
 * V-n Diagram calculation parameters
 */
export interface VnDiagramParams {
  wingLoadingWS: number; // N/m^2 or lbf/ft^2
  clMax: number; // positive max
  clMin: number; // negative max
  
  // Operating limits
  nMax: number; // max positive g-load
  nMin: number; // max negative g-load
  
  // Speeds (m/s or knots)
  maneuvering: number; // Va
  cruise: number; // Vc
  dive: number; // Vd
  
  // Gust envelope
  gustIntensities: number[]; // m/s or knots
  gustAlleviationFactor: number; // Kg
  liftCurveSlope: number; // rad^-1
  
  // Atmosphere
  altitude: number; // m or ft
  temperature: number; // K or F
}

/**
 * Wing planform sizing parameters
 */
export interface PlanformParams {
  weight: number; // N or lbf
  weightPerUnitArea: number; // N/m^2 or lbf/ft^2
  aspectRatio: number;
  taperRatio: number;
  sweepAngle: number; // degrees
}

/**
 * ISA Atmosphere model result
 */
export interface AtmosphericConditions {
  density: number; // kg/m^3
  temperature: number; // K
  pressure: number; // Pa
  speedOfSound: number; // m/s
}

/**
 * Lift and drag analysis result
 */
export interface LiftDragResult {
  lift: number;
  drag: number;
  liftToDragRatio: number;
  dynamicPressure: number;
  dragPolar: DragPolarPoint[];
  thrustRequired: ThrustPoint[];
  minDragVelocity: number;
  maxEnduranceVelocity: number;
}

export interface DragPolarPoint {
  cl: number;
  cd: number;
}

export interface ThrustPoint {
  velocity: number;
  thrust: number;
}

/**
 * V-n Diagram result
 */
export interface VnDiagramResult {
  stallCurvePositive: VnPoint[];
  stallCurveNegative: VnPoint[];
  gustEnvelope: VnPoint[];
  cornerSpeed: number;
  safetyMargin: number;
  designPoints: {
    vs: { v: number; n: number };
    va: { v: number; n: number };
    vc: { v: number; n: number };
    vd: { v: number; n: number };
  };
}

export interface VnPoint {
  velocity: number; // m/s or knots
  loadFactor: number; // g-loads
}

/**
 * Wing planform sizing result
 */
export interface PlanformResult {
  wingArea: number;
  wingspan: number;
  meanAerodynamicChord: number;
  rootChord: number;
  tipChord: number;
  svgPath: string;
}

/**
 * Global aerodynamic store state
 */
export interface AeroStoreState {
  // Configuration
  unitSystem: UnitSystem;
  setUnitSystem: (system: UnitSystem) => void;
  
  // Lift/Drag parameters
  liftDragParams: LiftDragParams;
  updateLiftDragParams: (params: Partial<LiftDragParams>) => void;
  liftDragResult: LiftDragResult | null;
  
  // V-n parameters
  vnParams: VnDiagramParams;
  updateVnParams: (params: Partial<VnDiagramParams>) => void;
  vnResult: VnDiagramResult | null;
  
  // Planform parameters
  planformParams: PlanformParams;
  updatePlanformParams: (params: Partial<PlanformParams>) => void;
  planformResult: PlanformResult | null;
  
  // Derived calculations
  calculateLiftDrag: () => void;
  calculateVnDiagram: () => void;
  calculatePlanform: () => void;
  
  // Export
  exportToJson: () => string;
  exportToCsv: () => string;
  exportGeometryToClipboard: () => string;
  exportToPixhawk: () => string;
}
