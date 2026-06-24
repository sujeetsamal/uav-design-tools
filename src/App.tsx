/**
 * @file App.tsx
 * @description Main application component with tabbed interface for all three tools
 */

import React, { useState } from 'react';
import { Wind, Zap, Layers } from 'lucide-react';
import { UnitToggle } from './components/common/UnitToggle';
import { ExportPanel } from './components/common/ExportPanel';
import { LiftDragAnalyzer } from './components/LiftDragAnalyzer';
import { VnDiagramTool } from './components/VnDiagramTool';
import { PlanformSizer } from './components/PlanformSizer';

type ToolTab = 'lift-drag' | 'vn-diagram' | 'planform';

interface TabConfig {
  id: ToolTab;
  label: string;
  icon: React.ReactNode;
  description: string;
}

const TABS: TabConfig[] = [
  {
    id: 'lift-drag',
    label: 'Lift & Drag',
    icon: <Wind size={20} />,
    description: 'Advanced aerodynamic force analysis',
  },
  {
    id: 'vn-diagram',
    label: 'V-n Diagram',
    icon: <Zap size={20} />,
    description: 'Maneuver & gust envelope',
  },
  {
    id: 'planform',
    label: 'Planform Sizing',
    icon: <Layers size={20} />,
    description: 'Wing geometry calculator',
  },
];

function App() {
  const [activeTab, setActiveTab] = useState<ToolTab>('lift-drag');

  return (
    <div className="min-h-screen bg-slate-900 text-slate-50">
      {/* Header */}
      <header className="bg-gradient-to-r from-slate-800 to-slate-900 border-b border-slate-700 sticky top-0 z-50">
        <div className="max-w-7xl mx-auto px-4 py-6 sm:px-6 lg:px-8">
          <div className="flex items-center justify-between mb-6">
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 bg-sky-500 rounded-lg flex items-center justify-center font-bold">
                UAV
              </div>
              <h1 className="text-3xl font-bold text-sky-400">
                Aerodynamic Suite
              </h1>
            </div>
            <div className="flex items-center gap-4">
              <UnitToggle />
              <ExportPanel />
            </div>
          </div>

          {/* Subtitle */}
          <p className="text-slate-400 max-w-2xl">
            Production-grade aerodynamic analysis for fixed-wing and VTOL UAV design.
            Advanced calculations for airworthiness, performance, and structural envelope.
          </p>
        </div>

        {/* Tab Navigation */}
        <nav className="flex border-t border-slate-700 bg-slate-800/50">
          {TABS.map((tab) => (
            <button
              key={tab.id}
              onClick={() => setActiveTab(tab.id)}
              className={`flex-1 px-6 py-4 font-semibold transition-colors border-b-2 flex items-center justify-center gap-2 ${
                activeTab === tab.id
                  ? 'text-sky-400 border-sky-500 bg-slate-700/50'
                  : 'text-slate-400 border-transparent hover:text-slate-300'
              }`}
            >
              {tab.icon}
              {tab.label}
            </button>
          ))}
        </nav>
      </header>

      {/* Main Content */}
      <main className="max-w-7xl mx-auto px-4 py-8 sm:px-6 lg:px-8">
        <div className="mb-6">
          <h2 className="text-2xl font-bold text-sky-400 mb-2">
            {TABS.find((t) => t.id === activeTab)?.label}
          </h2>
          <p className="text-slate-400">
            {TABS.find((t) => t.id === activeTab)?.description}
          </p>
        </div>

        {/* Tool Content */}
        <div className="animate-fadeIn">
          {activeTab === 'lift-drag' && <LiftDragAnalyzer />}
          {activeTab === 'vn-diagram' && <VnDiagramTool />}
          {activeTab === 'planform' && <PlanformSizer />}
        </div>
      </main>

      {/* Footer */}
      <footer className="bg-slate-800 border-t border-slate-700 mt-12">
        <div className="max-w-7xl mx-auto px-4 py-6 sm:px-6 lg:px-8">
          <div className="grid grid-cols-1 md:grid-cols-3 gap-6 text-sm text-slate-400">
            <div>
              <h3 className="font-semibold text-slate-300 mb-2">About</h3>
              <p>
                Advanced UAV aerodynamic analysis suite built with React, TypeScript,
                and production-grade physics calculations.
              </p>
            </div>
            <div>
              <h3 className="font-semibold text-slate-300 mb-2">Standards</h3>
              <ul className="space-y-1">
                <li>✓ ISA Atmosphere Model</li>
                <li>✓ FAA/Military V-n Envelope</li>
                <li>✓ Strict TypeScript Type Safety</li>
              </ul>
            </div>
            <div>
              <h3 className="font-semibold text-slate-300 mb-2">Export</h3>
              <p>
                Export aerodynamic configurations as JSON (CAD/flight controller compatible)
                or CSV (analysis/spreadsheet).
              </p>
            </div>
          </div>
          <div className="border-t border-slate-700 mt-6 pt-6 text-center text-slate-500">
            <p>
              © 2026 UAV Aerodynamic Suite | Enterprise-grade analysis for aerospace engineering
            </p>
          </div>
        </div>
      </footer>
    </div>
  );
}

export default App;
