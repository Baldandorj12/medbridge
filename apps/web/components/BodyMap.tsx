'use client';

import { useMemo, useState } from 'react';
import Image from 'next/image';
import { hitAreasForView, type BodyView, type HitRegion, type HitShape } from '@hospital/domain';
import type { BodyRegion } from '@hospital/shared';

const VIEW_ASPECT: Record<BodyView, string> = {
  'body-front': '3 / 4',
  'body-back': '3 / 4',
  'head-front': '1 / 1',
};

const HIDDEN_HIT_REGION_IDS = new Set(['eyes', 'cheek']);

const OPENS_VIEW: Record<string, BodyView> = {
  head: 'head-front',
  scalp: 'head-front',
  face_gen: 'head-front',
};

function pointInEllipse(x: number, y: number, cx: number, cy: number, rx: number, ry: number): boolean {
  return ((x - cx) ** 2) / (rx ** 2) + ((y - cy) ** 2) / (ry ** 2) <= 1;
}

function pointInPolygon(x: number, y: number, points: Array<[number, number]>): boolean {
  let inside = false;
  for (let index = 0, previous = points.length - 1; index < points.length; previous = index, index += 1) {
    const [xi, yi] = points[index]!;
    const [xj, yj] = points[previous]!;
    const intersects = yi > y !== yj > y && x < ((xj - xi) * (y - yi)) / (yj - yi) + xi;
    if (intersects) inside = !inside;
  }
  return inside;
}

function shapeContains(shape: HitShape, x: number, y: number): boolean {
  if (shape.type === 'ellipse') return pointInEllipse(x, y, shape.cx, shape.cy, shape.rx, shape.ry);
  if (shape.type === 'polygon') return pointInPolygon(x, y, shape.points);
  return shape.items.some((item) => pointInEllipse(x, y, item.cx, item.cy, item.rx, item.ry));
}

function shapeArea(shape: HitShape): number {
  if (shape.type === 'ellipse') return Math.PI * shape.rx * shape.ry;
  if (shape.type === 'multiEllipse') {
    return shape.items.reduce((sum, item) => sum + Math.PI * item.rx * item.ry, 0);
  }

  let area = 0;
  for (let index = 0; index < shape.points.length; index += 1) {
    const current = shape.points[index]!;
    const next = shape.points[(index + 1) % shape.points.length]!;
    area += current[0] * next[1] - next[0] * current[1];
  }
  return Math.abs(area / 2);
}

export function BodyMap({
  view,
  allRegions,
  selectedIds,
  onSelect,
  onViewChange,
  onActiveRegionChange,
}: {
  view: BodyView;
  allRegions: BodyRegion[];
  selectedIds: string[];
  onSelect: (region: BodyRegion) => void;
  onViewChange?: (view: BodyView) => void;
  onActiveRegionChange?: (region: BodyRegion) => void;
}) {
  const [hovered, setHovered] = useState<string | null>(null);
  const byId = useMemo(() => new Map(allRegions.map((region) => [region.id, region])), [allRegions]);
  const shapes = useMemo(
    () =>
      hitAreasForView(view)
        .filter((hit) => byId.has(hit.regionId) && !HIDDEN_HIT_REGION_IDS.has(hit.regionId))
        .sort((left, right) => (right.layer ?? 1) - (left.layer ?? 1) || shapeArea(left.shape) - shapeArea(right.shape)),
    [byId, view],
  );

  const hitTest = (event: React.PointerEvent<HTMLDivElement> | React.MouseEvent<HTMLDivElement>): HitRegion | null => {
    const rect = event.currentTarget.getBoundingClientRect();
    const x = ((event.clientX - rect.left) / rect.width) * 100;
    const y = ((event.clientY - rect.top) / rect.height) * 100;
    return shapes.find((hit) => shapeContains(hit.shape, x, y)) ?? null;
  };

  const handleSelect = (region: BodyRegion) => {
    onSelect(region);
    onActiveRegionChange?.(region);

    const opens = OPENS_VIEW[region.id];
    if (opens && opens !== view) onViewChange?.(opens);
  };

  const hoveredName = hovered ? byId.get(hovered)?.nameMn : null;

  return (
    <div className="space-y-4">
      <div
        className="relative mx-auto w-full max-w-[390px] cursor-pointer overflow-hidden rounded-[18px] border border-[#E9ECF4] bg-white"
        style={{ aspectRatio: VIEW_ASPECT[view] }}
        onPointerMove={(event) => setHovered(hitTest(event)?.regionId ?? null)}
        onPointerLeave={() => setHovered(null)}
        onClick={(event) => {
          const hit = hitTest(event);
          const region = hit ? byId.get(hit.regionId) : null;
          if (region) handleSelect(region);
        }}
      >
        <Image src={`/body/${view}.png`} alt="" fill className="object-fill" priority />

        {hoveredName && (
          <div className="pointer-events-none absolute bottom-3 left-1/2 -translate-x-1/2 rounded-[10px] bg-[#141B34] px-3.5 py-2 text-[14px] font-extrabold text-white shadow-lg">
            {hoveredName}
          </div>
        )}
      </div>

      {selectedIds.length > 0 && (
        <div className="flex flex-wrap gap-2">
          {selectedIds.map((id) => (
            <button
              key={id}
              type="button"
              onClick={() => {
                const region = byId.get(id);
                if (region) onSelect(region);
              }}
              className="min-h-9 rounded-sm border border-[#0D8163] bg-[#E3F5EE] px-3 py-1.5 text-sm font-black text-[#0D8163]"
              aria-label={`${byId.get(id)?.nameMn ?? id} - сонголтоос хасах`}
            >
              {byId.get(id)?.nameMn ?? id} x
            </button>
          ))}
        </div>
      )}
    </div>
  );
}
