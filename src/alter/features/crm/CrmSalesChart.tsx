import React, { useState } from 'react';
import type { CrmSalesMetricPoint, ThemeMode } from '../../types';

interface CrmSalesChartProps {
  theme: ThemeMode;
  series: CrmSalesMetricPoint[];
}

export const CrmSalesChart: React.FC<CrmSalesChartProps> = React.memo(({ theme, series }) => {
  const isDark = theme === 'dark';
  const [hoveredMonthIdx, setHoveredMonthIdx] = useState<number | null>(null);

  const textPrimary = isDark ? '#f8fafc' : '#0f172a';
  const textMuted = isDark ? '#94a3b8' : '#64748b';

  const plotLeft = 40;
  const plotRight = 392;
  const plotTop = 18;
  const plotBottom = 205;
  const plotWidth = plotRight - plotLeft;
  const plotHeight = plotBottom - plotTop;
  const maxVol = Math.max(160, ...series.map((s) => s.volumeK));
  const maxDeals = Math.max(80, ...series.map((s) => s.activeDeals));
  const stepX = series.length > 0 ? plotWidth / series.length : plotWidth;

  const linePoints = series
    .map((pt, i) => {
      const cx = plotLeft + stepX * i + stepX / 2;
      const cy = plotBottom - (pt.activeDeals / maxDeals) * plotHeight;
      return `${cx.toFixed(1)},${cy.toFixed(1)}`;
    })
    .join(' ');

  return (
    <div style={{ position: 'relative' }}>
      <svg viewBox="0 0 432 238" width="100%" style={{ maxHeight: 245, display: 'block' }}>
        <defs>
          <linearGradient id="crm-ombro-bar" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stopColor="#38BDF8" stopOpacity="0.92" />
            <stop offset="100%" stopColor="#3B82F6" stopOpacity="0.38" />
          </linearGradient>
        </defs>

        {[0, 0.25, 0.5, 0.75, 1].map((ratio) => {
          const y = plotBottom - ratio * plotHeight;
          const volTick = Math.round(ratio * maxVol);
          const dealTick = Math.round(ratio * maxDeals);
          return (
            <g key={ratio}>
              <line
                x1={plotLeft}
                y1={y}
                x2={plotRight}
                y2={y}
                stroke={isDark ? 'rgba(255,255,255,0.08)' : '#e2e8f0'}
                strokeDasharray={ratio === 0 ? undefined : '3 3'}
                strokeWidth="1"
              />
              <text x={plotLeft - 6} y={y + 3.5} textAnchor="end" fontSize="9.5" fontWeight="600" fill="#38BDF8">
                {volTick}k
              </text>
              <text x={plotRight + 6} y={y + 3.5} textAnchor="start" fontSize="9.5" fontWeight="600" fill="#FF6B00">
                {dealTick}
              </text>
            </g>
          );
        })}

        {series.map((pt, i) => {
          const barW = 14;
          const cx = plotLeft + stepX * i + stepX / 2;
          const barH = (pt.volumeK / maxVol) * plotHeight;
          const barY = plotBottom - barH;
          const isHovered = hoveredMonthIdx === i;
          return (
            <g
              key={pt.month}
              onMouseEnter={() => setHoveredMonthIdx(i)}
              onMouseLeave={() => setHoveredMonthIdx(null)}
              style={{ cursor: 'pointer' }}
            >
              <rect
                x={cx - barW / 2}
                y={barY}
                width={barW}
                height={barH}
                rx="3"
                fill="url(#crm-ombro-bar)"
                opacity={hoveredMonthIdx === null || isHovered ? 1 : 0.45}
              />
              <text
                x={cx}
                y={plotBottom + 16}
                textAnchor="middle"
                fontSize="9.5"
                fontWeight={isHovered ? '800' : '600'}
                fill={isHovered ? '#FF6B00' : textMuted}
              >
                {pt.month}
              </text>
            </g>
          );
        })}

        <polyline
          points={linePoints}
          fill="none"
          stroke="#FF6B00"
          strokeWidth="2.4"
          strokeLinecap="round"
          strokeLinejoin="round"
        />

        {series.map((pt, i) => {
          const cx = plotLeft + stepX * i + stepX / 2;
          const cy = plotBottom - (pt.activeDeals / maxDeals) * plotHeight;
          const isHovered = hoveredMonthIdx === i;
          return (
            <circle
              key={`pt-${pt.month}`}
              cx={cx}
              cy={cy}
              r={isHovered ? 5 : 3.3}
              fill={isDark ? '#181E30' : '#FFFFFF'}
              stroke="#FF6B00"
              strokeWidth={isHovered ? 2.6 : 2}
              style={{ pointerEvents: 'none' }}
            />
          );
        })}
      </svg>

      {hoveredMonthIdx !== null && series[hoveredMonthIdx] && (
        <div
          style={{
            position: 'absolute',
            top: 2,
            right: 44,
            padding: '4px 10px',
            borderRadius: 9999,
            backgroundColor: isDark ? 'rgba(15, 23, 42, 0.94)' : 'rgba(255, 255, 255, 0.96)',
            border: '1px solid rgba(255, 107, 0, 0.35)',
            fontSize: 10.5,
            fontWeight: 700,
            color: textPrimary,
            pointerEvents: 'none',
            boxShadow: '0 4px 12px rgba(0,0,0,0.15)',
          }}
        >
          {series[hoveredMonthIdx].month} : <span style={{ color: '#38BDF8' }}>{series[hoveredMonthIdx].volumeK} k€</span> ·{' '}
          <span style={{ color: '#FF6B00' }}>{series[hoveredMonthIdx].activeDeals} affaires</span>
        </div>
      )}
    </div>
  );
});
