'use client';

import Image from 'next/image';
import { useState } from 'react';
import type { BodyRegion } from '@hospital/shared';

const VIEW_ASPECT: Record<string, { ratio: string; width: number; height: number }> = {
  'body-front': { ratio: '3 / 4', width: 900, height: 1200 },
  'body-back': { ratio: '3 / 4', width: 900, height: 1200 },
  'head-front': { ratio: '1 / 1', width: 900, height: 900 },
};
const DRAW_EXCLUDED_REGION_IDS = new Set(['eyes']);

type DrawableHitArea =
  | { type: 'polygon'; points: Array<[number, number]> }
  | { type: 'ellipse'; cx: number; cy: number; rx: number; ry: number }
  | { type: 'circle'; cx: number; cy: number; r: number }
  | { type: 'rect'; x: number; y: number; w: number; h: number }
  | { type: 'multiEllipse'; items: Array<[number, number, number, number] | { cx: number; cy: number; rx: number; ry: number }> };

function drawableHitArea(region: BodyRegion): DrawableHitArea | null {
  return (region.hitArea as DrawableHitArea | null | undefined) ?? null;
}

function flattenRegions(regions: BodyRegion[]): BodyRegion[] {
  return regions.flatMap((region) => [region, ...flattenRegions(region.children ?? [])]);
}

function hitAreaSize(region: BodyRegion): number {
  const hitArea = drawableHitArea(region);
  if (!hitArea) return 0;
  if (hitArea.type === 'rect') return hitArea.w * hitArea.h;
  if (hitArea.type === 'circle') return Math.PI * hitArea.r * hitArea.r;
  if (hitArea.type === 'ellipse') return Math.PI * hitArea.rx * hitArea.ry;
  if (hitArea.type === 'multiEllipse') {
    return hitArea.items.reduce((sum, item) => {
      const rx = Array.isArray(item) ? item[2] : item.rx;
      const ry = Array.isArray(item) ? item[3] : item.ry;
      return sum + Math.PI * rx * ry;
    }, 0);
  }

  let area = 0;
  for (let index = 0; index < hitArea.points.length; index += 1) {
    const current = hitArea.points[index]!;
    const next = hitArea.points[(index + 1) % hitArea.points.length]!;
    area += current[0] * next[1] - next[0] * current[1];
  }
  return Math.abs(area / 2);
}

function labelPosition(hitArea: DrawableHitArea | null | undefined): { left: string; top: string } | null {
  if (!hitArea) return null;

  if (hitArea.type === 'polygon') {
    const total = hitArea.points.reduce(
      (acc, point) => ({ x: acc.x + point[0], y: acc.y + point[1] }),
      { x: 0, y: 0 },
    );
    return { left: `${total.x / hitArea.points.length}%`, top: `${total.y / hitArea.points.length}%` };
  }

  if (hitArea.type === 'rect') return { left: `${hitArea.x + hitArea.w / 2}%`, top: `${hitArea.y + hitArea.h / 2}%` };
  if (hitArea.type === 'circle') return { left: `${hitArea.cx}%`, top: `${hitArea.cy}%` };
  if (hitArea.type === 'ellipse') return { left: `${hitArea.cx}%`, top: `${hitArea.cy}%` };
  if (hitArea.type === 'multiEllipse') {
    const first = hitArea.items[0];
    if (!first) return null;
    const cx = Array.isArray(first) ? first[0] : first.cx;
    const cy = Array.isArray(first) ? first[1] : first.cy;
    return { left: `${cx}%`, top: `${cy}%` };
  }

  return null;
}

function RegionShape({
  region,
  selected,
  active,
  onSelect,
  onActivate,
}: {
  region: BodyRegion;
  selected: boolean;
  active: boolean;
  onSelect: (region: BodyRegion) => void;
  onActivate: (region: BodyRegion) => void;
}) {
  const common = {
    role: 'button',
    tabIndex: 0,
    'aria-label': region.a11yLabel ?? region.nameMn,
    onMouseEnter: () => onActivate(region),
    onFocus: () => onActivate(region),
    onClick: () => {
      onActivate(region);
      onSelect(region);
    },
    onKeyDown: (event: React.KeyboardEvent<SVGElement>) => {
      if (event.key === 'Enter' || event.key === ' ') {
        event.preventDefault();
        onActivate(region);
        onSelect(region);
      }
    },
    className: selected
      ? 'cursor-pointer fill-[#12A67F]/10 stroke-transparent outline-none'
      : active
        ? 'cursor-pointer fill-[#12A67F]/10 stroke-transparent outline-none'
        : 'cursor-pointer fill-transparent stroke-transparent outline-none',
  };

  const hitArea = drawableHitArea(region);
  if (!hitArea) return null;
  if (hitArea.type === 'polygon') return <polygon points={hitArea.points.map((point) => point.join(',')).join(' ')} {...common} />;
  if (hitArea.type === 'ellipse') return <ellipse cx={hitArea.cx} cy={hitArea.cy} rx={hitArea.rx} ry={hitArea.ry} {...common} />;
  if (hitArea.type === 'circle') return <circle cx={hitArea.cx} cy={hitArea.cy} r={hitArea.r} {...common} />;
  if (hitArea.type === 'rect') return <rect x={hitArea.x} y={hitArea.y} width={hitArea.w} height={hitArea.h} rx={2} {...common} />;
  if (hitArea.type === 'multiEllipse') {
    return (
      <g>
        {hitArea.items.map((item, index) => {
          const [cx, cy, rx, ry] = Array.isArray(item) ? item : [item.cx, item.cy, item.rx, item.ry];
          return <ellipse key={index} cx={cx} cy={cy} rx={rx} ry={ry} {...common} />;
        })}
      </g>
    );
  }
  return null;
}

export function BodyMap({
  view,
  regions,
  allRegions,
  selectedIds,
  onSelect,
  onViewChange,
}: {
  view: 'body-front' | 'body-back' | 'head-front';
  regions: BodyRegion[];
  allRegions: BodyRegion[];
  selectedIds: string[];
  onSelect: (region: BodyRegion) => void;
  onViewChange: (view: 'body-front' | 'body-back' | 'head-front') => void;
}) {
  const aspect = VIEW_ASPECT[view] ?? VIEW_ASPECT['body-front']!;
  const visibleRegions = flattenRegions(regions);
  const drawableRegions = [...visibleRegions]
    .filter((region) => drawableHitArea(region) && !DRAW_EXCLUDED_REGION_IDS.has(region.id))
    .sort((left, right) => hitAreaSize(right) - hitAreaSize(left));
  const selectedRegions = flattenRegions(allRegions).filter((region) => selectedIds.includes(region.id));
  const [activeRegionId, setActiveRegionId] = useState<string | null>(null);
  const activeRegion = visibleRegions.find((region) => region.id === activeRegionId) ?? selectedRegions.at(-1) ?? null;
  const activeLabelPosition = labelPosition(activeRegion ? drawableHitArea(activeRegion) : null);
  const imageMaxWidth = view === 'head-front' ? 'max-w-[330px]' : 'max-w-[300px]';

  return (
    <div className="space-y-3">
      <div
        className={`relative mx-auto w-full ${imageMaxWidth} overflow-hidden rounded-sm border border-[#E3E6E5] bg-white shadow-sm`}
        style={{ aspectRatio: aspect.ratio }}
      >
        <Image src={`/body/${view}.png`} alt="" fill className="object-contain p-2 opacity-95" priority />
        <svg viewBox="0 0 100 100" preserveAspectRatio="none" className="absolute inset-0">
          {drawableRegions.map((region) => (
            <RegionShape
              key={region.id}
              region={region}
              selected={selectedIds.includes(region.id)}
              active={activeRegionId === region.id}
              onSelect={onSelect}
              onActivate={(item) => setActiveRegionId(item.id)}
            />
          ))}
        </svg>
        {activeRegion && activeLabelPosition ? (
          <div
            className="pointer-events-none absolute -translate-x-1/2 -translate-y-1/2 rounded-full border border-[#DDE6E2] bg-white/95 px-2.5 py-1 text-[11px] font-black text-[#22323A] shadow-sm"
            style={activeLabelPosition}
          >
            {activeRegion.nameMn}
          </div>
        ) : null}
      </div>

      {view === 'head-front' ? (
        <button
          type="button"
          onClick={() => onViewChange('body-front')}
          className="w-full rounded-sm border border-[#D9E1DE] bg-white px-3 py-2 text-sm font-black text-[#3B4A52]"
        >
          Бүтэн бие рүү буцах
        </button>
      ) : null}

      {selectedRegions.length > 0 ? (
        <div className="flex flex-wrap gap-2">
          {selectedRegions.map((region) => (
            <button
              key={region.id}
              type="button"
              onClick={() => onSelect(region)}
              className="rounded-sm border border-[#0D8163] bg-[#E3F5EE] px-3 py-2 text-sm font-black text-[#0D8163]"
            >
              {region.nameMn} x
            </button>
          ))}
        </div>
      ) : null}

      <div className="rounded-sm border border-[#E3E6E5] bg-white p-3 shadow-sm">
        <div className="mb-3">
          <h2 className="text-base font-black text-[#22323A]">
            {view === 'head-front' ? 'Толгой, нүүрний хэсэг' : 'Зураг дээрээс хэсгээ сонгоно уу'}
          </h2>
          <p className="mt-1 text-sm leading-5 text-[#5E6E76]">
            {view === 'head-front'
              ? 'Нүд, хамар, ам, чих зэрэг жижиг хэсэг дээр хүрэхэд нэр нь цэвэр харагдана.'
              : 'Толгой дээр дарвал толгой, нүүрний томруулсан зураг нээгдэнэ.'}
          </p>
        </div>

        <div className="grid grid-cols-2 gap-2">
          {visibleRegions.slice(0, view === 'head-front' ? 14 : 10).map((region) => (
            <button
              key={region.id}
              type="button"
              aria-pressed={selectedIds.includes(region.id)}
              onMouseEnter={() => setActiveRegionId(region.id)}
              onFocus={() => setActiveRegionId(region.id)}
              onClick={() => onSelect(region)}
              className={`min-h-12 rounded-sm border px-3 py-2 text-left text-sm font-black leading-5 ${
                selectedIds.includes(region.id)
                  ? 'border-[#0D8163] bg-[#E3F5EE] text-[#0D8163]'
                  : 'border-[#E3E6E5] bg-white text-[#3B4A52]'
              }`}
            >
              {region.nameMn}
            </button>
          ))}
        </div>
      </div>
    </div>
  );
}
