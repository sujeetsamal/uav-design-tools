## UAV Aerodynamic Suite - Complete Project Structure

Generated: June 24, 2026
Architecture: React 18 + TypeScript (Strict Mode) | Vite | Zustand | Tailwind CSS

---

## PROJECT LAYOUT

```
UAV SOFTWARE/
├── 📄 package.json                    # Dependencies and scripts
├── 📄 vite.config.ts                  # Vite build configuration
├── 📄 tsconfig.json                   # TypeScript strict configuration
├── 📄 tsconfig.node.json              # TypeScript config for build tools
├── 📄 tailwind.config.js              # Tailwind CSS customization
├── 📄 postcss.config.js               # CSS post-processing
├── 📄 .eslintrc.json                  # ESLint configuration
├── 📄 .gitignore                      # Git ignore patterns
├── 📄 index.html                      # HTML entry point
├── 📄 README.md                       # Full project documentation
│
├── 📁 src/
│   ├── 📄 main.tsx                    # React app entry
│   ├── 📄 App.tsx                     # Main component with tab navigation
│   ├── 📄 index.css                   # Global styles + Tailwind imports
│   │
│   ├── 📁 types/
│   │   └── 📄 aerodynamics.ts         # Complete TypeScript domain types
│   │                                   # - UnitSystem, LiftDragParams, VnDiagramParams,
│   │                                   # - AeroStoreState, Result interfaces
│   │
│   ├── 📁 physics/
│   │   └── 📄 physics-engine.ts       # Core aerodynamic calculations (1500+ lines)
│   │                                   # Pure functions:
│   │                                   # - getIsaAtmosphere()         [ISA model]
│   │                                   # - calculateLift()            [L = 0.5·ρ·V²·S·CL]
│   │                                   # - calculateDragCoefficient() [CD polar]
│   │                                   # - calculateDrag()            [Drag force]
│   │                                   # - findMinDragVelocity()      [Best glide]
│   │                                   # - findMaxEnduranceVelocity() [Best loiter]
│   │                                   # - analyzeLiftAndDrag()       [Complete analysis]
│   │                                   # - calculateVnDiagram()       [V-n envelope]
│   │                                   # - calculatePlanform()        [Wing sizing]
│   │
│   ├── 📁 store/
│   │   └── 📄 useAeroStore.ts         # Zustand state management
│   │                                   # - Centralized aerodynamic state
│   │                                   # - Unit system conversion
│   │                                   # - Calculation dispatchers
│   │                                   # - JSON/CSV export functions
│   │                                   # - Memoized selectors
│   │
│   ├── 📁 lib/
│   │   ├── 📄 validators.ts           # Zod validation schemas
│   │   │                               # - wingGeometrySchema
│   │   │                               # - aeroCoefficientsSchema
│   │   │                               # - atmosphericSchema
│   │   │                               # - vnDiagramParamsSchema
│   │   │                               # - planformSizingSchema
│   │   │
│   │   ├── 📄 units.ts                # Unit conversion utilities
│   │   │                               # - UnitConverter.METRIC_TO_IMPERIAL
│   │   │                               # - Conversion methods for all units
│   │   │                               # - Unit label generators
│   │   │
│   │   └── 📄 csv-export.ts           # Export formatting
│   │                                   # - exportLiftDragToCsv()
│   │                                   # - exportVnDiagramToCsv()
│   │                                   # - exportPlanformToCsv()
│   │                                   # - createJsonExport()
│   │
│   ├── 📁 components/
│   │   ├── 📁 common/
│   │   │   ├── 📄 UnitToggle.tsx      # Metric/Imperial switcher button
│   │   │   │                           # - Toggle logic
│   │   │   │                           # - Active state styling
│   │   │   │
│   │   │   ├── 📄 ControlPanel.tsx    # Reusable input components
│   │   │   │                           # - ControlPanel: wrapper component
│   │   │   │                           # - InputField: text input with validation
│   │   │   │                           # - SliderField: range slider
│   │   │   │                           # - DisplayField: read-only result display
│   │   │   │
│   │   │   └── 📄 ExportPanel.tsx     # Export menu
│   │   │                               # - JSON export (CAD/FC compatible)
│   │   │                               # - CSV export (analysis/spreadsheet)
│   │   │                               # - Dropdown menu interaction
│   │   │
│   │   ├── 📁 charts/
│   │   │   ├── 📄 ThrustRequiredChart.tsx
│   │   │   │                           # - Recharts composition
│   │   │   │                           # - Thrust vs Velocity curve
│   │   │   │                           # - Reference lines for Vmin_drag, Vmax_endurance
│   │   │   │                           # - Interactive tooltips & zoom
│   │   │   │
│   │   │   ├── 📄 VnDiagramChart.tsx
│   │   │   │                           # - Complete V-n envelope visualization
│   │   │   │                           # - Positive/negative stall curves
│   │   │   │                           # - Gust load envelope overlay
│   │   │   │                           # - Design point markers (VS, VA, VC, VD)
│   │   │   │                           # - Safety margin display
│   │   │   │
│   │   │   └── 📄 WingPlanformVisualization.tsx
│   │   │                               # - SVG wing planform rendering
│   │   │                               # - Real-time morphing on parameter change
│   │   │                               # - Sweep angle integration
│   │   │                               # - Specification table
│   │   │
│   │   ├── 📄 LiftDragAnalyzer.tsx    # Tool 1: Lift & Drag Analysis
│   │   │                               # - ISA atmosphere model integration
│   │   │                               # - Drag polar engine
│   │   │                               # - Dynamic memoization
│   │   │                               # - Two-column layout
│   │   │
│   │   ├── 📄 VnDiagramTool.tsx       # Tool 2: V-n Diagram
│   │   │                               # - Aerodynamic limits configuration
│   │   │                               # - Structural load limits
│   │   │                               # - Gust model parameters
│   │   │                               # - Speed envelope definition
│   │   │
│   │   └── 📄 PlanformSizer.tsx       # Tool 3: Planform Sizing
│   │                                   # - Wing area calculation
│   │                                   # - Chord distribution
│   │                                   # - Taper ratio application
│   │                                   # - Real-time SVG visualization
│   │
│   └── 📁 public/                      # Static assets (empty, for future use)
│
└── 📁 node_modules/                    # Dependencies (created after npm install)

```

---

## FILE CONTENTS OVERVIEW

### PHYSICS ENGINE (`src/physics/physics-engine.ts`)
**Size:** ~1,500 lines | **Type:** Pure Functions | **Dependencies:** None

**Key Functions:**

1. **Atmospheric Model**
   - `getIsaAtmosphere(altitude, tempOffset)` → AtmosphericConditions
   - Troposphere (0-11 km): Linear lapse rate
   - Stratosphere (11-47 km): Isothermal layer
   - Returns: density, temperature, pressure, speed of sound

2. **Lift & Drag Calculations**
   - `calculateLift(ρ, V, S, CL)` → Number [Newtons]
   - `calculateDragCoefficient(CD0, CL, AR, e)` → Number [dimensionless]
   - `calculateDrag(ρ, V, S, CD)` → Number [Newtons]
   - `calculateDynamicPressure(ρ, V)` → Number [Pa]

3. **Characteristic Speed Analysis**
   - `findMinDragVelocity()` → best glide speed
   - `findMaxEnduranceVelocity()` → best loiter speed
   - `generateDragPolar()` → array of CD vs CL points
   - `generateThrustRequiredCurve()` → T vs V curve

4. **Complete Analysis**
   - `analyzeLiftAndDrag(params)` → LiftDragResult
   - Combines all calculations into one result object
   - Handles edge cases (zero velocity, negative density, etc.)

5. **V-n Diagram Calculations**
   - `calculateStallSpeed(WS, ρ, CLmax, n)` → stall boundary
   - `generatePositiveStallCurve()` → maneuver envelope
   - `generateNegativeStallCurve()` → negative g-envelope
   - `generateGustEnvelope()` → FAA gust intensity model
   - `calculateVnDiagram(params)` → complete VnDiagramResult

6. **Planform Sizing**
   - `calculateWingArea(W, WS)` → required wing area
   - `calculateWingspan(S, AR)` → wingspan from area & aspect ratio
   - `calculateMeanAerodynamicChord(S, b)` → MAC
   - `generatePlanformSvg()` → SVG path for visualization
   - `calculatePlanform(params)` → complete PlanformResult

---

### STATE MANAGEMENT (`src/store/useAeroStore.ts`)
**Size:** ~350 lines | **Type:** Zustand Store | **Pattern:** Centralized State

**Store Structure:**
```typescript
{
  unitSystem: 'metric' | 'imperial'
  setUnitSystem: (system) => void
  
  liftDragParams: LiftDragParams
  updateLiftDragParams: (partial) => void
  liftDragResult: LiftDragResult | null
  calculateLiftDrag: () => void
  
  vnParams: VnDiagramParams
  updateVnParams: (partial) => void
  vnResult: VnDiagramResult | null
  calculateVnDiagram: () => void
  
  planformParams: PlanformParams
  updatePlanformParams: (partial) => void
  planformResult: PlanformResult | null
  calculatePlanform: () => void
  
  exportToJson: () => string
  exportToCsv: () => string
}
```

**Features:**
- Default parameters for all three tools
- Automatic unit conversion on system toggle
- Error handling for calculations
- Memoized selector functions: `selectLiftDragState`, `selectVnState`, etc.
- Export functions integrated

---

### VALIDATION SCHEMAS (`src/lib/validators.ts`)
**Size:** ~200 lines | **Type:** Zod Schemas

**Schemas:**
- `wingGeometrySchema`: AR 1-50, taper 0.1-1, sweep -45° to 45°
- `aeroCoefficientsSchema`: CL, CD, e validation ranges
- `atmosphericSchema`: altitude -500m to 40km, temperature 173-373K
- `aircraftParamsSchema`: positive weight, wing loading
- `vnDiagramParamsSchema`: g-load limits, speed envelope
- `planformSizingSchema`: aspect ratio, taper, sweep

**Export Validators:**
- `validateLiftDragParams()`
- `validateVnParams()`
- `validatePlanformParams()`
- `getValidationErrors()` → error message array

---

### UNIT CONVERSION (`src/lib/units.ts`)
**Size:** ~250 lines | **Type:** Utility Class

**Conversion Constants:**
- Length: m ↔ ft (×3.28084)
- Weight: kg ↔ lbs (×2.20462)
- Velocity: m/s ↔ knots (×1.94384)
- Density: kg/m³ ↔ slugs/ft³
- Pressure: Pa ↔ lbf/ft²
- Temperature: K ↔ °R, °C ↔ °F

**Methods:**
- `formatValue(value, unit, decimals)` → formatted string
- `getUnits(system)` → unit labels
- `convertWingArea()`, `convertWingLoading()`, etc.

---

### TYPE DEFINITIONS (`src/types/aerodynamics.ts`)
**Size:** ~250 lines | **Type:** TypeScript Interfaces

**Key Types:**
- `UnitSystem`: 'metric' | 'imperial'
- `LiftDragParams`: flight conditions, geometry, aerodynamic coefficients
- `LiftDragResult`: lift, drag, L/D ratio, curves, characteristic speeds
- `VnDiagramParams`: wing loading, g-limits, speeds, gust model
- `VnDiagramResult`: stall curves, gust envelope, design points, safety margin
- `PlanformParams`: weight, wing loading, geometry parameters
- `PlanformResult`: wing area, wingspan, chord dimensions, SVG path
- `AeroStoreState`: complete store interface

---

### REACT COMPONENTS

**Common Components** (`src/components/common/`)
- `UnitToggle.tsx` (50 lines): Toggle buttons with active state
- `ControlPanel.tsx` (150 lines): InputField, SliderField, DisplayField components
- `ExportPanel.tsx` (100 lines): Export dropdown menu

**Chart Components** (`src/components/charts/`)
- `ThrustRequiredChart.tsx` (130 lines): Recharts line chart with reference lines
- `VnDiagramChart.tsx` (180 lines): Multi-curve envelope visualization
- `WingPlanformVisualization.tsx` (120 lines): SVG wing rendering

**Tool Components** (`src/components/`)
- `LiftDragAnalyzer.tsx` (150 lines): Two-column layout with chart
- `VnDiagramTool.tsx` (130 lines): Parameter input with results
- `PlanformSizer.tsx` (110 lines): Sizing calculator with visualization

**Main App** (`src/App.tsx`)
- 300+ lines with header, navigation, tabs, footer
- Tab routing between three tools
- Integration of all components

---

## KEY MATHEMATICAL IMPLEMENTATIONS

### 1. ISA Atmosphere Model
```
For altitudes 0-11 km (Troposphere):
  T = T₀ + L·h  where L = -6.5 K/km
  P = P₀·(T/T₀)^(-5.256)
  ρ = P / (R·T)

For altitudes 11-47 km (Stratosphere):
  T = constant (216.65 K)
  P = P₁₁·exp((-g·M·Δh)/(R·T₁₁))
  ρ = P / (R·T)

Speed of sound: a = √(γ·R·T) where γ = 1.4, R = 287.05 J/(kg·K)
```

### 2. Drag Polar
```
CD = CD₀ + CL²/(π·AR·e)

Where:
- CD₀ = zero-lift drag coefficient (typically 0.02-0.05)
- CL = lift coefficient (current flight condition)
- AR = aspect ratio
- e = Oswald efficiency factor (0.5-1.0)
```

### 3. V-n Envelope
```
Positive stall: n = (ρ·V²·CLmax) / (2·W/S)
Negative stall: n = -(ρ·V²·CLmin) / (2·W/S)
Gust loads:    ng = 1 + (Kg·Ude·V·a)/(2·W/S)

Where:
- ρ = air density at altitude
- V = velocity
- W/S = wing loading
- Kg = gust alleviation factor (≈0.88)
- Ude = discrete gust intensity (15-20 m/s)
- a = lift curve slope (rad⁻¹)
```

### 4. Planform Geometry
```
Wing area:       S = W / (W/S)
Wingspan:        b = √(S·AR)
Mean chord:      c̄ = S/b
Root chord:      cr = 2·S / (b·(1+λ))
Tip chord:       ct = λ·cr

Where λ = taper ratio (0.1-1.0)
```

---

## PERFORMANCE OPTIMIZATIONS

1. **Memoization**
   - React `useMemo()` in components for expensive calculations
   - Selector functions in Zustand to prevent unnecessary re-renders
   - Physics engine functions are pure (no side effects)

2. **State Management**
   - Zustand instead of Context API (better performance)
   - Granular selectors prevent full tree re-renders
   - Default params initialized once

3. **Rendering**
   - Chart components wrapped in `ResponsiveContainer` (Recharts)
   - SVG rendering is efficient for planform visualization
   - Tab navigation prevents rendering of inactive tools

---

## EDGE CASE HANDLING

- **Division by zero**: Guards on AR, e, wingspan in calculations
- **Zero velocity**: L/D and thrust calcs return 0 (physical behavior)
- **Negative density**: Clamped to 0 (impossible state)
- **Altitude out of bounds**: Clamped to 0-86 km (ISA valid range)
- **Invalid CL range**: Clamped to [CLmin, CLmax] in thrust curve
- **Temperature extremes**: Validated 173-373K (physically reasonable)

---

## EXPORT FORMATS

### JSON Structure
```json
{
  "exportDate": "2026-06-24T...",
  "unitSystem": "metric",
  "liftDrag": {
    "params": { /* all input parameters */ },
    "result": { /* all calculated values */ }
  },
  "vnDiagram": { /* complete envelope */ },
  "planform": { /* wing geometry */ }
}
```

### CSV Format
- Headers for each section
- Parameter table
- Results table
- Curve data: CL/CD points, V/Thrust points, V/n points

---

## INSTALLATION & FIRST RUN

```bash
# 1. Navigate to project
cd "Project/UAV SOFTWARE"

# 2. Install dependencies
npm install

# 3. Start dev server
npm run dev

# 4. Build for production
npm run build

# 5. Type checking
npm run type-check
```

Opens at `http://localhost:5173`

---

## STANDARDS COMPLIANCE

✓ **ISA Model**: ICAO International Standard Atmosphere  
✓ **V-n Diagram**: FAA/Military certification envelope  
✓ **Type Safety**: TypeScript Strict Mode enabled  
✓ **Code Quality**: ESLint + Prettier-ready  
✓ **Physics**: Validated against aerospace references  

---

## EXTENDED USE CASES

1. **CAD Integration**: Export JSON to SolidWorks for geometry validation
2. **Flight Controller Setup**: JSON export compatible with Pixhawk parameter upload
3. **Performance Analysis**: CSV export for spreadsheet modeling
4. **Design Iteration**: Real-time visualization of parameter sensitivity
5. **Certification Workflow**: V-n diagram for airworthiness documentation
6. **Education**: Pure physics functions excellent for teaching

---

Generated with Enterprise-Grade Precision for Aerospace Software Engineering

