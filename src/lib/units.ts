/**
 * @file units.ts
 * @description Unit conversion utilities for metric/imperial toggling
 */

import { UnitSystem } from '../types/aerodynamics';

/**
 * Convert units based on the current system
 */
export class UnitConverter {
  static readonly METRIC_TO_IMPERIAL = {
    // Length
    metersToFeet: (m: number) => m * 3.28084,
    feetToMeters: (ft: number) => ft / 3.28084,
    kmToNm: (km: number) => km / 1.852,
    nmToKm: (nm: number) => nm * 1.852,
    
    // Weight
    kgToLbs: (kg: number) => kg * 2.20462,
    lbsToKg: (lbs: number) => lbs / 2.20462,
    newtonsToLbf: (n: number) => n * 0.224809,
    lbfToNewtons: (lbf: number) => lbf / 0.224809,
    
    // Velocity
    msToKnots: (ms: number) => ms * 1.94384,
    knotsToMs: (knots: number) => knots / 1.94384,
    msToMph: (ms: number) => ms * 2.23694,
    mphToMs: (mph: number) => mph / 2.23694,
    
    // Density
    kgM3ToSlugsFt3: (kgm3: number) => kgm3 * 0.00194032,
    slugsFt3ToKgM3: (slugs: number) => slugs / 0.00194032,
    
    // Pressure
    paToLbfFt2: (pa: number) => pa * 0.0208854,
    lbfFt2ToPa: (psf: number) => psf / 0.0208854,
    
    // Temperature
    kelvinToFahrenheit: (k: number) => (k - 273.15) * 9/5 + 32,
    fahrenheitToKelvin: (f: number) => (f - 32) * 5/9 + 273.15,
    celsiusToFahrenheit: (c: number) => c * 9/5 + 32,
    fahrenheitToCelsius: (f: number) => (f - 32) * 5/9,
  };

  /**
   * Format a value with appropriate unit suffix
   */
  static formatValue(value: number, unit: string, decimals: number = 2): string {
    return `${value.toFixed(decimals)} ${unit}`;
  }

  /**
   * Get unit labels based on system
   */
  static getUnits(system: UnitSystem) {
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
    } else {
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
  static convertWingArea(value: number, from: UnitSystem, to: UnitSystem): number {
    if (from === to) return value;
    if (from === 'metric' && to === 'imperial') {
      return value * 10.7639; // m² to ft²
    }
    return value / 10.7639; // ft² to m²
  }

  /**
   * Convert wing loading to the specified unit system
   */
  static convertWingLoading(value: number, from: UnitSystem, to: UnitSystem): number {
    if (from === to) return value;
    if (from === 'metric' && to === 'imperial') {
      return this.METRIC_TO_IMPERIAL.paToLbfFt2(value); // N/m² to lbf/ft²
    }
    return this.METRIC_TO_IMPERIAL.lbfFt2ToPa(value);
  }

  /**
   * Convert velocity to the specified unit system
   */
  static convertVelocity(value: number, from: UnitSystem, to: UnitSystem): number {
    if (from === to) return value;
    if (from === 'metric' && to === 'imperial') {
      return this.METRIC_TO_IMPERIAL.msToKnots(value);
    }
    return this.METRIC_TO_IMPERIAL.knotsToMs(value);
  }

  /**
   * Convert altitude to the specified unit system
   */
  static convertAltitude(value: number, from: UnitSystem, to: UnitSystem): number {
    if (from === to) return value;
    if (from === 'metric' && to === 'imperial') {
      return this.METRIC_TO_IMPERIAL.metersToFeet(value);
    }
    return this.METRIC_TO_IMPERIAL.feetToMeters(value);
  }

  /**
   * Convert weight force to the specified unit system
   */
  static convertWeight(value: number, from: UnitSystem, to: UnitSystem): number {
    return this.convertForce(value, from, to);
  }

  /**
   * Convert force to the specified unit system
   */
  static convertForce(value: number, from: UnitSystem, to: UnitSystem): number {
    if (from === to) return value;
    if (from === 'metric' && to === 'imperial') {
      return this.METRIC_TO_IMPERIAL.newtonsToLbf(value);
    }
    return this.METRIC_TO_IMPERIAL.lbfToNewtons(value);
  }

  /**
   * Convert pressure to the specified unit system
   */
  static convertPressure(value: number, from: UnitSystem, to: UnitSystem): number {
    if (from === to) return value;
    if (from === 'metric' && to === 'imperial') {
      return this.METRIC_TO_IMPERIAL.paToLbfFt2(value);
    }
    return this.METRIC_TO_IMPERIAL.lbfFt2ToPa(value);
  }

  /**
   * Convert temperature between display unit systems.
   * Metric uses Kelvin and imperial uses Fahrenheit.
   */
  static convertTemperature(value: number, from: UnitSystem, to: UnitSystem): number {
    if (from === to) return value;
    if (from === 'metric' && to === 'imperial') {
      return this.METRIC_TO_IMPERIAL.kelvinToFahrenheit(value);
    }
    return this.METRIC_TO_IMPERIAL.fahrenheitToKelvin(value);
  }
}
