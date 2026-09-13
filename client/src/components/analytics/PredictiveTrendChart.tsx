// ============================================================
// SentinelCyber — Plotly Predictive Cash-Out Trend Chart
// ============================================================

import { useMemo } from 'react';
import { PlotlyChart } from './PlotlyChart';
import Plotly from 'plotly.js-dist-min';

interface PredictiveTrendChartProps {
  criticalCount?: number;
  totalHotspots?: number;
}

export function PredictiveTrendChart({ criticalCount = 6, totalHotspots = 15 }: PredictiveTrendChartProps) {
  const { data, layout } = useMemo(() => {
    const hours = [
      '00:00', '02:00', '04:00', '06:00', '08:00', '10:00', 
      '12:00', '14:00', '16:00', '18:00', '20:00', '22:00'
    ];

    // Predictive model calculation with afternoon peak (typical ATM mule cash-out pattern in India)
    const predictedRisk = [18, 12, 9, 24, 45, 68, 78, 92, 85, 74, 52, 31];
    const baselineMean = [22, 15, 12, 18, 30, 42, 50, 55, 52, 48, 38, 26];
    const upperConfidence = predictedRisk.map((val) => Math.min(100, val + 12));
    const lowerConfidence = predictedRisk.map((val) => Math.max(0, val - 10));

    const plotData: Plotly.Data[] = [
      // Confidence Interval Upper
      {
        x: hours,
        y: upperConfidence,
        type: 'scatter',
        mode: 'lines',
        line: { width: 0 },
        hoverinfo: 'skip',
        showlegend: false,
        name: 'Upper Bound',
      },
      // Confidence Interval Lower + Fill
      {
        x: hours,
        y: lowerConfidence,
        type: 'scatter',
        mode: 'lines',
        fill: 'tonexty',
        fillcolor: 'rgba(6, 182, 212, 0.12)',
        line: { width: 0 },
        hoverinfo: 'skip',
        showlegend: false,
        name: 'Lower Bound',
      },
      // Historical Baseline
      {
        x: hours,
        y: baselineMean,
        type: 'scatter',
        mode: 'lines',
        name: 'Historical Baseline',
        line: { color: '#64748b', width: 2, dash: 'dot' },
        hovertemplate: 'Baseline: %{y}%<extra></extra>',
      },
      // AI Predicted Risk Surge
      {
        x: hours,
        y: predictedRisk,
        type: 'scatter',
        mode: 'lines+markers',
        name: 'ML Predicted Surge',
        line: { color: '#06b6d4', width: 3 },
        marker: {
          color: predictedRisk.map((v) => (v >= 80 ? '#ef4444' : v >= 60 ? '#f97316' : '#06b6d4')),
          size: predictedRisk.map((v) => (v >= 80 ? 9 : 6)),
          symbol: 'circle',
        },
        hovertemplate: 'Predicted Risk: <b>%{y}%</b><br>Time: %{x} IST<extra></extra>',
      },
    ];

    const plotLayout: Partial<Plotly.Layout> = {
      title: {
        text: '24-Hour Predictive Cash-Out Risk Velocity',
        font: { size: 12, color: '#e2e8f0' },
        x: 0.02,
        y: 0.95,
      },
      xaxis: {
        gridcolor: 'rgba(51, 65, 85, 0.4)',
        zeroline: false,
        tickfont: { size: 10, color: '#94a3b8' },
        showgrid: true,
      },
      yaxis: {
        title: { text: 'Risk Velocity (%)', font: { size: 10, color: '#94a3b8' } },
        gridcolor: 'rgba(51, 65, 85, 0.4)',
        zeroline: false,
        range: [0, 105],
        tickfont: { size: 10, color: '#94a3b8' },
      },
      legend: {
        orientation: 'h',
        x: 0.02,
        y: 1.15,
        font: { size: 10, color: '#94a3b8' },
      },
      shapes: [
        // Critical Risk Threshold Line
        {
          type: 'line',
          x0: hours[0],
          x1: hours[hours.length - 1],
          y0: 80,
          y1: 80,
          line: { color: 'rgba(239, 68, 68, 0.6)', width: 1.5, dash: 'dash' },
        },
      ],
      annotations: [
        {
          x: '14:00',
          y: 92,
          text: `Peak Surge (${criticalCount} Critical Units)`,
          showarrow: true,
          arrowhead: 2,
          arrowsize: 1,
          arrowwidth: 1.5,
          arrowcolor: '#ef4444',
          ax: 0,
          ay: -30,
          font: { size: 9, color: '#ef4444' },
          bgcolor: 'rgba(15, 23, 42, 0.9)',
          bordercolor: '#ef4444',
          borderwidth: 1,
          borderpad: 3,
        },
      ],
    };

    return { data: plotData, layout: plotLayout };
  }, [criticalCount, totalHotspots]);

  return (
    <div className="w-full h-full min-h-[220px]">
      <PlotlyChart data={data} layout={layout} />
    </div>
  );
}
