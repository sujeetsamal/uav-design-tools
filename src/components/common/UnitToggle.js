import { jsx as _jsx, jsxs as _jsxs } from "react/jsx-runtime";
import { useAeroStore } from '../../store/useAeroStore';
export const UnitToggle = () => {
    const { unitSystem, setUnitSystem } = useAeroStore();
    return (_jsxs("div", { className: "flex items-center gap-3 bg-slate-800 p-3 rounded-lg border border-slate-700", children: [_jsx("label", { className: "text-sm font-semibold text-slate-300", children: "Unit System:" }), _jsxs("div", { className: "flex gap-2", children: [_jsx("button", { onClick: () => setUnitSystem('metric'), className: `px-4 py-2 rounded font-medium transition-colors ${unitSystem === 'metric'
                            ? 'bg-sky-500 text-white'
                            : 'bg-slate-700 text-slate-300 hover:bg-slate-600'}`, children: "Metric (SI)" }), _jsx("button", { onClick: () => setUnitSystem('imperial'), className: `px-4 py-2 rounded font-medium transition-colors ${unitSystem === 'imperial'
                            ? 'bg-sky-500 text-white'
                            : 'bg-slate-700 text-slate-300 hover:bg-slate-600'}`, children: "Imperial (US)" })] })] }));
};
