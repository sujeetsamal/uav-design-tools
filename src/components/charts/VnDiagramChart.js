import { jsx as _jsx, jsxs as _jsxs } from "react/jsx-runtime";
/**
 * @file VnDiagramChart.tsx
 * @description Interactive V-n diagram visualization using Recharts
 */
import { useMemo } from 'react';
import { ComposedChart, Line, XAxis, YAxis, CartesianGrid, Tooltip, Legend, ResponsiveContainer, ReferenceLine, } from 'recharts';
export const VnDiagramChart = ({ result, unitSystem, }) => {
    const velocityUnit = unitSystem === 'metric' ? 'm/s' : 'knots';
    const chartData = useMemo(() => {
        if (!result)
            return [];
        // Merge all curves into a single dataset
        const data = [];
        // Positive stall curve
        result.stallCurvePositive.forEach((point, idx) => {
            data.push({
                velocity: point.velocity,
                stallPositive: point.loadFactor,
                key: `pos-${idx}`,
            });
        });
        // Negative stall curve
        result.stallCurveNegative.forEach((point) => {
            const existing = data.find((d) => Math.abs(d.velocity - point.velocity) < 0.1);
            if (existing) {
                existing.stallNegative = point.loadFactor;
            }
            else {
                data.push({
                    velocity: point.velocity,
                    stallNegative: point.loadFactor,
                });
            }
        });
        // Gust envelope
        result.gustEnvelope.forEach((point) => {
            const existing = data.find((d) => Math.abs(d.velocity - point.velocity) < 0.1);
            if (existing) {
                existing.gust = point.loadFactor;
            }
            else {
                data.push({
                    velocity: point.velocity,
                    gust: point.loadFactor,
                });
            }
        });
        return data.sort((a, b) => a.velocity - b.velocity);
    }, [result]);
    if (!result) {
        return (_jsx("div", { className: "w-full h-96 flex items-center justify-center bg-slate-800 rounded-lg border border-slate-700 text-slate-400", children: _jsx("p", { children: "Calculate V-n diagram to see envelope" }) }));
    }
    return (_jsxs("div", { className: "w-full bg-slate-800 rounded-lg border border-slate-700 p-4 space-y-4", children: [_jsx("h3", { className: "text-lg font-bold text-sky-400", children: "V-n Diagram (Maneuver & Gust Envelope)" }), _jsx(ResponsiveContainer, { width: "100%", height: 450, children: _jsxs(ComposedChart, { data: chartData, margin: { top: 5, right: 30, left: 0, bottom: 50 }, children: [_jsx(CartesianGrid, { strokeDasharray: "3 3", stroke: "#475569" }), _jsx(XAxis, { dataKey: "velocity", label: {
                                value: `Velocity (${velocityUnit})`,
                                position: 'insideBottomRight',
                                offset: -10,
                            }, tick: { fill: '#cbd5e1' } }), _jsx(YAxis, { label: { value: 'Load Factor (g)', angle: -90, position: 'insideLeft' }, tick: { fill: '#cbd5e1' } }), _jsx(Tooltip, { contentStyle: { backgroundColor: '#1e293b', border: '1px solid #475569' }, cursor: { stroke: '#0ea5e9' } }), _jsx(Legend, {}), _jsx(Line, { type: "monotone", dataKey: "stallPositive", stroke: "#ef4444", strokeWidth: 2.5, dot: false, name: "Positive Stall Curve", connectNulls: true }), _jsx(Line, { type: "monotone", dataKey: "stallNegative", stroke: "#8b5cf6", strokeWidth: 2.5, dot: false, name: "Negative Stall Curve", connectNulls: true }), _jsx(Line, { type: "monotone", dataKey: "gust", stroke: "#f59e0b", strokeWidth: 2, strokeDasharray: "5 5", dot: false, name: "Gust Envelope", connectNulls: true }), _jsx(ReferenceLine, { x: result.designPoints.vs.v, stroke: "#10b981", strokeDasharray: "3 3", label: {
                                value: `VS: ${result.designPoints.vs.v.toFixed(1)}`,
                                position: 'top',
                                fill: '#10b981',
                                fontSize: 10,
                            } }), _jsx(ReferenceLine, { x: result.designPoints.va.v, stroke: "#3b82f6", strokeDasharray: "3 3", label: {
                                value: `VA: ${result.designPoints.va.v.toFixed(1)}`,
                                position: 'top',
                                fill: '#3b82f6',
                                fontSize: 10,
                            } }), _jsx(ReferenceLine, { x: result.designPoints.vc.v, stroke: "#ec4899", strokeDasharray: "3 3", label: {
                                value: `VC: ${result.designPoints.vc.v.toFixed(1)}`,
                                position: 'top',
                                fill: '#ec4899',
                                fontSize: 10,
                            } }), _jsx(ReferenceLine, { x: result.designPoints.vd.v, stroke: "#f97316", strokeDasharray: "3 3", label: {
                                value: `VD: ${result.designPoints.vd.v.toFixed(1)}`,
                                position: 'top',
                                fill: '#f97316',
                                fontSize: 10,
                            } }), _jsx(ReferenceLine, { y: 0, stroke: "#64748b", strokeWidth: 1 })] }) }), _jsx("div", { className: "grid grid-cols-2 md:grid-cols-4 gap-2", children: [
                    { label: 'VS (Stall)', value: result.designPoints.vs.v, color: 'green' },
                    { label: 'VA (Maneuvering)', value: result.designPoints.va.v, color: 'blue' },
                    { label: 'VC (Cruise)', value: result.designPoints.vc.v, color: 'pink' },
                    { label: 'VD (Dive)', value: result.designPoints.vd.v, color: 'orange' },
                ].map((point) => (_jsxs("div", { className: `bg-slate-700 rounded p-2 border-l-4 border-${point.color}-500`, children: [_jsx("p", { className: "text-xs text-slate-400", children: point.label }), _jsxs("p", { className: `text-base font-mono font-bold text-${point.color}-400`, children: [point.value.toFixed(1), " ", velocityUnit] })] }, point.label))) }), _jsxs("div", { className: "bg-slate-700 rounded p-3 border-l-4 border-sky-500", children: [_jsx("p", { className: "text-xs text-slate-400", children: "Safety Margin" }), _jsxs("p", { className: "text-lg font-mono font-bold text-sky-400", children: [result.safetyMargin.toFixed(1), "%"] })] })] }));
};
