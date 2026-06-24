import { jsx as _jsx, jsxs as _jsxs } from "react/jsx-runtime";
/**
 * @file ExportPanel.tsx
 * @description Export dialog for CSV, JSON, CAD, and flight controller exports
 */
import { useState } from 'react';
import { Download, FileJson, FileText, Cpu, Copy } from 'lucide-react';
import { useAeroStore } from '../../store/useAeroStore';
export const ExportPanel = () => {
    const { exportToJson, exportToCsv, exportGeometryToClipboard, exportToPixhawk } = useAeroStore();
    const [showExportMenu, setShowExportMenu] = useState(false);
    const [copyFeedback, setCopyFeedback] = useState('');
    const handleExportJson = () => {
        const jsonData = exportToJson();
        const blob = new Blob([jsonData], { type: 'application/json' });
        const url = URL.createObjectURL(blob);
        const link = document.createElement('a');
        link.href = url;
        link.download = `uav-aero-config-${new Date().toISOString().slice(0, 10)}.json`;
        link.click();
        URL.revokeObjectURL(url);
        setShowExportMenu(false);
    };
    const handleExportCsv = () => {
        const csvData = exportToCsv();
        const blob = new Blob([csvData], { type: 'text/csv;charset=utf-8;' });
        const url = URL.createObjectURL(blob);
        const link = document.createElement('a');
        link.href = url;
        link.download = `uav-aero-analysis-${new Date().toISOString().slice(0, 10)}.csv`;
        link.click();
        URL.revokeObjectURL(url);
        setShowExportMenu(false);
    };
    const handleCadExport = () => {
        exportGeometryToClipboard();
        setCopyFeedback('CAD parameters copied to clipboard!');
        setTimeout(() => setCopyFeedback(''), 3000);
        setShowExportMenu(false);
    };
    const handlePixhawkExport = () => {
        exportToPixhawk();
        setCopyFeedback('Pixhawk config copied to clipboard!');
        setTimeout(() => setCopyFeedback(''), 3000);
        setShowExportMenu(false);
    };
    return (_jsxs("div", { className: "relative", children: [_jsxs("button", { onClick: () => setShowExportMenu(!showExportMenu), className: "flex items-center gap-2 bg-sky-600 hover:bg-sky-700 text-white font-bold py-2 px-4 rounded-lg transition-colors", children: [_jsx(Download, { size: 18 }), "Export"] }), showExportMenu && (_jsxs("div", { className: "absolute right-0 mt-2 w-56 bg-slate-800 border border-slate-700 rounded-lg shadow-lg z-10 overflow-hidden", children: [_jsx("div", { className: "px-4 py-3 border-b border-slate-700 bg-slate-900/50", children: _jsx("p", { className: "text-sm font-bold text-slate-300 uppercase tracking-wider", children: "Export Options" }) }), _jsxs("button", { onClick: handleExportJson, className: "w-full text-left px-4 py-3 hover:bg-slate-700/50 flex items-center gap-3 transition-colors", children: [_jsx(FileJson, { size: 18, className: "text-blue-400" }), _jsxs("div", { children: [_jsx("div", { className: "font-semibold text-sm", children: "JSON Config" }), _jsx("div", { className: "text-xs text-slate-400", children: "Flight controller ready" })] })] }), _jsxs("button", { onClick: handleExportCsv, className: "w-full text-left px-4 py-3 hover:bg-slate-700/50 flex items-center gap-3 transition-colors border-t border-slate-700", children: [_jsx(FileText, { size: 18, className: "text-green-400" }), _jsxs("div", { children: [_jsx("div", { className: "font-semibold text-sm", children: "CSV Data" }), _jsx("div", { className: "text-xs text-slate-400", children: "Analysis & curves" })] })] }), _jsxs("button", { onClick: handleCadExport, className: "w-full text-left px-4 py-3 hover:bg-slate-700/50 flex items-center gap-3 transition-colors border-t border-slate-700", children: [_jsx(Copy, { size: 18, className: "text-amber-400" }), _jsxs("div", { children: [_jsx("div", { className: "font-semibold text-sm", children: "CAD Parameters" }), _jsx("div", { className: "text-xs text-slate-400", children: "SolidWorks, NX format" })] })] }), _jsxs("button", { onClick: handlePixhawkExport, className: "w-full text-left px-4 py-3 hover:bg-slate-700/50 flex items-center gap-3 transition-colors border-t border-slate-700", children: [_jsx(Cpu, { size: 18, className: "text-cyan-400" }), _jsxs("div", { children: [_jsx("div", { className: "font-semibold text-sm", children: "Pixhawk Config" }), _jsx("div", { className: "text-xs text-slate-400", children: "ArduPlane parameters" })] })] }), copyFeedback && (_jsxs("div", { className: "px-4 py-2 bg-green-900/20 border-t border-slate-700 text-green-400 text-xs text-center", children: ["\u2713 ", copyFeedback] }))] }))] }));
};
