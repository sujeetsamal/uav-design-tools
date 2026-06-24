/**
 * @file validators.ts
 * @description Zod schemas for input validation across aerodynamic tools
 */
import { z } from 'zod';
/**
 * Validation schema for wing geometry parameters
 */
export const wingGeometrySchema = z.object({
    wingArea: z.number().positive('Wing area must be positive'),
    aspectRatio: z.number().min(1).max(50, 'AR typically 1-50'),
    taperRatio: z.number().min(0.1).max(1, 'Taper ratio must be 0.1-1'),
    sweepAngle: z.number().min(-45).max(45, 'Sweep angle must be -45° to 45°'),
});
/**
 * Validation schema for aerodynamic coefficients
 */
export const aeroCoefficientsSchema = z.object({
    clMax: z.number().positive('CL max must be positive'),
    clMin: z.number().negative('CL min must be negative'),
    cl: z.number(),
    cd0: z.number().min(0).max(0.5, 'CD0 typically 0-0.5'),
    oswaldEfficiency: z.number().min(0.5).max(1, 'Oswald efficiency e must be 0.5-1'),
});
/**
 * Validation schema for atmospheric conditions
 */
export const atmosphericSchema = z.object({
    altitude: z.number().min(-500).max(40000, 'Altitude -500m to 40km'),
    temperature: z.number().min(173).max(373, 'Temperature 173K-373K (−100C to 100C)'),
    velocity: z.number().positive('Velocity must be positive'),
});
/**
 * Validation schema for aircraft parameters
 */
export const aircraftParamsSchema = z.object({
    weight: z.number().positive('Weight must be positive'),
    weightPerUnitArea: z.number().positive('Wing loading must be positive'),
});
/**
 * Validation schema for V-n diagram parameters
 */
export const vnDiagramParamsSchema = z.object({
    wingLoadingWS: z.number().positive('Wing loading must be positive'),
    clMax: z.number().positive('CL max must be positive'),
    clMin: z.number().negative('CL min must be negative'),
    nMax: z.number().positive().min(1, 'Max g-load must be >= 1'),
    nMin: z.number().negative().max(-1, 'Min g-load must be <= -1'),
    maneuvering: z.number().positive('Maneuvering speed must be positive'),
    cruise: z.number().positive('Cruise speed must be positive'),
    dive: z.number().positive('Dive speed must be positive'),
    gustIntensities: z.array(z.number().positive()).min(1),
    gustAlleviationFactor: z.number().min(0.3).max(1, 'Kg typically 0.3-1'),
    liftCurveSlope: z.number().positive('Lift curve slope must be positive'),
});
/**
 * Validation schema for planform sizing
 */
export const planformSizingSchema = z.object({
    weight: z.number().positive('Weight must be positive'),
    weightPerUnitArea: z.number().positive('Wing loading must be positive'),
    aspectRatio: z.number().min(1).max(50),
    taperRatio: z.number().min(0.1).max(1),
    sweepAngle: z.number().min(-45).max(45),
});
/**
 * Validate lift/drag parameters
 */
export function validateLiftDragParams(params) {
    const combined = wingGeometrySchema
        .merge(aeroCoefficientsSchema)
        .merge(atmosphericSchema)
        .merge(aircraftParamsSchema);
    return combined.safeParse(params);
}
/**
 * Validate V-n parameters
 */
export function validateVnParams(params) {
    return vnDiagramParamsSchema.safeParse(params);
}
/**
 * Validate planform sizing parameters
 */
export function validatePlanformParams(params) {
    return planformSizingSchema.safeParse(params);
}
/**
 * Generic error handler for validation results
 */
export function getValidationErrors(result) {
    if (result.success)
        return [];
    return result.error.errors.map((err) => `${err.path.join('.')}: ${err.message}`);
}
