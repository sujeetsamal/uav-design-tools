# UAV Aerodynamic Calculation Suite

**Production-Ready Web-Based Aerospace Analysis Platform** with Real-Time 3D Visualization

![Status](https://img.shields.io/badge/status-production--ready-brightgreen)
![TypeScript](https://img.shields.io/badge/TypeScript-strict%20mode-blue)
![Version](https://img.shields.io/badge/version-1.0.0-blue)

---

## 🚀 Overview

**UAV Aerodynamic Calculation Suite** is an enterprise-grade, web-based aerospace engineering analysis platform for fixed-wing and VTOL UAV design. Built with React 18, TypeScript, Vite, and React Three Fiber, it combines advanced aerodynamic physics with real-time 3D visualization for iterative design optimization.

## ✨ Key Features

### Analysis Tools
- ✈️ **Lift & Drag Analysis** - Advanced aerodynamic force calculations with ISA atmosphere model
- 📊 **V-n Diagram Tool** - FAA/Military structural envelope with gust load analysis
- 🔩 **Planform Sizing** - Automated wing geometry calculator from performance requirements

### Advanced Capabilities
- 🎨 **Real-Time 3D Visualization** - React Three Fiber with parametric wing rendering and force vectors
- 📡 **Aerospace Telemetry HUD** - Military-grade overlay (ALT, VEL, L/D, LIFT, DRAG metrics)
- ↔️ **Two-Way Bound Controls** - Synchronized numeric inputs and gradient range sliders
- 📤 **Multi-Format Export** - JSON (CAD/flight controller), CSV, Pixhawk config, SolidWorks parameters
- 🌍 **Unit System Toggle** - Seamless metric ↔ imperial conversion across all calculations
- 🔒 **Type-Safe Calculations** - Strict TypeScript with complete domain type definitions
- ⚡ **Production Optimized** - Vite 4 bundling, tree-shaking, code splitting

## 🛠 Technology Stack

| Layer | Technology | Version |
|-------|-----------|---------|
| **Frontend Framework** | React + TypeScript | 18.2 + 5.2 |
| **Build Tool** | Vite | 4.5 |
| **State Management** | Zustand | 4.4 |
| **3D Graphics** | Three.js + React Three Fiber | r161 + 8.15 |
| **3D Utilities** | @react-three/drei | 9.88 |
| **UI Styling** | Tailwind CSS | 3.3 |
| **Data Validation** | Zod | 3.22 |
| **Charting** | Recharts | 2.10 |
| **Icons** | Lucide React | 0.294 |

## 📁 Project Structure

```
src/
├── physics/
│   └── physics-engine.ts              # Core aerodynamic calculations (1,500+ LOC)
├── store/
│   └── useAeroStore.ts                # Zustand state + CAD export functions
├── types/
│   └── aerodynamics.ts                # Domain type definitions
├── lib/
│   ├── units.ts                       # Metric ↔ Imperial conversion
│   ├── validators.ts                  # Zod schemas
│   └── csv-export.ts                  # Export formatters
├── components/
│   ├── charts/
│   │   ├── ParametricUAVModel.tsx     # React Three Fiber 3D visualization
│   │   ├── ThrustRequiredChart.tsx    # Recharts component
│   │   ├── VnDiagramChart.tsx         # V-n envelope plot
│   │   └── WingPlanformVisualization.tsx # Wing geometry display
│   ├── common/
│   │   ├── ControlPanel.tsx           # Reusable input panel
│   │   ├── DualBindControl.tsx        # 2-way sync input + slider
│   │   ├── AerospaceTelemetryHUD.tsx  # Fixed-position metrics overlay
│   │   ├── UnitToggle.tsx             # Metric/Imperial switcher
│   │   └── ExportPanel.tsx            # Multi-format export menu
│   ├── LiftDragAnalyzer.tsx           # Tool 1: Main component
│   ├── VnDiagramTool.tsx              # Tool 2: Main component
│   ├── PlanformSizer.tsx              # Tool 3: Main component
│   ├── App.tsx                        # Main entry point + tab interface
│   └── main.tsx                       # React root
├── index.css                          # Tailwind + custom styles
└── vite-env.d.ts                      # Vite type definitions

config/
├── vite.config.ts                     # Vite + React plugin setup
├── tsconfig.json                      # Strict TypeScript configuration
├── tailwind.config.js                 # Aerospace color theme
└── postcss.config.js                  # PostCSS pipeline
```

## 🎮 3D Visualization Features

### Parametric Wing Model (React Three Fiber)
- **Real-Time Morphing**: Wing geometry updates dynamically as parameters change
- **Geometry Calculation**:
  ```
  wingspan = √(S × AR)
  root_chord = 2S / (b(1 + λ))
  tip_chord = λ × root_chord
  sweep_offset = b/2 × tan(sweep_angle)
  ```
- **Force Vectors**: Lift (green) and drag (red) arrows with logarithmic scaling
- **Interactive Controls**: OrbitControls for 360° rotation, zoom, pan

### Aerospace Telemetry HUD
Overlay display mimicking military aircraft instrumentation:
- **Primary Flight Data**: ALT (altitude), VEL (velocity)
- **Aerodynamic Data**: L/D MAX, LIFT, DRAG, VMIN
- **System Status**: Pulsing indicator showing "SYSTEMS NOMINAL"
- **Styling**: Cyan borders, monospace font, 15% backdrop blur

### Two-Way Bound Controls
```typescript
<DualBindControl
  label="Wing Area"
  value={params.wingArea}
  min={0.1} max={5}
  onChange={handleUpdate}
  unit="m²"
/>
```
- Numeric input field synchronized with gradient range slider
- Real-time bidirectional updates
- Color gradient showing value position
- Min/Max labels for reference

---

## 📐 Core Physics Implementations

### ISA Atmosphere Model
```typescript
- Troposphere (0-11 km): Linear temperature lapse rate (-6.5 K/km)
- Stratosphere (11-47 km): Isothermal layer
- Pressure & Density: Ideal gas law calculations
- Speed of sound: γ·R·T derivation
```

### Lift & Drag Equations
```
L = 0.5 · ρ · V² · S · CL
CD = CD0 + CL²/(π·AR·e)
D = 0.5 · ρ · V² · S · CD
```

### V-n Diagram Calculations
```
Stall curve:     n = (ρ·V²·CLmax) / (2·W/S)
Corner speed:    VA = VS·√nMax
Gust loads:      ng = 1 + (Kg·Ude·V·a)/(2·W/S)
```

### Planform Sizing
```
Wing area:       S = W/(W/S)
Wingspan:        b = √(S·AR)
MAC:             c̄ = S/b
Chord calc:      cr = 2·S/(b·(1+λ)), ct = λ·cr
```

## Getting Started

### Installation

```bash
npm install
```

### Development Server

```bash
npm run dev
```

Opens automatically at `http://localhost:5173`

### Build for Production

```bash
npm run build
```

### Type Checking

```bash
npm run type-check
```

## Key Features

### ✅ Strict Type Safety
- TypeScript Strict Mode enabled
- Complete domain type definitions
- Zod runtime validation

### ✅ Performance Optimization
- `useMemo` memoization for expensive calculations
- Zustand selector functions for minimal re-renders
- Pure functions in physics engine (no side effects)

### ✅ Edge Case Handling
- Division by zero guards
- Clamped altitude (0-86 km ISA model)
- Velocity zero-state handling
- Temperature boundary checks

### ✅ Unit System Support
- Metric (SI): m, m/s, kg, N, Pa, K
- Imperial (US): ft, knots, lbs, lbf, lbf/ft², °R
- Seamless conversion across all calculations

### ✅ Production Quality
- Enterprise architecture with Separation of Concerns
- Comprehensive JSDoc comments
- Error boundary handling in calculations
- Meaningful validation error messages

## Use Cases

**Advanced UAV Design Workflows:**
- Fixed-wing aircraft aerodynamic analysis
- Hybrid VTOL/tilt-rotor envelope design
- Performance prediction across flight regimes
- Structural load case verification
- CAD integration and flight controller configuration

## Design Principles

1. **Pure Physics Engine**: All calculations are pure functions with no side effects
2. **Separation of Concerns**: Physics, UI, state management are fully decoupled
3. **Testability**: Physics functions are unit-testable in isolation
4. **Extensibility**: Easy to add new analysis tools following the established pattern
5. **Performance**: Memoization prevents unnecessary recalculations during parameter adjustments
6. **Validation**: Zod schemas ensure unphysical inputs are rejected at the form layer

## Physics Constants

- Gravitational acceleration: 9.81 m/s²
- Gas constant (air): 287.05 J/(kg·K)
- Specific heat ratio (air): γ = 1.4
- ISA sea level:
  - Temperature: 288.15 K (15°C)
  - Pressure: 101325 Pa
  - Density: 1.225 kg/m³
  - Speed of sound: 340.3 m/s

## Export Formats

### JSON Export Example
```json
{
  "exportDate": "2026-06-24T12:00:00Z",
  "unitSystem": "metric",
  "liftDrag": {
    "params": { /* input parameters */ },
    "result": { /* calculated values */ }
  },
  "vnDiagram": { /* envelope data */ },
  "planform": { /* wing geometry */ }
}
```

### CSV Export
Includes section-separated data:
- Analysis parameters
- Computed results
- Drag polar curve points
- Thrust required curve
- V-n envelope curves

## 🚧 Future Enhancements (v1.1+)

- [ ] Advanced wing geometry (elliptical, laminar flow, winglets)
- [ ] Fuselage and tail contributions to drag buildup
- [ ] Propeller performance integration (thrust curves)
- [ ] Control surface effectiveness (elevator, rudder derivatives)
- [ ] Longitudinal & lateral stability analysis
- [ ] 6-DOF flight dynamics simulation
- [ ] Flight envelope optimization solver
- [ ] Pixhawk parameter tuning wizard
- [ ] Cloud sync for collaborative design
- [ ] Batch analysis and sensitivity studies
- [ ] Flutter analysis integration

## License

Enterprise software. Contact for licensing details.

---

**Built with aerospace-grade precision for UAV engineers. Engineered for production workflows.**
# uav-design-tools
