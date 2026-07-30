'use client';

import Image from 'next/image';
import { useState } from 'react';
import { groupRegions } from '@hospital/domain';
import type { BodyRegion, HitArea } from '@hospital/shared';

const VIEW_ASPECT: Record<string, { ratio: string; width: number; height: number }> = {
  'body-front': { ratio: '3 / 4', width: 900, height: 1200 },
  'body-back': { ratio: '3 / 4', width: 900, height: 1200 },
  'head-front': { ratio: '1 / 1', width: 900, height: 900 },
};

function labelPosition(hitArea: HitArea | null | undefined): { left: string; top: string } | null {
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
      ? 'cursor-pointer fill-[#12A67F]/10 stroke-[#0D8163]/70 stroke-[0.5]'
      : active
        ? 'cursor-pointer fill-[#12A67F]/10 stroke-[#0D8163]/50 stroke-[0.35]'
        : 'cursor-pointer fill-transparent stroke-transparent',
  };

  const hitArea = region.hitArea;
  if (!hitArea) return null;
  if (hitArea.type === 'polygon') return <polygon points={hitArea.points.map((point) => point.join(',')).join(' ')} {...common} />;
  if (hitArea.type === 'ellipse') return <ellipse cx={hitArea.cx} cy={hitArea.cy} rx={hitArea.rx} ry={hitArea.ry} {...common} />;
  if (hitArea.type === 'circle') return <circle cx={hitArea.cx} cy={hitArea.cy} r={hitArea.r} {...common} />;
  if (hitArea.type === 'rect') return <rect x={hitArea.x} y={hitArea.y} width={hitArea.w} height={hitArea.h} rx={2} {...common} />;
  return null;
}

export function BodyMap({
  view,
  regions,
  allRegions,
  selectedIds,
  onSelect,
}: {
  view: 'body-front' | 'body-back' | 'head-front';
  regions: BodyRegion[];
  allRegions: BodyRegion[];
  selectedIds: string[];
  onSelect: (region: BodyRegion) => void;
}) {
  const aspect = VIEW_ASPECT[view] ?? VIEW_ASPECT['body-front']!;
  const grouped = groupRegions(allRegions.map((region) => ({ ...region, nameMn: region.nameMn })));
  const selectedRegions = allRegions.filter((region) => selectedIds.includes(region.id));
  const [activeRegionId, setActiveRegionId] = useState<string | null>(null);
  const activeRegion = regions.find((region) => region.id === activeRegionId) ?? selectedRegions.at(-1) ?? null;
  const activeLabelPosition = labelPosition(activeRegion?.hitArea);

  return (
    <div className="space-y-3">
      <div
        className="relative mx-auto w-full max-w-[300px] overflow-hidden rounded-sm border border-[#E3E6E5] bg-white shadow-sm"
        style={{ aspectRatio: aspect.ratio }}
      >
        <Image src={`/body/${view}.png`} alt="" fill className="object-contain p-2 opacity-95" priority />
        <svg viewBox="0 0 100 100" preserveAspectRatio="none" className="absolute inset-0">
          {regions.map((region) => (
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
          <h2 className="text-base font-black text-[#22323A]">Биеийн хэсгээ сонгоно уу</h2>
          <p className="mt-1 text-sm leading-5 text-[#5E6E76]">
            Зураг дээр дарж болно. Хэрэв хэсэг жижиг санагдвал доорх жагсаалтаас сонгоно.
          </p>
        </div>

        {grouped.map(({ group, regions: items }) => (
          <section key={group.id} className="mb-4 last:mb-0">
            <h3 className="mb-2 text-sm font-black text-[#12A67F]">{group.labelMn}</h3>
            <div className="grid grid-cols-2 gap-2">
              {items.map((region) => (
                <button
                  key={region.id}
                  type="button"
                  aria-pressed={selectedIds.includes(region.id)}
                  onClick={() => onSelect(region as BodyRegion)}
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
          </section>
        ))}
      </div>
    </div>
  );
}
