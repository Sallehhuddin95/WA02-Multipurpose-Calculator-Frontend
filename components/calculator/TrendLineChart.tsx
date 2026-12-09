"use client";

import React, { useState } from "react";

import { formatCurrency } from "@/utils/format-currency";
import type { ChartColorToken } from "./VisualBreakdownBar";

const colorVarMap: Record<ChartColorToken, string> = {
  "chart-1": "var(--chart-1)",
  "chart-2": "var(--chart-2)",
  "chart-3": "var(--chart-3)",
  "chart-4": "var(--chart-4)",
  "chart-5": "var(--chart-5)",
};

export interface TrendSeries {
  readonly id: string;
  readonly label: string;
  readonly color: ChartColorToken;
  readonly values: readonly number[];
  readonly dashed?: boolean;
  readonly fillArea?: boolean;
}

export interface TrendLineChartProps {
  readonly title: string;
  readonly labels: readonly string[];
  readonly series: readonly TrendSeries[];
  readonly highlightIndex?: number | null;
  readonly highlightLabel?: string;
}

function formatCompactCurrency(value: number): string {
  const abs = Math.abs(value);
  const sign = value < 0 ? "-" : "";

  if (abs >= 1_000_000) {
    return `${sign}RM ${(abs / 1_000_000).toFixed(1)}M`;
  }
  if (abs >= 1_000) {
    return `${sign}RM ${Math.round(abs / 1_000)}k`;
  }
  return `${sign}RM ${Math.round(abs)}`;
}

export function TrendLineChart({
  highlightIndex = null,
  highlightLabel,
  labels,
  series,
  title,
}: Readonly<TrendLineChartProps>) {
  const [hoveredIndex, setHoveredIndex] = useState<number | null>(null);

  const count = labels.length;
  if (count < 2 || series.length === 0) {
    return null;
  }

  const allValues = series.flatMap((s) => s.values);
  const rawMin = Math.min(0, ...allValues);
  const rawMax = Math.max(...allValues, 1);
  const range = Math.max(rawMax - rawMin, 1);
  const paddedMax = rawMax + range * 0.08;
  const paddedMin = rawMin < 0 ? rawMin - range * 0.08 : 0;
  const domainSpan = Math.max(paddedMax - paddedMin, 1);

  const width = 600;
  const height = 220;
  const padLeft = 64;
  const padRight = 18;
  const padTop = 18;
  const padBottom = 30;
  const plotWidth = width - padLeft - padRight;
  const plotHeight = height - padTop - padBottom;

  const getX = (index: number) =>
    padLeft + (index / Math.max(count - 1, 1)) * plotWidth;
  const getY = (value: number) =>
    padTop + ((paddedMax - value) / domainSpan) * plotHeight;

  const tickCount = 4;
  const yTicks = Array.from({ length: tickCount }, (_, i) => {
    const ratio = i / (tickCount - 1);
    const val = paddedMax - ratio * domainSpan;
    return { value: val, y: getY(val) };
  });

  const activeIndex =
    hoveredIndex !== null && hoveredIndex < count ? hoveredIndex : count - 1;

  const xLabelIndices = Array.from(
    new Set([0, Math.floor((count - 1) / 2), count - 1]),
  );

  const ariaSummary = `${title}. ${labels[0]} to ${labels[count - 1]}. ${series
    .map(
      (s) =>
        `${s.label} ends at ${formatCurrency(s.values[count - 1] ?? 0)}`,
    )
    .join(", ")}.`;

  function handlePointerMove(event: React.MouseEvent<SVGSVGElement>) {
    const rect = event.currentTarget.getBoundingClientRect();
    if (rect.width <= 0) return;
    const relativeX = ((event.clientX - rect.left) / rect.width) * width;
    const ratio = Math.min(
      Math.max((relativeX - padLeft) / plotWidth, 0),
      1,
    );
    setHoveredIndex(Math.round(ratio * (count - 1)));
  }

  return (
    <div className="min-w-0">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <p className="text-xs font-semibold uppercase tracking-[0.14em] text-muted-foreground">
          {title}
        </p>
        <span className="rounded-full bg-surface-subtle px-2.5 py-0.5 text-xs font-semibold tabular-nums text-foreground">
          {labels[activeIndex]}
        </span>
      </div>

      <div className="mt-2.5 flex flex-wrap gap-2">
        {series.map((s) => (
          <div
            key={s.id}
            className="inline-flex items-center gap-1.5 rounded-full bg-surface-subtle/75 px-2.5 py-1 text-xs"
          >
            <span
              aria-hidden="true"
              style={{ backgroundColor: colorVarMap[s.color] }}
              className="size-2 rounded-full"
            />
            <span className="text-muted-foreground">{s.label}:</span>
            <span className="font-semibold tabular-nums text-foreground">
              {formatCurrency(s.values[activeIndex] ?? 0)}
            </span>
          </div>
        ))}
      </div>

      <div className="mt-3 w-full">
        <svg
          viewBox={`0 0 ${width} ${height}`}
          role="img"
          aria-label={title}
          onMouseMove={handlePointerMove}
          onMouseLeave={() => setHoveredIndex(null)}
          className="h-auto w-full overflow-visible select-none"
        >
          <title>{ariaSummary}</title>
          {yTicks.map((tick, index) => (
            <g key={index}>
              <line
                x1={padLeft}
                x2={width - padRight}
                y1={tick.y}
                y2={tick.y}
                stroke="var(--border)"
                strokeWidth="1"
                strokeDasharray="3 4"
              />
              <text
                x={padLeft - 8}
                y={tick.y + 4}
                textAnchor="end"
                fill="var(--muted-foreground)"
                fontSize="10.5"
              >
                {formatCompactCurrency(tick.value)}
              </text>
            </g>
          ))}

          {series.map((s) => {
            const points = s.values.map((v, i) => `${getX(i)},${getY(v)}`);
            const linePath = `M ${points.join(" L ")}`;
            const baseY = getY(Math.max(paddedMin, 0));
            const areaPath = `${linePath} L ${getX(count - 1)},${baseY} L ${getX(0)},${baseY} Z`;
            const strokeColor = colorVarMap[s.color];

            return (
              <g key={s.id}>
                {s.fillArea ? (
                  <path
                    d={areaPath}
                    fill={strokeColor}
                    fillOpacity="0.11"
                  />
                ) : null}
                <path
                  d={linePath}
                  fill="none"
                  stroke={strokeColor}
                  strokeWidth="2.5"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  strokeDasharray={s.dashed ? "5 5" : undefined}
                />
              </g>
            );
          })}

          {highlightIndex !== null &&
          highlightIndex >= 0 &&
          highlightIndex < count ? (
            <g>
              <line
                x1={getX(highlightIndex)}
                x2={getX(highlightIndex)}
                y1={padTop}
                y2={height - padBottom}
                stroke="var(--success)"
                strokeWidth="1.5"
                strokeDasharray="4 3"
              />
              {highlightLabel ? (
                <text
                  x={Math.min(Math.max(getX(highlightIndex), padLeft + 44), width - padRight - 44)}
                  y={padTop - 4}
                  textAnchor="middle"
                  fill="var(--success-foreground)"
                  fontSize="10.5"
                  fontWeight="600"
                >
                  {highlightLabel}
                </text>
              ) : null}
            </g>
          ) : null}

          {hoveredIndex !== null ? (
            <line
              x1={getX(activeIndex)}
              x2={getX(activeIndex)}
              y1={padTop}
              y2={height - padBottom}
              stroke="var(--primary)"
              strokeOpacity="0.4"
              strokeWidth="1.5"
            />
          ) : null}

          {series.map((s) => {
            const val = s.values[activeIndex];
            if (val === undefined) return null;
            return (
              <circle
                key={`${s.id}-dot`}
                cx={getX(activeIndex)}
                cy={getY(val)}
                r="4.5"
                fill="var(--card)"
                stroke={colorVarMap[s.color]}
                strokeWidth="2.5"
              />
            );
          })}

          {xLabelIndices.map((idx) => (
            <text
              key={idx}
              x={getX(idx)}
              y={height - 8}
              textAnchor={
                idx === 0
                  ? "start"
                  : idx === count - 1
                    ? "end"
                    : "middle"
              }
              fill="var(--muted-foreground)"
              fontSize="10.5"
            >
              {labels[idx]}
            </text>
          ))}
        </svg>
      </div>
    </div>
  );
}
