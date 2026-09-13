// ============================================================
// SentinelCyber — Plotly Banking Channel Interdiction Matrix
// ============================================================

import { useMemo } from 'react';
import { PlotlyChart } from './PlotlyChart';
import Plotly from 'plotly.js-dist-min';

export function MuleCashOutFlowChart() {
  const { data, layout } = useMemo(() => {
    const banks = ['SBI', 'HDFC', 'ICICI', 'Axis Bank', 'PNB', 'Canara Bank', 'Bank of Baroda'];
    const alertVolumes = [142, 118, 96, 84, 72, 58, 49];
    const interdictedPercentages = [88.5, 91.2, 85.4, 82.1, 79.6, 75.8, 73.4];

    const plotData: Plotly.Data[] = [
      {
        x: banks,
        y: alertVolumes,
        name: 'Alerts Transmitted',
        type: 'bar',
        marker: {
          color: '#38bdf8',
          opacity: 0.85,
        },
        yaxis: 'y',
        hovertemplate: '%{x}<br>Alerts: <b>%{y}</b><extra></extra>',
      },
      {
        x: banks,
        y: interdictedPercentages,
        name: 'Interdiction Success Rate (%)',
        type: 'scatter',
        mode: 'lines+markers',
        line: { color: '#34d399', width: 2.5 },
        marker: { size: 7, color: '#10b981' },
        yaxis: 'y2',
        hovertemplate: '%{x}<br>Success: <b>%{y}%</b><extra></extra>',
      },
    ];

    const plotLayout: Partial<Plotly.Layout> = {
      title: {
        text: 'Nodal Bank Alert Volume vs Interdiction Success',
        font: { size: 12, color: '#e2e8f0' },
        x: 0.02,
        y: 0.95,
      },
      xaxis: {
        gridcolor: 'rgba(51, 65, 85, 0.4)',
        tickfont: { size: 10, color: '#94a3b8' },
      },
      yaxis: {
        title: { text: 'Alerts Count', font: { size: 10, color: '#38bdf8' } },
        gridcolor: 'rgba(51, 65, 85, 0.4)',
        tickfont: { size: 10, color: '#94a3b8' },
      },
      yaxis2: {
        title: { text: 'Success %', font: { size: 10, color: '#34d399' } },
        overlaying: 'y',
        side: 'right',
        range: [50, 100],
        showgrid: false,
        tickfont: { size: 10, color: '#94a3b8' },
      },
      legend: {
        orientation: 'h',
        x: 0.02,
        y: 1.15,
        font: { size: 10, color: '#94a3b8' },
      },
    };

    return { data: plotData, layout: plotLayout };
  }, []);

  return (
    <div className="w-full h-full min-h-[220px]">
      <PlotlyChart data={data} layout={layout} />
    </div>
  );
}
