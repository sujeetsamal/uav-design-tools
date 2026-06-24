/**
 * @file units.ts
 * @description Unit conversion utilities for metric/imperial toggling
 */
/**
 * Convert units based on the current system
 */
export class UnitConverter {
    /**
     * Format a value with appropriate unit suffix
     */
    static formatValue(value, unit, decimals = 2) {
        return `${value.toFixed(decimals)} ${unit}`;
    }
    /**
     * Get unit labels based on system
     */
    static getUnits(system) {
        if (system === 'metric') {
            return {
                area: 'm²',
                length: 'm',
                mass: 'kg',
                velocity: 'm/s',
                acceleration: 'm/s²',
                density: 'kg/m³',
                pressure: 'Pa',
                force: 'N',
                temperature: 'K',
                temperatureCelsius: '°C',
            };
        }
        else {
            return {
                area: 'ft²',
                length: 'ft',
                mass: 'lb',
                velocity: 'knots',
                acceleration: 'ft/s²',
                density: 'slugs/ft³',
                pressure: 'lbf/ft²',
                force: 'lbf',
                temperature: '°F',
                temperatureCelsius: '°F',
            };
        }
    }
    /**
     * Convert wing area to the specified unit system
     */
    static convertWingArea(value, from, to) {
        if (from === to)
            return value;
        if (from === 'metric' && to === 'imperial') {
            return value * 10.7639; // m² to ft²
        }
        return value / 10.7639; // ft² to m²
    }
    /**
     * Convert wing loading to the specified unit system
     */
    static convertWingLoading(value, from, to) {
        if (from === to)
            return value;
        if (from === 'metric' && to === 'imperial') {
            return this.METRIC_TO_IMPERIAL.paToLbfFt2(value); // N/m² to lbf/ft²
        }
        return this.METRIC_TO_IMPERIAL.lbfFt2ToPa(value);
    }
    /**
     * Convert velocity to the specified unit system
     */
    static convertVelocity(value, from, to) {
        if (from === to)
            return value;
        if (from === 'metric' && to === 'imperial') {
            return this.METRIC_TO_IMPERIAL.msToKnots(value);
        }
        return this.METRIC_TO_IMPERIAL.knotsToMs(value);
    }
    /**
     * Convert altitude to the specified unit system
     */
    static convertAltitude(value, from, to) {
        if (from === to)
            return value;
        if (from === 'metric' && to === 'imperial') {
            return this.METRIC_TO_IMPERIAL.metersToFeet(value);
        }
        return this.METRIC_TO_IMPERIAL.feetToMeters(value);
    }
    /**
     * Convert weight force to the specified unit system
     */
    static convertWeight(value, from, to) {
        return this.convertForce(value, from, to);
    }
    /**
     * Convert force to the specified unit system
     */
    static convertForce(value, from, to) {
        if (from === to)
            return value;
        if (from === 'metric' && to === 'imperial') {
            return this.METRIC_TO_IMPERIAL.newtonsToLbf(value);
        }
        return this.METRIC_TO_IMPERIAL.lbfToNewtons(value);
    }
    /**
     * Convert pressure to the specified unit system
     */
    static convertPressure(value, from, to) {
        if (from === to)
            return value;
        if (from === 'metric' && to === 'imperial') {
            return this.METRIC_TO_IMPERIAL.paToLbfFt2(value);
        }
        return this.METRIC_TO_IMPERIAL.lbfFt2ToPa(value);
    }
    /**
     * Convert temperature between display unit systems.
     * Metric uses Kelvin and imperial uses Fahrenheit.
     */
    static convertTemperature(value, from, to) {
        if (from === to)
            return value;
        if (from === 'metric' && to === 'imperial') {
            return this.METRIC_TO_IMPERIAL.kelvinToFahrenheit(value);
        }
        return this.METRIC_TO_IMPERIAL.fahrenheitToKelvin(value);
    }
}
Object.defineProperty(UnitConverter, "METRIC_TO_IMPERIAL", {
    enumerable: true,
    configurable: true,
    writable: true,
    value: {
        // Length
        metersToFeet: (m) => m * 3.28084,
        feetToMeters: (ft) => ft / 3.28084,
        kmToNm: (km) => km / 1.852,
        nmToKm: (nm) => nm * 1.852,
        // Weight
        kgToLbs: (kg) => kg * 2.20462,
        lbsToKg: (lbs) => lbs / 2.20462,
        newtonsToLbf: (n) => n * 0.224809,
        lbfToNewtons: (lbf) => lbf / 0.224809,
        // Velocity
        msToKnots: (ms) => ms * 1.94384,
        knotsToMs: (knots) => knots / 1.94384,
        msToMph: (ms) => ms * 2.23694,
        mphToMs: (mph) => mph / 2.23694,
        // Density
        kgM3ToSlugsFt3: (kgm3) => kgm3 * 0.00194032,
        slugsFt3ToKgM3: (slugs) => slugs / 0.00194032,
        // Pressure
        paToLbfFt2: (pa) => pa * 0.0208854,
        lbfFt2ToPa: (psf) => psf / 0.0208854,
        // Temperature
        kelvinToFahrenheit: (k) => (k - 273.15) * 9 / 5 + 32,
        fahrenheitToKelvin: (f) => (f - 32) * 5 / 9 + 273.15,
        celsiusToFahrenheit: (c) => c * 9 / 5 + 32,
        fahrenheitToCelsius: (f) => (f - 32) * 5 / 9,
    }
});
