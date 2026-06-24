import { jsx as _jsx, jsxs as _jsxs } from "react/jsx-runtime";
/**
 * @file ThrustRequiredChart.tsx
 * @description Interactive thrust required vs velocity chart using Recharts
 */
import { useMemo } from 'react';
import { Line, XAxis, YAxis, CartesianGrid, Tooltip, Legend, ResponsiveContainer, ReferenceLine, ComposedChart, } from 'recharts';
export const ThrustRequiredChart = ({ result, minDragVelocity, maxEnduranceVelocity, unitSystem, }) => {
    const velocityUnit = unitSystem === 'metric' ? 'm/s' : 'knots';
    const thrustUnit = unitSystem === 'metric' ? 'N' : 'lbf';
    const chartData = useMemo(() => {
        if (!result)
            return [];
        return result.thrustRequired.map((point) => ({
            velocity: parseFloat(point.velocity.toFixed(2)),
            thrust: parseFloat(point.thrust.toFixed(2)),
        }));
    }, [result]);
    if (!result) {
        return (_jsx("div", { className: "w-full h-96 flex items-center justify-center bg-slate-800 rounded-lg border border-slate-700 text-slate-400", children: _jsx("p", { children: "Calculate lift/drag analysis to see thrust required curve" }) }));
    }
    return (_jsxs("div", { className: "w-full bg-slate-800 rounded-lg border border-slate-700 p-4", children: [_jsx("h3", { className: "text-lg font-bold text-sky-400 mb-4", children: "Thrust Required vs Velocity" }), _jsx(ResponsiveContainer, { width: "100%", height: 400, children: _jsxs(ComposedChart, { data: chartData, margin: { top: 5, right: 30, left: 0, bottom: 50 }, children: [_jsx(CartesianGrid, { strokeDasharray: "3 3", stroke: "#475569" }), _jsx(XAxis, { dataKey: "velocity", label: { value: `Velocity (${velocityUnit})`, position: 'insideBottomRight', offset: -10 }, tick: { fill: '#cbd5e1' } }), _jsx(YAxis, { label: { value: `Thrust (${thrustUnit})`, angle: -90, position: 'insideLeft' }, tick: { fill: '#cbd5e1' } }), _jsx(Tooltip, { contentStyle: { backgroundColor: '#1e293b', border: '1px solid #475569' }, cursor: { stroke: '#0ea5e9' }, formatter: (value) => [value.toFixed(2), ''] }), _jsx(Legend, {}), _jsx(Line, { type: "monotone", dataKey: "thrust", stroke: "#0ea5e9", strokeWidth: 2, dot: false, name: "Thrust Required", isAnimationActive: true }), _jsx(ReferenceLine, { x: minDragVelocity, stroke: "#10b981", strokeDasharray: "5 5", label: {
                                value: `V_min_drag: ${minDragVelocity.toFixed(1)}`,
                                position: 'top',
                                fill: '#10b981',
                                fontSize: 11,
                            } }), _jsx(ReferenceLine, { x: maxEnduranceVelocity, stroke: "#f59e0b", strokeDasharray: "5 5", label: {
                                value: `V_max_endurance: ${maxEnduranceVelocity.toFixed(1)}`,
                                position: 'top',
                                fill: '#f59e0b',
                                fontSize: 11,
                            } })] }) }), _jsxs("div", { className: "mt-4 grid grid-cols-2 gap-3", children: [_jsxs("div", { className: "bg-slate-700 rounded p-3 border-l-4 border-green-500", children: [_jsx("p", { className: "text-xs text-slate-400", children: "Minimum Drag Velocity" }), _jsxs("p", { className: "text-lg font-mono font-bold text-green-400", children: [minDragVelocity.toFixed(2), " ", velocityUnit] })] }), _jsxs("div", { className: "bg-slate-700 rounded p-3 border-l-4 border-amber-500", children: [_jsx("p", { className: "text-xs text-slate-400", children: "Max Endurance Velocity" }), _jsxs("p", { className: "text-lg font-mono font-bold text-amber-400", children: [maxEnduranceVelocity.toFixed(2), " ", velocityUnit] })] })] })] }));
};
