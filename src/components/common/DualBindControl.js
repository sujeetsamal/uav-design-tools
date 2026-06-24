import { jsx as _jsx, jsxs as _jsxs } from "react/jsx-runtime";
/**
 * @file DualBindControl.tsx
 * @description Two-way bound numeric and slider control for aerospace parameters
 * Numeric input and range slider stay perfectly synchronized
 */
import { useState, useEffect } from 'react';
export const DualBindControl = ({ label, value, onChange, min, max, step = 0.01, unit, precision = 2, description, }) => {
    const [inputValue, setInputValue] = useState(value.toFixed(precision));
    // Update input when external value changes
    useEffect(() => {
        setInputValue(value.toFixed(precision));
    }, [value, precision]);
    const handleInputChange = (e) => {
        const val = e.target.value;
        setInputValue(val);
        const numVal = parseFloat(val);
        if (!isNaN(numVal)) {
            onChange(Math.max(min, Math.min(max, numVal)));
        }
    };
    const handleSliderChange = (e) => {
        const val = parseFloat(e.target.value);
        setInputValue(val.toFixed(precision));
        onChange(val);
    };
    return (_jsxs("div", { className: "space-y-2 bg-slate-700/30 p-3 rounded-lg border border-slate-600 hover:border-slate-500 transition-colors", children: [_jsxs("div", { className: "flex justify-between items-start", children: [_jsx("label", { className: "text-sm font-bold text-slate-200 uppercase tracking-wider", children: label }), _jsx("span", { className: "text-xs text-slate-400", children: unit })] }), _jsxs("div", { className: "flex items-center gap-2", children: [_jsx("input", { type: "number", value: inputValue, onChange: handleInputChange, min: min, max: max, step: step, className: "flex-1 bg-slate-800 border border-cyan-500/50 rounded px-2 py-1 text-white font-mono text-sm focus:outline-none focus:border-cyan-400 focus:ring-1 focus:ring-cyan-400/50" }), _jsx("span", { className: "text-slate-400 text-xs font-mono w-8", children: unit })] }), _jsx("input", { type: "range", value: value, onChange: handleSliderChange, min: min, max: max, step: step, className: "w-full h-2 bg-slate-800 rounded-lg appearance-none cursor-pointer accent-cyan-500", style: {
                    background: `linear-gradient(to right, #1e293b 0%, #06b6d4 ${((value - min) / (max - min)) * 100}%, #1e293b ${((value - min) / (max - min)) * 100}%, #1e293b 100%)`,
                } }), _jsxs("div", { className: "flex justify-between text-xs text-slate-500 font-mono", children: [_jsx("span", { children: min }), _jsx("span", { className: "text-cyan-400", children: value.toFixed(precision) }), _jsx("span", { children: max })] }), description && (_jsx("p", { className: "text-xs text-slate-400 italic pt-1", children: description }))] }));
};
