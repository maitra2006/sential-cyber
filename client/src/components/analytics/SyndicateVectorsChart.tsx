// ============================================================
// SentinelCyber — Plotly Cybercrime Vectors Breakdown
// ============================================================

import { useMemo } from 'react';
import { PlotlyChart } from './PlotlyChart';
import Plotly from 'plotly.js-dist-min';

export function SyndicateVectorsChart() {
  const { data, layout } = useMemo(() => {
    const categories = [
      'Digital Arrest',
      'UPI Phishing',
      'Task / Job Scam',
      'Instant Loan App',
      'SIM Swap Ring',
      'Crypto Mule Exfil',
    ];

    // Volume in Lakhs INR and incident counts
    const exposureValues = [245, 180, 135, 95, 78, 62];
    const frozenValues = [182, 125, 92, 45, 52, 28];

    const plotData: Plotly.Data[] = [
      {
        x: categories,
        y: exposureValues,
        name: 'Reported Exposure (₹ Lakhs)',
        type: 'bar',
        marker: {
          color: '#0284c7',
          opacity: 0.85,
        },
        hovertemplate: '%{x}<br>Reported: <b>₹%{y} L</b><extra></extra>',
      },
      {
        x: categories,
        y: frozenValues,
        name: 'Preemptively Frozen (₹ Lakhs)',
        type: 'bar',
        marker: {
          color: '#10b981',
          opacity: 0.9,
        },
        hovertemplate: '%{x}<br>Frozen: <b>₹%{y} L</b><extra></extra>',
      },
    ];

    const plotLayout: Partial<Plotly.Layout> = {
      title: {
        text: 'Syndicate Modus Operandi & Recovery Ratio',
        font: { size: 12, color: '#e2e8f0' },
        x: 0.02,
        y: 0.95,
      },
      barmode: 'group',
      bargap: 0.25,
      bargroupgap: 0.1,
      xaxis: {
        gridcolor: 'rgba(51, 65, 85, 0.4)',
        tickfont: { size: 10, color: '#94a3b8' },
      },
      yaxis: {
        title: { text: '₹ in Lakhs', font: { size: 10, color: '#94a3b8' } },
        gridcolor: 'rgba(51, 65, 85, 0.4)',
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
