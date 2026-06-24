/**
 * @file physics-engine.ts
 * @description Core aerodynamic calculations and physics engine.
 *
 * The engine runs in SI units internally:
 * - geometry: m, m^2
 * - velocity: m/s
 * - forces: N
 * - wing loading: N/m^2
 *
 * Store/UI code is responsible for converting display units before/after
 * calling these pure functions.
 */

import {
  AtmosphericConditions,
  LiftDragParams,
  LiftDragResult,
  VnDiagramParams,
  VnDiagramResult,
  PlanformParams,
  PlanformResult,
  VnPoint,
  DragPolarPoint,
  ThrustPoint,
} from '../types/aerodynamics';

const EPSILON = 1e-9;
const STANDARD_GRAVITY = 9.80665; // m/s^2
const GAS_CONSTANT_AIR = 287.05; // J/(kg*K)
const HEAT_CAPACITY_RATIO = 1.4;
const CURVE_POINT_COUNT = 41;

const ISA_SEA_LEVEL = {
  temperature: 288.15, // K
  pressure: 101325, // Pa
  density: 1.225, // kg/m^3
  speedOfSound: 340.3, // m/s
};

const ISA_TROPOSPHERE_LAPSE = -0.0065; // K/m
const ISA_TROPOPAUSE_ALT = 11000; // m
const ISA_PRESSURE_EXPONENT =
  -STANDARD_GRAVITY / (ISA_TROPOSPHERE_LAPSE * GAS_CONSTANT_AIR);

const FALLBACK_LIFT_DRAG_PARAMS: LiftDragParams = {
  wingArea: 0.65,
  aspectRatio: 8,
  taperRatio: 0.6,
  sweepAngle: 0,
  clMax: 1.45,
  clMin: -0.65,
  cl: 0.7,
  cd0: 0.022,
  oswaldEfficiency: 0.85,
  altitude: 0,
  temperature: ISA_SEA_LEVEL.temperature,
  velocity: 18,
  weight: 28,
  weightPerUnitArea: 43,
};

const FALLBACK_VN_PARAMS: VnDiagramParams = {
  wingLoadingWS: 43,
  clMax: 1.45,
  clMin: -0.65,
  nMax: 3.8,
  nMin: -1.5,
  maneuvering: 20,
  cruise: 25,
  dive: 35,
  gustIntensities: [7.7, 10.3],
  gustAlleviationFactor: 0.88,
  liftCurveSlope: 5.7,
  altitude: 0,
  temperature: ISA_SEA_LEVEL.temperature,
};

const FALLBACK_PLANFORM_PARAMS: PlanformParams = {
  weight: 28,
  weightPerUnitArea: 43,
  aspectRatio: 8,
  taperRatio: 0.6,
  sweepAngle: 0,
};

/**
 * Divide with finite-number and near-zero guards.
 * Returns fallback for invalid numerator/denominator or non-finite results.
 */
export const safeDiv = (
  numerator: number,
  denominator: number,
  fallback: number = 0
): number => {
  if (
    !Number.isFinite(numerator) ||
    !Number.isFinite(denominator) ||
    Math.abs(denominator) <= EPSILON
  ) {
    return fallback;
  }

  const result = numerator / denominator;
  return Number.isFinite(result) ? result : fallback;
};

const finiteOr = (value: number | null | undefined, fallback: number): number =>
  Number.isFinite(value) ? (value as number) : fallback;

const clamp = (value: number, min: number, max: number): number =>
  Math.min(max, Math.max(min, value));

const positiveOr = (
  value: number | null | undefined,
  fallback: number,
  min: number = EPSILON
): number => Math.max(min, finiteOr(value, fallback));

const safeSqrt = (value: number, fallback: number = 0): number => {
  if (!Number.isFinite(value)) return fallback;
  return Math.sqrt(Math.max(0, value));
};

const sampleRange = (start: number, end: number, count: number): number[] => {
  const safeStart = Math.max(0, finiteOr(start, 0));
  const safeEnd = Math.max(safeStart, finiteOr(end, safeStart));
  const safeCount = Math.max(2, Math.floor(finiteOr(count, CURVE_POINT_COUNT)));

  if (Math.abs(safeEnd - safeStart) <= EPSILON) {
    return [safeStart];
  }

  const step = safeDiv(safeEnd - safeStart, safeCount - 1, 1);
  return Array.from({ length: safeCount }, (_, index) => safeStart + step * index);
};

const sanitizeLiftDragParams = (params: LiftDragParams): LiftDragParams => {
  const clMax = clamp(
    positiveOr(params.clMax, FALLBACK_LIFT_DRAG_PARAMS.clMax),
    0.05,
    5
  );
  const clMin = -clamp(
    positiveOr(Math.abs(params.clMin), Math.abs(FALLBACK_LIFT_DRAG_PARAMS.clMin)),
    0.01,
    5
  );

  return {
    wingArea: positiveOr(params.wingArea, FALLBACK_LIFT_DRAG_PARAMS.wingArea),
    aspectRatio: clamp(
      positiveOr(params.aspectRatio, FALLBACK_LIFT_DRAG_PARAMS.aspectRatio),
      0.5,
      50
    ),
    taperRatio: clamp(
      positiveOr(params.taperRatio, FALLBACK_LIFT_DRAG_PARAMS.taperRatio),
      0.05,
      1.5
    ),
    sweepAngle: clamp(
      finiteOr(params.sweepAngle, FALLBACK_LIFT_DRAG_PARAMS.sweepAngle),
      -75,
      75
    ),
    clMax,
    clMin,
    cl: clamp(finiteOr(params.cl, FALLBACK_LIFT_DRAG_PARAMS.cl), clMin, clMax),
    cd0: clamp(positiveOr(params.cd0, FALLBACK_LIFT_DRAG_PARAMS.cd0), EPSILON, 1),
    oswaldEfficiency: clamp(
      positiveOr(
        params.oswaldEfficiency,
        FALLBACK_LIFT_DRAG_PARAMS.oswaldEfficiency
      ),
      0.05,
      1
    ),
    altitude: clamp(
      finiteOr(params.altitude, FALLBACK_LIFT_DRAG_PARAMS.altitude),
      -500,
      86000
    ),
    temperature: clamp(
      positiveOr(params.temperature, FALLBACK_LIFT_DRAG_PARAMS.temperature),
      120,
      360
    ),
    velocity: positiveOr(params.velocity, FALLBACK_LIFT_DRAG_PARAMS.velocity),
    weight: positiveOr(params.weight, FALLBACK_LIFT_DRAG_PARAMS.weight),
    weightPerUnitArea: positiveOr(
      params.weightPerUnitArea,
      FALLBACK_LIFT_DRAG_PARAMS.weightPerUnitArea
    ),
  };
};

const sanitizeVnParams = (params: VnDiagramParams): VnDiagramParams => {
  const maneuvering = positiveOr(params.maneuvering, FALLBACK_VN_PARAMS.maneuvering);
  const cruise = Math.max(
    maneuvering,
    positiveOr(params.cruise, FALLBACK_VN_PARAMS.cruise)
  );
  const dive = Math.max(cruise, positiveOr(params.dive, FALLBACK_VN_PARAMS.dive));
  const gustIntensities = params.gustIntensities
    .map((value) => Math.abs(finiteOr(value, 0)))
    .filter((value) => value > EPSILON);

  return {
    wingLoadingWS: positiveOr(params.wingLoadingWS, FALLBACK_VN_PARAMS.wingLoadingWS),
    clMax: clamp(positiveOr(params.clMax, FALLBACK_VN_PARAMS.clMax), 0.05, 5),
    clMin: -clamp(
      positiveOr(Math.abs(params.clMin), Math.abs(FALLBACK_VN_PARAMS.clMin)),
      0.01,
      5
    ),
    nMax: clamp(positiveOr(params.nMax, FALLBACK_VN_PARAMS.nMax), 1, 12),
    nMin: -clamp(
      positiveOr(Math.abs(params.nMin), Math.abs(FALLBACK_VN_PARAMS.nMin)),
      0.1,
      8
    ),
    maneuvering,
    cruise,
    dive,
    gustIntensities:
      gustIntensities.length > 0 ? gustIntensities : FALLBACK_VN_PARAMS.gustIntensities,
    gustAlleviationFactor: clamp(
      positiveOr(
        params.gustAlleviationFactor,
        FALLBACK_VN_PARAMS.gustAlleviationFactor
      ),
      0.05,
      1.5
    ),
    liftCurveSlope: clamp(
      positiveOr(params.liftCurveSlope, FALLBACK_VN_PARAMS.liftCurveSlope),
      0.1,
      12
    ),
    altitude: clamp(finiteOr(params.altitude, FALLBACK_VN_PARAMS.altitude), -500, 86000),
    temperature: clamp(
      positiveOr(params.temperature, FALLBACK_VN_PARAMS.temperature),
      120,
      360
    ),
  };
};

const sanitizePlanformParams = (params: PlanformParams): PlanformParams => ({
  weight: positiveOr(params.weight, FALLBACK_PLANFORM_PARAMS.weight),
  weightPerUnitArea: positiveOr(
    params.weightPerUnitArea,
    FALLBACK_PLANFORM_PARAMS.weightPerUnitArea
  ),
  aspectRatio: clamp(
    positiveOr(params.aspectRatio, FALLBACK_PLANFORM_PARAMS.aspectRatio),
    0.5,
    50
  ),
  taperRatio: clamp(
    positiveOr(params.taperRatio, FALLBACK_PLANFORM_PARAMS.taperRatio),
    0.05,
    1.5
  ),
  sweepAngle: clamp(
    finiteOr(params.sweepAngle, FALLBACK_PLANFORM_PARAMS.sweepAngle),
    -75,
    75
  ),
});

/**
 * Calculates atmospheric conditions at a given altitude using a stable ISA model.
 * Temperature is returned with the supplied ISA offset; pressure follows ISA.
 */
export function getIsaAtmosphere(
  altitude: number,
  tempOffset: number = 0
): AtmosphericConditions {
  const altitudeM = clamp(finiteOr(altitude, 0), 0, 86000);
  const temperatureOffset = finiteOr(tempOffset, 0);

  let isaTemperature: number;
  let pressure: number;

  if (altitudeM <= ISA_TROPOPAUSE_ALT) {
    isaTemperature =
      ISA_SEA_LEVEL.temperature + ISA_TROPOSPHERE_LAPSE * altitudeM;
    pressure =
      ISA_SEA_LEVEL.pressure *
      Math.pow(isaTemperature / ISA_SEA_LEVEL.temperature, ISA_PRESSURE_EXPONENT);
  } else {
    const tropopauseTemperature =
      ISA_SEA_LEVEL.temperature +
      ISA_TROPOSPHERE_LAPSE * ISA_TROPOPAUSE_ALT;
    const tropopausePressure =
      ISA_SEA_LEVEL.pressure *
      Math.pow(
        tropopauseTemperature / ISA_SEA_LEVEL.temperature,
        ISA_PRESSURE_EXPONENT
      );
    const layerAltitude = altitudeM - ISA_TROPOPAUSE_ALT;

    isaTemperature = tropopauseTemperature;
    pressure =
      tropopausePressure *
      Math.exp(
        safeDiv(
          -STANDARD_GRAVITY * layerAltitude,
          GAS_CONSTANT_AIR * tropopauseTemperature,
          0
        )
      );
  }

  const temperature = clamp(isaTemperature + temperatureOffset, 120, 360);
  const density = positiveOr(
    safeDiv(pressure, GAS_CONSTANT_AIR * temperature, ISA_SEA_LEVEL.density),
    ISA_SEA_LEVEL.density,
    0.000001
  );
  const speedOfSound = safeSqrt(
    HEAT_CAPACITY_RATIO * GAS_CONSTANT_AIR * temperature,
    ISA_SEA_LEVEL.speedOfSound
  );

  return {
    temperature,
    pressure: positiveOr(pressure, ISA_SEA_LEVEL.pressure, 0.000001),
    density,
    speedOfSound,
  };
}

/**
 * Calculates lift force using L = 0.5 * rho * V^2 * S * CL.
 */
export function calculateLift(
  density: number,
  velocity: number,
  wingArea: number,
  cl: number
): number {
  const rho = positiveOr(density, ISA_SEA_LEVEL.density);
  const speed = Math.abs(finiteOr(velocity, 0));
  const area = positiveOr(wingArea, FALLBACK_LIFT_DRAG_PARAMS.wingArea);
  const liftCoefficient = finiteOr(cl, 0);
  const dynamicPressure = 0.5 * rho * speed * speed;

  return dynamicPressure * area * liftCoefficient;
}

/**
 * Calculates drag coefficient using CD = CD0 + CL^2 / (pi * AR * e).
 */
export function calculateDragCoefficient(
  cd0: number,
  cl: number,
  aspectRatio: number,
  oswaldEfficiency: number
): number {
  const zeroLiftDrag = clamp(
    positiveOr(cd0, FALLBACK_LIFT_DRAG_PARAMS.cd0),
    EPSILON,
    1
  );
  const liftCoefficient = finiteOr(cl, 0);
  const aspect = clamp(
    positiveOr(aspectRatio, FALLBACK_LIFT_DRAG_PARAMS.aspectRatio),
    0.5,
    50
  );
  const efficiency = clamp(
    positiveOr(
      oswaldEfficiency,
      FALLBACK_LIFT_DRAG_PARAMS.oswaldEfficiency
    ),
    0.05,
    1
  );
  const inducedDrag = safeDiv(
    liftCoefficient * liftCoefficient,
    Math.PI * aspect * efficiency,
    0
  );

  return Math.max(zeroLiftDrag, zeroLiftDrag + inducedDrag);
}

/**
 * Calculates drag force using D = 0.5 * rho * V^2 * S * CD.
 */
export function calculateDrag(
  density: number,
  velocity: number,
  wingArea: number,
  cd: number
): number {
  const rho = positiveOr(density, ISA_SEA_LEVEL.density);
  const speed = Math.abs(finiteOr(velocity, 0));
  const area = positiveOr(wingArea, FALLBACK_LIFT_DRAG_PARAMS.wingArea);
  const dragCoefficient = Math.max(0, finiteOr(cd, FALLBACK_LIFT_DRAG_PARAMS.cd0));
  const dynamicPressure = 0.5 * rho * speed * speed;

  return dynamicPressure * area * dragCoefficient;
}

/**
 * Calculates dynamic pressure Q = 0.5 * rho * V^2.
 */
export function calculateDynamicPressure(density: number, velocity: number): number {
  const rho = positiveOr(density, ISA_SEA_LEVEL.density);
  const speed = Math.abs(finiteOr(velocity, 0));

  return 0.5 * rho * speed * speed;
}

/**
 * Finds minimum-drag speed for a weight force in steady level flight.
 */
export function findMinDragVelocity(
  density: number,
  weight: number,
  wingArea: number,
  cd0: number,
  aspectRatio: number,
  oswaldEfficiency: number
): number {
  const rho = positiveOr(density, ISA_SEA_LEVEL.density);
  const weightForce = positiveOr(weight, FALLBACK_LIFT_DRAG_PARAMS.weight);
  const area = positiveOr(wingArea, FALLBACK_LIFT_DRAG_PARAMS.wingArea);
  const zeroLiftDrag = positiveOr(cd0, FALLBACK_LIFT_DRAG_PARAMS.cd0);
  const aspect = positiveOr(aspectRatio, FALLBACK_LIFT_DRAG_PARAMS.aspectRatio);
  const efficiency = positiveOr(
    oswaldEfficiency,
    FALLBACK_LIFT_DRAG_PARAMS.oswaldEfficiency
  );

  const clMinDrag = safeSqrt(Math.PI * aspect * efficiency * zeroLiftDrag, 0.1);
  const velocitySquared = safeDiv(
    2 * weightForce,
    rho * area * clMinDrag,
    FALLBACK_LIFT_DRAG_PARAMS.velocity * FALLBACK_LIFT_DRAG_PARAMS.velocity
  );

  return Math.max(0, safeSqrt(velocitySquared, FALLBACK_LIFT_DRAG_PARAMS.velocity));
}

/**
 * Finds maximum-endurance speed (minimum power required) for propeller aircraft.
 */
export function findMaxEnduranceVelocity(
  density: number,
  weight: number,
  wingArea: number,
  cd0: number,
  aspectRatio: number,
  oswaldEfficiency: number
): number {
  const rho = positiveOr(density, ISA_SEA_LEVEL.density);
  const weightForce = positiveOr(weight, FALLBACK_LIFT_DRAG_PARAMS.weight);
  const area = positiveOr(wingArea, FALLBACK_LIFT_DRAG_PARAMS.wingArea);
  const zeroLiftDrag = positiveOr(cd0, FALLBACK_LIFT_DRAG_PARAMS.cd0);
  const aspect = positiveOr(aspectRatio, FALLBACK_LIFT_DRAG_PARAMS.aspectRatio);
  const efficiency = positiveOr(
    oswaldEfficiency,
    FALLBACK_LIFT_DRAG_PARAMS.oswaldEfficiency
  );

  const clMaxEndurance = safeSqrt(
    3 * Math.PI * aspect * efficiency * zeroLiftDrag,
    0.2
  );
  const velocitySquared = safeDiv(
    2 * weightForce,
    rho * area * clMaxEndurance,
    FALLBACK_LIFT_DRAG_PARAMS.velocity * FALLBACK_LIFT_DRAG_PARAMS.velocity
  );

  return Math.max(0, safeSqrt(velocitySquared, FALLBACK_LIFT_DRAG_PARAMS.velocity));
}

/**
 * Generates a drag polar curve from CLmin to CLmax.
 */
export function generateDragPolar(params: LiftDragParams): DragPolarPoint[] {
  const cleanParams = sanitizeLiftDragParams(params);

  return sampleRange(cleanParams.clMin, cleanParams.clMax, CURVE_POINT_COUNT).map(
    (cl) => ({
      cl,
      cd: calculateDragCoefficient(
        cleanParams.cd0,
        cl,
        cleanParams.aspectRatio,
        cleanParams.oswaldEfficiency
      ),
    })
  );
}

/**
 * Generates thrust required in steady, level flight across a stable speed range.
 */
export function generateThrustRequiredCurve(
  params: LiftDragParams
): ThrustPoint[] {
  const cleanParams = sanitizeLiftDragParams(params);
  const atmosphere = getIsaAtmosphere(
    cleanParams.altitude,
    cleanParams.temperature - ISA_SEA_LEVEL.temperature
  );
  const wingLoading = safeDiv(
    cleanParams.weight,
    cleanParams.wingArea,
    cleanParams.weightPerUnitArea
  );
  const vStall = calculateStallSpeed(
    wingLoading,
    atmosphere.density,
    cleanParams.clMax,
    1
  );
  const vMax = Math.max(cleanParams.velocity * 1.5, vStall * 1.6, vStall + 5);

  return sampleRange(vStall, vMax, CURVE_POINT_COUNT).map((velocity) => {
    const cl = safeDiv(
      2 * cleanParams.weight,
      atmosphere.density * cleanParams.wingArea * velocity * velocity,
      cleanParams.clMax
    );
    const clClamped = clamp(cl, cleanParams.clMin, cleanParams.clMax);
    const cd = calculateDragCoefficient(
      cleanParams.cd0,
      clClamped,
      cleanParams.aspectRatio,
      cleanParams.oswaldEfficiency
    );

    return {
      velocity,
      thrust: calculateDrag(atmosphere.density, velocity, cleanParams.wingArea, cd),
    };
  });
}

/**
 * Complete lift and drag analysis.
 */
export function analyzeLiftAndDrag(params: LiftDragParams): LiftDragResult {
  const cleanParams = sanitizeLiftDragParams(params);
  const atmosphere = getIsaAtmosphere(
    cleanParams.altitude,
    cleanParams.temperature - ISA_SEA_LEVEL.temperature
  );
  const lift = calculateLift(
    atmosphere.density,
    cleanParams.velocity,
    cleanParams.wingArea,
    cleanParams.cl
  );
  const cd = calculateDragCoefficient(
    cleanParams.cd0,
    cleanParams.cl,
    cleanParams.aspectRatio,
    cleanParams.oswaldEfficiency
  );
  const drag = calculateDrag(
    atmosphere.density,
    cleanParams.velocity,
    cleanParams.wingArea,
    cd
  );

  return {
    lift,
    drag,
    liftToDragRatio: safeDiv(lift, drag, 0),
    dynamicPressure: calculateDynamicPressure(atmosphere.density, cleanParams.velocity),
    dragPolar: generateDragPolar(cleanParams),
    thrustRequired: generateThrustRequiredCurve(cleanParams),
    minDragVelocity: findMinDragVelocity(
      atmosphere.density,
      cleanParams.weight,
      cleanParams.wingArea,
      cleanParams.cd0,
      cleanParams.aspectRatio,
      cleanParams.oswaldEfficiency
    ),
    maxEnduranceVelocity: findMaxEnduranceVelocity(
      atmosphere.density,
      cleanParams.weight,
      cleanParams.wingArea,
      cleanParams.cd0,
      cleanParams.aspectRatio,
      cleanParams.oswaldEfficiency
    ),
  };
}

/**
 * Calculates stall speed at a load factor.
 * Inputs use force wing loading (N/m^2).
 */
function calculateStallSpeed(
  wingLoading: number,
  density: number,
  clMax: number,
  n: number
): number {
  const forceWingLoading = positiveOr(wingLoading, 1);
  const rho = positiveOr(density, ISA_SEA_LEVEL.density);
  const liftCoefficient = positiveOr(clMax, FALLBACK_VN_PARAMS.clMax);
  const loadFactor = Math.max(0, finiteOr(n, 1));
  const velocitySquared = safeDiv(
    2 * forceWingLoading * loadFactor,
    rho * liftCoefficient,
    0
  );

  return safeSqrt(velocitySquared, 0);
}

/**
 * Calculates positive load factor from speed on the stall line.
 */
function calculateLoadFactor(
  density: number,
  velocity: number,
  clMax: number,
  wingLoading: number
): number {
  const rho = positiveOr(density, ISA_SEA_LEVEL.density);
  const speed = Math.abs(finiteOr(velocity, 0));
  const liftCoefficient = positiveOr(clMax, FALLBACK_VN_PARAMS.clMax);
  const forceWingLoading = positiveOr(wingLoading, 1);

  return safeDiv(rho * speed * speed * liftCoefficient, 2 * forceWingLoading, 0);
}

function calculateGustLoadFactor(
  density: number,
  velocity: number,
  gustVelocity: number,
  liftCurveSlope: number,
  gustAlleviationFactor: number,
  wingLoading: number
): number {
  const forceWingLoading = positiveOr(wingLoading, 1);
  const increment = safeDiv(
    positiveOr(density, ISA_SEA_LEVEL.density) *
      Math.abs(finiteOr(velocity, 0)) *
      Math.abs(finiteOr(gustVelocity, 0)) *
      positiveOr(liftCurveSlope, FALLBACK_VN_PARAMS.liftCurveSlope) *
      positiveOr(gustAlleviationFactor, FALLBACK_VN_PARAMS.gustAlleviationFactor),
    2 * forceWingLoading,
    0
  );

  return 1 + increment;
}

function generatePositiveStallCurve(params: VnDiagramParams): VnPoint[] {
  const cleanParams = sanitizeVnParams(params);
  const atmosphere = getIsaAtmosphere(
    cleanParams.altitude,
    cleanParams.temperature - ISA_SEA_LEVEL.temperature
  );
  const vStall = calculateStallSpeed(
    cleanParams.wingLoadingWS,
    atmosphere.density,
    cleanParams.clMax,
    1
  );
  const vMax = Math.max(cleanParams.dive * 1.1, vStall);

  return sampleRange(vStall, vMax, CURVE_POINT_COUNT).map((velocity) => ({
    velocity,
    loadFactor: Math.min(
      calculateLoadFactor(
        atmosphere.density,
        velocity,
        cleanParams.clMax,
        cleanParams.wingLoadingWS
      ),
      cleanParams.nMax
    ),
  }));
}

function generateNegativeStallCurve(params: VnDiagramParams): VnPoint[] {
  const cleanParams = sanitizeVnParams(params);
  const atmosphere = getIsaAtmosphere(
    cleanParams.altitude,
    cleanParams.temperature - ISA_SEA_LEVEL.temperature
  );
  const vStall = calculateStallSpeed(
    cleanParams.wingLoadingWS,
    atmosphere.density,
    Math.abs(cleanParams.clMin),
    1
  );
  const vMax = Math.max(cleanParams.dive * 1.1, vStall);

  return sampleRange(vStall, vMax, CURVE_POINT_COUNT).map((velocity) => ({
    velocity,
    loadFactor: Math.max(
      -calculateLoadFactor(
        atmosphere.density,
        velocity,
        Math.abs(cleanParams.clMin),
        cleanParams.wingLoadingWS
      ),
      cleanParams.nMin
    ),
  }));
}

function generateGustEnvelope(params: VnDiagramParams): VnPoint[] {
  const cleanParams = sanitizeVnParams(params);
  const atmosphere = getIsaAtmosphere(
    cleanParams.altitude,
    cleanParams.temperature - ISA_SEA_LEVEL.temperature
  );
  const vMax = Math.max(cleanParams.dive * 1.1, cleanParams.dive);

  return sampleRange(0, vMax, CURVE_POINT_COUNT).map((velocity) => {
    const loadFactor = Math.max(
      ...cleanParams.gustIntensities.map((gustVelocity) =>
        calculateGustLoadFactor(
          atmosphere.density,
          velocity,
          gustVelocity,
          cleanParams.liftCurveSlope,
          cleanParams.gustAlleviationFactor,
          cleanParams.wingLoadingWS
        )
      )
    );

    return { velocity, loadFactor };
  });
}

/**
 * Complete V-n diagram calculation.
 */
export function calculateVnDiagram(params: VnDiagramParams): VnDiagramResult {
  const cleanParams = sanitizeVnParams(params);
  const atmosphere = getIsaAtmosphere(
    cleanParams.altitude,
    cleanParams.temperature - ISA_SEA_LEVEL.temperature
  );
  const stallCurvePositive = generatePositiveStallCurve(cleanParams);
  const stallCurveNegative = generateNegativeStallCurve(cleanParams);
  const gustEnvelope = generateGustEnvelope(cleanParams);
  const cornerSpeed = calculateStallSpeed(
    cleanParams.wingLoadingWS,
    atmosphere.density,
    cleanParams.clMax,
    cleanParams.nMax
  );
  const maxGustLoad = Math.max(...gustEnvelope.map((point) => point.loadFactor), 1);

  return {
    stallCurvePositive,
    stallCurveNegative,
    gustEnvelope,
    cornerSpeed,
    safetyMargin: safeDiv(cleanParams.nMax - maxGustLoad, cleanParams.nMax, 0) * 100,
    designPoints: {
      vs: {
        v: calculateStallSpeed(
          cleanParams.wingLoadingWS,
          atmosphere.density,
          cleanParams.clMax,
          1
        ),
        n: 1,
      },
      va: {
        v: cleanParams.maneuvering,
        n: Math.min(
          calculateLoadFactor(
            atmosphere.density,
            cleanParams.maneuvering,
            cleanParams.clMax,
            cleanParams.wingLoadingWS
          ),
          cleanParams.nMax
        ),
      },
      vc: {
        v: cleanParams.cruise,
        n: calculateLoadFactor(
          atmosphere.density,
          cleanParams.cruise,
          cleanParams.clMax,
          cleanParams.wingLoadingWS
        ),
      },
      vd: {
        v: cleanParams.dive,
        n: calculateLoadFactor(
          atmosphere.density,
          cleanParams.dive,
          cleanParams.clMax,
          cleanParams.wingLoadingWS
        ),
      },
    },
  };
}

function calculateWingArea(weight: number, wingLoading: number): number {
  return safeDiv(
    positiveOr(weight, FALLBACK_PLANFORM_PARAMS.weight),
    positiveOr(wingLoading, FALLBACK_PLANFORM_PARAMS.weightPerUnitArea),
    FALLBACK_PLANFORM_PARAMS.weight / FALLBACK_PLANFORM_PARAMS.weightPerUnitArea
  );
}

/**
 * Calculates wingspan from wing area and aspect ratio: b = sqrt(S * AR).
 */
export function calculateWingspan(wingArea: number, aspectRatio: number): number {
  return safeSqrt(
    positiveOr(wingArea, FALLBACK_PLANFORM_PARAMS.weight) *
      positiveOr(aspectRatio, FALLBACK_PLANFORM_PARAMS.aspectRatio),
    2
  );
}

/**
 * Calculates standard mean geometric chord: c = S / b.
 */
export function calculateMeanAerodynamicChord(
  wingArea: number,
  wingspan: number
): number {
  return safeDiv(
    positiveOr(wingArea, FALLBACK_PLANFORM_PARAMS.weight),
    positiveOr(wingspan, 2),
    0.25
  );
}

function calculateTaperedMeanAerodynamicChord(
  rootChord: number,
  taperRatio: number
): number {
  const taper = clamp(positiveOr(taperRatio, FALLBACK_PLANFORM_PARAMS.taperRatio), 0.05, 1.5);
  return (
    (2 / 3) *
    positiveOr(rootChord, 0.3) *
    safeDiv(1 + taper + taper * taper, 1 + taper, 1)
  );
}

function calculateChords(
  wingArea: number,
  wingspan: number,
  taperRatio: number
): { rootChord: number; tipChord: number } {
  const taper = clamp(positiveOr(taperRatio, FALLBACK_PLANFORM_PARAMS.taperRatio), 0.05, 1.5);
  const avgChord = calculateMeanAerodynamicChord(wingArea, wingspan);
  const rootChord = safeDiv(2 * avgChord, 1 + taper, 0.3);
  const tipChord = taper * rootChord;

  return { rootChord, tipChord };
}

function formatSvgNumber(value: number): string {
  return finiteOr(value, 0).toFixed(3);
}

/**
 * Generates a symmetric SVG path for a tapered/swept wing planform.
 */
function generatePlanformSvg(
  wingArea: number,
  wingspan: number,
  taperRatio: number,
  sweepAngle: number
): string {
  const { rootChord, tipChord } = calculateChords(wingArea, wingspan, taperRatio);
  const halfSpan = positiveOr(wingspan, 2) / 2;
  const sweepRad = (finiteOr(sweepAngle, 0) * Math.PI) / 180;
  const leSweep = halfSpan * Math.tan(sweepRad);
  const maxDimension = Math.max(
    wingspan,
    Math.abs(leSweep) + Math.max(rootChord, tipChord),
    1
  );
  const scale = safeDiv(170, maxDimension, 1);

  const rootLeadingX = (-rootChord / 2) * scale;
  const rootTrailingX = (rootChord / 2) * scale;
  const tipLeadingX = (leSweep - tipChord / 2) * scale;
  const tipTrailingX = (leSweep + tipChord / 2) * scale;
  const yTip = halfSpan * scale;

  return [
    `M ${formatSvgNumber(rootLeadingX)} 0`,
    `L ${formatSvgNumber(tipLeadingX)} ${formatSvgNumber(yTip)}`,
    `L ${formatSvgNumber(tipTrailingX)} ${formatSvgNumber(yTip)}`,
    `L ${formatSvgNumber(rootTrailingX)} 0`,
    `L ${formatSvgNumber(tipTrailingX)} ${formatSvgNumber(-yTip)}`,
    `L ${formatSvgNumber(tipLeadingX)} ${formatSvgNumber(-yTip)}`,
    'Z',
  ].join(' ');
}

/**
 * Complete planform sizing analysis.
 */
export function calculatePlanform(params: PlanformParams): PlanformResult {
  const cleanParams = sanitizePlanformParams(params);
  const wingArea = calculateWingArea(
    cleanParams.weight,
    cleanParams.weightPerUnitArea
  );
  const wingspan = calculateWingspan(wingArea, cleanParams.aspectRatio);
  const { rootChord, tipChord } = calculateChords(
    wingArea,
    wingspan,
    cleanParams.taperRatio
  );

  return {
    wingArea,
    wingspan,
    meanAerodynamicChord: calculateTaperedMeanAerodynamicChord(
      rootChord,
      cleanParams.taperRatio
    ),
    rootChord,
    tipChord,
    svgPath: generatePlanformSvg(
      wingArea,
      wingspan,
      cleanParams.taperRatio,
      cleanParams.sweepAngle
    ),
  };
}
