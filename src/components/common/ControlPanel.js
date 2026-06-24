import { jsx as _jsx, jsxs as _jsxs } from "react/jsx-runtime";
export const ControlPanel = ({ title, children, onCalculate, isCalculating = false, }) => {
    return (_jsxs("div", { className: "bg-slate-800 border border-slate-700 rounded-lg p-6 space-y-6", children: [_jsx("h2", { className: "text-xl font-bold text-sky-400", children: title }), _jsx("div", { className: "space-y-4", children: children }), onCalculate && (_jsx("button", { onClick: onCalculate, disabled: isCalculating, className: "w-full bg-sky-500 hover:bg-sky-600 disabled:bg-slate-600 text-white font-bold py-3 rounded-lg transition-colors", children: isCalculating ? 'Calculating...' : 'Calculate' }))] }));
};
export const InputField = ({ label, value, onChange, unit, min, max, step = 0.01, description, }) => {
    return (_jsxs("div", { className: "space-y-2", children: [_jsxs("div", { className: "flex justify-between items-start", children: [_jsx("label", { className: "text-sm font-semibold text-slate-300", children: label }), _jsx("span", { className: "text-xs text-slate-400", children: unit })] }), _jsx("input", { type: "number", value: value, onChange: (e) => onChange(parseFloat(e.target.value) || 0), min: min, max: max, step: step, className: "w-full bg-slate-700 border border-slate-600 rounded px-3 py-2 text-white focus:outline-none focus:border-sky-500 focus:ring-1 focus:ring-sky-500" }), description && (_jsx("p", { className: "text-xs text-slate-400 italic", children: description }))] }));
};
export const SliderField = ({ label, value, onChange, unit, min, max, step = 0.01, }) => {
    return (_jsxs("div", { className: "space-y-2", children: [_jsxs("div", { className: "flex justify-between", children: [_jsx("label", { className: "text-sm font-semibold text-slate-300", children: label }), _jsxs("div", { className: "flex gap-2", children: [_jsx("span", { className: "text-sm font-mono text-sky-400", children: value.toFixed(2) }), _jsx("span", { className: "text-xs text-slate-400", children: unit })] })] }), _jsx("input", { type: "range", value: value, onChange: (e) => onChange(parseFloat(e.target.value)), min: min, max: max, step: step, className: "w-full h-2 bg-slate-700 rounded-lg appearance-none cursor-pointer accent-sky-500" }), _jsxs("div", { className: "flex justify-between text-xs text-slate-500", children: [_jsx("span", { children: min }), _jsx("span", { children: max })] })] }));
};
export const DisplayField = ({ label, value, unit, precision = 3, highlight = false, }) => {
    const displayValue = typeof value === 'number' ? value.toFixed(precision) : value;
    return (_jsx("div", { className: `p-3 rounded-lg border-l-4 ${highlight
            ? 'bg-sky-900 border-sky-500 text-sky-100'
            : 'bg-slate-700 border-slate-600 text-slate-300'}`, children: _jsxs("div", { className: "flex justify-between items-center", children: [_jsx("span", { className: "text-sm font-semibold", children: label }), _jsxs("div", { className: "flex gap-2 items-baseline", children: [_jsx("span", { className: "font-mono text-lg font-bold", children: displayValue }), _jsx("span", { className: "text-xs", children: unit })] })] }) }));
};
