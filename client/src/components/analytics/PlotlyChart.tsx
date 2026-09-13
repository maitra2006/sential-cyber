// ============================================================
// SentinelCyber — Plotly Chart React Wrapper
// ============================================================

import React, { useEffect, useRef } from 'react';
import Plotly from 'plotly.js-dist-min';

export interface PlotlyChartProps {
  data: Plotly.Data[];
  layout?: Partial<Plotly.Layout>;
  config?: Partial<Plotly.Config>;
  className?: string;
  style?: React.CSSProperties;
}

export function PlotlyChart({ data, layout, config, className, style }: PlotlyChartProps) {
  const containerRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const el = containerRef.current;
    if (!el) return;

    const baseDarkLayout: Partial<Plotly.Layout> = {
      paper_bgcolor: 'transparent',
      plot_bgcolor: 'transparent',
      font: {
        family: 'Inter, system-ui, sans-serif',
        color: '#94a3b8',
        size: 11,
      },
      margin: { t: 30, r: 20, l: 45, b: 35 },
      autosize: true,
      hoverlabel: {
        bgcolor: '#0f172a',
        bordercolor: '#06b6d4',
        font: {
          family: 'JetBrains Mono, monospace',
          color: '#f8fafc',
          size: 11,
        },
      },
      ...layout,
    };

    const defaultConfig: Partial<Plotly.Config> = {
      responsive: true,
      displayModeBar: true,
      displaylogo: false,
      modeBarButtonsToRemove: [
        'sendDataToCloud',
        'lasso2d',
        'select2d',
        'toggleSpikelines',
        'hoverClosestCartesian',
        'hoverCompareCartesian',
      ],
      toImageButtonOptions: {
        format: 'png',
        filename: 'sentinel_cyber_intel_plot',
        height: 500,
        width: 800,
        scale: 2,
      },
      ...config,
    };

    Plotly.newPlot(el, data, baseDarkLayout, defaultConfig);

    const handleResize = () => {
      if (el) {
        Plotly.Plots.resize(el);
      }
    };

    window.addEventListener('resize', handleResize);

    return () => {
      window.removeEventListener('resize', handleResize);
      if (el) {
        Plotly.purge(el);
      }
    };
  }, [data, layout, config]);

  return <div ref={containerRef} className={className} style={{ width: '100%', height: '100%', ...style }} />;
}
