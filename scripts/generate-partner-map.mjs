// Draws the Munich map for the partners section (public/images/partner-map.svg) in
// our colours from OpenStreetMap data. Only needed when mapArea in data/partners.ts
// changes, not when a partner is added:
//   node scripts/generate-partner-map.mjs      (Node 22.18 or newer)
// The map data is © OpenStreetMap contributors (ODbL); the page shows that credit.
import { writeFile } from "node:fs/promises";
import { mapArea } from "../data/partners.ts";

const { west, east, south, north } = mapArea;
const W = 1200;
const H = Math.round((W * (north - south)) / ((east - west) * Math.cos((((north + south) / 2) * Math.PI) / 180)));
const x = (lon) => ((lon - west) / (east - west)) * W;
const y = (lat) => ((north - lat) / (north - south)) * H;

const box = `${south},${west},${north},${east}`;
const query = `[out:json][timeout:90];(
  way["highway"~"^(motorway|trunk|primary|secondary|tertiary|residential|living_street|unclassified|pedestrian)(_link)?$"](${box});
  way["railway"="rail"]["service"!~"."](${box});
  way["natural"="water"](${box}); relation["natural"="water"](${box});
  way["leisure"~"^(park|garden)$"](${box}); relation["leisure"="park"](${box});
  way["landuse"~"^(forest|grass|cemetery|recreation_ground)$"](${box});
  relation["landuse"~"^(forest|cemetery)$"](${box});
);out geom;`;

async function load() {
  for (const host of ["https://overpass-api.de", "https://overpass.kumi.systems"]) {
    const res = await fetch(`${host}/api/interpreter`, {
      method: "POST",
      headers: { "User-Agent": "static-map-builder/1.0", "Content-Type": "application/x-www-form-urlencoded" },
      body: new URLSearchParams({ data: query }),
    }).catch(() => null);
    if (res?.ok) return (await res.json()).elements;
    console.warn(`${host}: ${res?.status ?? "no answer"}`);
  }
  throw new Error("OpenStreetMap data could not be loaded. Please try again later.");
}

// Drops points that would not be visible (Douglas-Peucker).
function simplify(points, tolerance = 0.7) {
  if (points.length < 3) return points;
  const [a, b] = [points[0], points.at(-1)];
  const length = Math.hypot(b[0] - a[0], b[1] - a[1]);
  let far = 0;
  let index = 0;
  for (let i = 1; i < points.length - 1; i++) {
    const p = points[i];
    const d = length
      ? Math.abs((b[0] - a[0]) * (a[1] - p[1]) - (a[0] - p[0]) * (b[1] - a[1])) / length
      : Math.hypot(p[0] - a[0], p[1] - a[1]);
    if (d > far) [far, index] = [d, i];
  }
  if (far <= tolerance) return [a, b];
  return [...simplify(points.slice(0, index + 1), tolerance).slice(0, -1), ...simplify(points.slice(index), tolerance)];
}

const toPath = (geometry) =>
  "M" + simplify(geometry.map((p) => [x(p.lon), y(p.lat)])).map(([a, b]) => `${a.toFixed(1)} ${b.toFixed(1)}`).join("L");

// Joins the pieces of a large area (e.g. the Isar) into closed rings.
function rings(members) {
  const key = (p) => `${p.lat},${p.lon}`;
  const open = members.filter((m) => m.type === "way" && m.geometry).map((m) => [...m.geometry]);
  const done = [];
  while (open.length) {
    let ring = open.pop();
    while (key(ring[0]) !== key(ring.at(-1))) {
      const end = key(ring.at(-1));
      const i = open.findIndex((g) => key(g[0]) === end || key(g.at(-1)) === end);
      if (i < 0) break;
      const next = open.splice(i, 1)[0];
      ring = ring.concat(key(next[0]) === end ? next.slice(1) : next.reverse().slice(1));
    }
    done.push(ring);
  }
  return done;
}

const layers = { green: [], water: [], rail: [], small: [], medium: [], large: [] };
for (const el of await load()) {
  const tags = el.tags ?? {};
  const area = tags.natural === "water" ? "water" : tags.leisure || tags.landuse ? "green" : null;
  if (area) {
    const shapes = el.type === "relation" ? rings(el.members) : [el.geometry];
    layers[area].push(shapes.map((s) => toPath(s) + "Z").join(""));
  } else if (tags.railway) layers.rail.push(toPath(el.geometry));
  else if (/^(motorway|trunk|primary|secondary)/.test(tags.highway)) layers.large.push(toPath(el.geometry));
  else if (/^tertiary/.test(tags.highway)) layers.medium.push(toPath(el.geometry));
  else layers.small.push(toPath(el.geometry));
}

const labels = [
  ["Altstadt", 11.5755, 48.1385],
  ["Lehel", 11.5862, 48.1368],
  ["Isarvorstadt", 11.566, 48.1318],
  ["Haidhausen", 11.5985, 48.1305],
  ["Au", 11.5885, 48.1252],
  ["Werksviertel", 11.6075, 48.1262],
  ["Giesing", 11.5945, 48.1165],
];

const line = (paths, color, width) =>
  `<path d="${paths.join("")}" fill="none" stroke="${color}" stroke-width="${width}" stroke-linecap="round" stroke-linejoin="round"/>`;
const svg = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${W} ${H}" width="${W}" height="${H}">
<!-- Map data © OpenStreetMap contributors, openstreetmap.org/copyright -->
<rect width="${W}" height="${H}" fill="#38372A"/>
<path d="${layers.green.join("")}" fill="#4A5236" fill-rule="evenodd"/>
<path d="${layers.water.join("")}" fill="#5F7A80" fill-rule="evenodd"/>
${line(layers.rail, "#2A2A20", 2)}
${line(layers.small, "#4A4939", 2)}
${line(layers.medium, "#5A5846", 4)}
${line(layers.large, "#6D6A54", 6)}
<g font-family="-apple-system,BlinkMacSystemFont,'Segoe UI',Helvetica,Arial,sans-serif" font-size="23" fill="#CFCBC0" text-anchor="middle" stroke="#38372A" stroke-width="5" paint-order="stroke">
${labels.map(([name, lon, lat]) => `<text x="${x(lon).toFixed(0)}" y="${y(lat).toFixed(0)}">${name}</text>`).join("\n")}
</g>
</svg>
`;
await writeFile(new URL("../public/images/partner-map.svg", import.meta.url), svg);
console.log(`public/images/partner-map.svg: ${W} x ${H}, ${Math.round(svg.length / 1024)} KB`);
