"use client";
import { ArcElement, BarElement, CategoryScale, Chart, Filler, Legend, LinearScale, LineElement, PointElement, Tooltip } from "chart.js";
import { useEffect, useState } from "react";
import { Bar, Line } from "react-chartjs-2";
import { motionOK } from "./gsap";

Chart.register(ArcElement, BarElement, CategoryScale, Filler, Legend, LinearScale, LineElement, PointElement, Tooltip);

export interface Series { label: string; data: number[]; token: "--use" | "--solar" | "--third" }

/** Reads theme colours from CSS so charts follow dark and light mode. */
function useTheme() {
  const [, bump] = useState(0);
  useEffect(() => {
    const f = () => bump((n) => n + 1);
    f();
    window.addEventListener("shai-theme", f);
    return () => window.removeEventListener("shai-theme", f);
  }, []);
  return (v: string) => (typeof window === "undefined" ? "#888" : getComputedStyle(document.documentElement).getPropertyValue(v).trim());
}

export function EnergyChart({ labels, series, kind, horizontal, height = 260 }: { labels: string[]; series: Series[]; kind: "line" | "bar"; horizontal?: boolean; height?: number }) {
  const css = useTheme();
  const data = {
    labels,
    datasets: series.map((s) => ({
      label: s.label, data: s.data, borderColor: css(s.token), backgroundColor: kind === "line" ? css(s.token) + "22" : css(s.token),
      borderWidth: kind === "line" ? 2 : 0, fill: kind === "line", tension: 0.3, pointRadius: 0, pointHoverRadius: 5, borderRadius: 4, maxBarThickness: 22,
    })),
  };
  const axis = { grid: { color: css("--line") }, border: { display: false }, ticks: { color: css("--muted"), maxRotation: 0, autoSkipPadding: 12 } };
  const options = {
    responsive: true, maintainAspectRatio: false, indexAxis: horizontal ? ("y" as const) : ("x" as const),
    animation: motionOK() ? { duration: 900, easing: "easeOutQuart" as const } : (false as const),
    interaction: { mode: "index" as const, intersect: false, axis: horizontal ? ("y" as const) : ("x" as const) },
    plugins: { legend: { display: series.length > 1, labels: { color: css("--ink"), usePointStyle: true } }, tooltip: { callbacks: { label: (c: any) => ` ${c.dataset.label}: ${Number(c.raw).toFixed(2)} kWh` } } },
    scales: { x: { ...axis, beginAtZero: true }, y: { ...axis, beginAtZero: true } },
  };
  const Comp = kind === "line" ? Line : Bar;
  return <div style={{ height }}><Comp data={data} options={options as any} aria-label={series.map((s) => s.label).join(" and ") + " in kilowatt hours"} role="img" /></div>;
}
