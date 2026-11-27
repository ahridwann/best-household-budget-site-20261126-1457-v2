// Hand-drawn SVG charts: a spending donut and a monthly bar chart.
// No library, no canvas — plain SVG strings the pages drop into place,
// so the charts work wherever the page works.

import { formatRupiah } from './format.js';

// A donut from { label, value, colour } slices. Each slice is a circle
// stroke whose dash pattern covers its share of the ring; the ring
// starts at the top and runs clockwise.
export function donutSVG(slices, size = 200) {
  const radius = 80;
  const circumference = 2 * Math.PI * radius;
  const total = slices.reduce((sum, s) => sum + (Number(s.value) || 0), 0);
  let offset = 0;
  const rings = slices.map((slice) => {
    const share = total > 0 ? (Number(slice.value) || 0) / total : 0;
    const length = Math.max(0, share * circumference - (share > 0 ? 2 : 0));
    const ring = `<circle cx="100" cy="100" r="${radius}" fill="none" stroke="${slice.colour}" stroke-width="34" stroke-dasharray="${length.toFixed(2)} ${circumference.toFixed(2)}" stroke-dashoffset="${(-offset).toFixed(2)}" />`;
    offset += share * circumference;
    return ring;
  }).join('');
  const centre = total > 0
    ? `<text x="100" y="96" text-anchor="middle" class="donut-total">${formatRupiah(total)}</text><text x="100" y="118" text-anchor="middle" class="donut-caption">planned this month</text>`
    : `<text x="100" y="106" text-anchor="middle" class="donut-caption">nothing planned yet</text>`;
  return `<svg viewBox="0 0 200 200" width="${size}" height="${size}" role="img" aria-label="Spending donut">${rings}${centre}</svg>`;
}

// Vertical bars from { label, value, key, note } entries. The tallest
// bar fills the chart; every bar carries its key so the page can make
// it clickable. Values are labelled on top in compact rupiah.
export function barsSVG(entries, height = 220) {
  const width = 560;
  const topPad = 28;
  const bottomPad = 30;
  const max = Math.max(...entries.map((e) => Number(e.value) || 0), 1);
  const slot = width / entries.length;
  const barWidth = Math.min(64, slot * 0.62);
  const plotHeight = height - topPad - bottomPad;
  const bars = entries.map((entry, i) => {
    const value = Number(entry.value) || 0;
    const barHeight = Math.max(2, (value / max) * plotHeight);
    const x = slot * i + (slot - barWidth) / 2;
    const y = topPad + (plotHeight - barHeight);
    const label = formatRupiah(value).replace('Rp ', 'Rp ');
    return `<g class="bar" data-month="${entry.key}" tabindex="0" role="button" aria-label="Edit ${entry.label}: ${label}"><rect x="${x.toFixed(1)}" y="${y.toFixed(1)}" width="${barWidth.toFixed(1)}" height="${barHeight.toFixed(1)}" rx="4" fill="${entry.colour || '#0f766e'}" /><text x="${(x + barWidth / 2).toFixed(1)}" y="${(y - 8).toFixed(1)}" text-anchor="middle" class="bar-value">${label}</text><text x="${(x + barWidth / 2).toFixed(1)}" y="${(height - 10).toFixed(1)}" text-anchor="middle" class="bar-label">${entry.label}</text></g>`;
  }).join('');
  const note = entries.some((e) => e.note)
    ? `<text x="0" y="${(height - 0).toFixed(0)}" class="bar-note"></text>` : '';
  return `<svg viewBox="0 0 ${width} ${height}" width="100%" height="${height}" role="img" aria-label="Monthly spending bar chart">${bars}${note}</svg>`;
}

// A thin horizontal bar for one planned-vs-spent pair: the planned
// amount is the track, the spent amount the fill.
export function planBarSVG(planned, spent, colour) {
  const pct = planned > 0 ? Math.min(100, (spent / planned) * 100) : 0;
  return `<svg viewBox="0 0 200 10" width="100%" height="10" aria-hidden="true"><rect x="0" y="0" width="200" height="10" rx="5" fill="#e9e0cd" /><rect x="0" y="0" width="${(pct * 2).toFixed(1)}" height="10" rx="5" fill="${colour}" /></svg>`;
}
