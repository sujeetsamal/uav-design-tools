import { jsx as _jsx, jsxs as _jsxs } from "react/jsx-runtime";
/**
 * @file App.tsx
 * @description Main application component with tabbed interface for all three tools
 */
import { useState } from 'react';
import { Wind, Zap, Layers } from 'lucide-react';
import { UnitToggle } from './components/common/UnitToggle';
import { ExportPanel } from './components/common/ExportPanel';
import { LiftDragAnalyzer } from './components/LiftDragAnalyzer';
import { VnDiagramTool } from './components/VnDiagramTool';
import { PlanformSizer } from './components/PlanformSizer';
const TABS = [
    {
        id: 'lift-drag',
        label: 'Lift & Drag',
        icon: _jsx(Wind, { size: 20 }),
        description: 'Advanced aerodynamic force analysis',
    },
    {
        id: 'vn-diagram',
        label: 'V-n Diagram',
        icon: _jsx(Zap, { size: 20 }),
        description: 'Maneuver & gust envelope',
    },
    {
        id: 'planform',
        label: 'Planform Sizing',
        icon: _jsx(Layers, { size: 20 }),
        description: 'Wing geometry calculator',
    },
];
function App() {
    const [activeTab, setActiveTab] = useState('lift-drag');
    return (_jsxs("div", { className: "min-h-screen bg-slate-900 text-slate-50", children: [_jsxs("header", { className: "bg-gradient-to-r from-slate-800 to-slate-900 border-b border-slate-700 sticky top-0 z-50", children: [_jsxs("div", { className: "max-w-7xl mx-auto px-4 py-6 sm:px-6 lg:px-8", children: [_jsxs("div", { className: "flex items-center justify-between mb-6", children: [_jsxs("div", { className: "flex items-center gap-3", children: [_jsx("div", { className: "w-10 h-10 bg-sky-500 rounded-lg flex items-center justify-center font-bold", children: "UAV" }), _jsx("h1", { className: "text-3xl font-bold text-sky-400", children: "Aerodynamic Suite" })] }), _jsxs("div", { className: "flex items-center gap-4", children: [_jsx(UnitToggle, {}), _jsx(ExportPanel, {})] })] }), _jsx("p", { className: "text-slate-400 max-w-2xl", children: "Production-grade aerodynamic analysis for fixed-wing and VTOL UAV design. Advanced calculations for airworthiness, performance, and structural envelope." })] }), _jsx("nav", { className: "flex border-t border-slate-700 bg-slate-800/50", children: TABS.map((tab) => (_jsxs("button", { onClick: () => setActiveTab(tab.id), className: `flex-1 px-6 py-4 font-semibold transition-colors border-b-2 flex items-center justify-center gap-2 ${activeTab === tab.id
                                ? 'text-sky-400 border-sky-500 bg-slate-700/50'
                                : 'text-slate-400 border-transparent hover:text-slate-300'}`, children: [tab.icon, tab.label] }, tab.id))) })] }), _jsxs("main", { className: "max-w-7xl mx-auto px-4 py-8 sm:px-6 lg:px-8", children: [_jsxs("div", { className: "mb-6", children: [_jsx("h2", { className: "text-2xl font-bold text-sky-400 mb-2", children: TABS.find((t) => t.id === activeTab)?.label }), _jsx("p", { className: "text-slate-400", children: TABS.find((t) => t.id === activeTab)?.description })] }), _jsxs("div", { className: "animate-fadeIn", children: [activeTab === 'lift-drag' && _jsx(LiftDragAnalyzer, {}), activeTab === 'vn-diagram' && _jsx(VnDiagramTool, {}), activeTab === 'planform' && _jsx(PlanformSizer, {})] })] }), _jsx("footer", { className: "bg-slate-800 border-t border-slate-700 mt-12", children: _jsxs("div", { className: "max-w-7xl mx-auto px-4 py-6 sm:px-6 lg:px-8", children: [_jsxs("div", { className: "grid grid-cols-1 md:grid-cols-3 gap-6 text-sm text-slate-400", children: [_jsxs("div", { children: [_jsx("h3", { className: "font-semibold text-slate-300 mb-2", children: "About" }), _jsx("p", { children: "Advanced UAV aerodynamic analysis suite built with React, TypeScript, and production-grade physics calculations." })] }), _jsxs("div", { children: [_jsx("h3", { className: "font-semibold text-slate-300 mb-2", children: "Standards" }), _jsxs("ul", { className: "space-y-1", children: [_jsx("li", { children: "\u2713 ISA Atmosphere Model" }), _jsx("li", { children: "\u2713 FAA/Military V-n Envelope" }), _jsx("li", { children: "\u2713 Strict TypeScript Type Safety" })] })] }), _jsxs("div", { children: [_jsx("h3", { className: "font-semibold text-slate-300 mb-2", children: "Export" }), _jsx("p", { children: "Export aerodynamic configurations as JSON (CAD/flight controller compatible) or CSV (analysis/spreadsheet)." })] })] }), _jsx("div", { className: "border-t border-slate-700 mt-6 pt-6 text-center text-slate-500", children: _jsx("p", { children: "\u00A9 2026 UAV Aerodynamic Suite | Enterprise-grade analysis for aerospace engineering" }) })] }) })] }));
}
export default App;
