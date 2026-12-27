import { geoContains, geoNaturalEarth1 } from "d3-geo";
import { feature } from "topojson-client";
import type { Topology } from "topojson-specification";
import landTopology from "world-atlas/land-110m.json";
import type { MapData } from "./types";

const W = 520;
const H = 270;
const STEP = 5.4;

const g = globalThis as typeof globalThis & { __quantroMap?: MapData };

export function getProjection() {
  return geoNaturalEarth1().fitSize([W, H], { type: "Sphere" });
}

export function projectPoint(lng: number, lat: number): [number, number] {
  const p = getProjection()([lng, lat]);
  return p ? [Math.round(p[0] * 10) / 10, Math.round(p[1] * 10) / 10] : [0, 0];
}

export function getMapData(): MapData {
  if (g.__quantroMap) return g.__quantroMap;
  const topo = landTopology as unknown as Topology;
  const land = feature(topo, topo.objects.land as never) as unknown as Parameters<
    typeof geoContains
  >[0];
  const projection = getProjection();
  const dots: number[] = [];
  for (let y = STEP / 2; y < H; y += STEP) {
    for (let x = STEP / 2 + ((Math.round(y / STEP) % 2) * STEP) / 2; x < W; x += STEP) {
      const ll = projection.invert?.([x, y]);
      if (!ll || !Number.isFinite(ll[0]) || !Number.isFinite(ll[1])) continue;
      if (ll[1] < -58) continue; // skip Antarctica
      if (geoContains(land, ll)) dots.push(Math.round(x * 10) / 10, Math.round(y * 10) / 10);
    }
  }
  g.__quantroMap = { width: W, height: H, dots };
  return g.__quantroMap;
}
