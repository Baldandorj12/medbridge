'use client';

import Image from 'next/image';
import type { BodyRegion } from '@hospital/shared';

function RegionShape({
  region,
  selected,
  onSelect,
}: {
  region: BodyRegion & { hitArea?: any };
  selected: boolean;
  onSelect: (region: BodyRegion) => void;
}) {
  const common = {
    role: 'button',
    tabIndex: 0,
    'aria-label': region.a11yLabel ?? region.nameMn,
    onClick: () => onSelect(region),
    onKeyDown: (event: React.KeyboardEvent<SVGElement>) => {
      if (event.key === 'Enter' || event.key === ' ') onSelect(region);
    },
    className: `cursor-pointer stroke-[0.8] ${selected ? 'fill-[#12A67F]/45 stroke-[#0D8163]' : 'fill-[#2AA9E0]/20 stroke-[#1E8DBE]'}`,
  };

  const h = region.hitArea;
  if (!h) return null;
  if (h.type === 'polygon') return <polygon points={h.points.map((p: number[]) => p.join(',')).join(' ')} {...common} />;
  if (h.type === 'ellipse') return <ellipse cx={h.cx} cy={h.cy} rx={h.rx} ry={h.ry} {...common} />;
  if (h.type === 'circle') return <circle cx={h.cx} cy={h.cy} r={h.r} {...common} />;
  if (h.type === 'rect') return <rect x={h.x} y={h.y} width={h.w} height={h.h} rx={2} {...common} />;
  if (h.type === 'multiEllipse') {
    return (
      <g>
        {h.items.map((item: any, index: number) => (
          <ellipse key={index} cx={item.cx} cy={item.cy} rx={item.rx} ry={item.ry} {...common} />
        ))}
      </g>
    );
  }
  return null;
}

export function BodyMap({
  view,
  regions,
  selectedIds,
  onSelect,
}: {
  view: 'body-front' | 'body-back' | 'head-front';
  regions: BodyRegion[];
  selectedIds: string[];
  onSelect: (region: BodyRegion) => void;
}) {
  return (
    <div className="space-y-4">
      <div className="relative mx-auto aspect-[5/8] w-full max-w-[390px] overflow-hidden rounded-sm border border-[#E3E6E5] bg-[#F6F8F7]">
        <Image src={`/body/${view}.png`} alt="" fill className="object-contain" priority />
        <svg viewBox="0 0 100 100" preserveAspectRatio="none" className="absolute inset-0">
          {regions.map((region) => (
            <RegionShape
              key={region.id}
              region={region}
              selected={selectedIds.includes(region.id)}
              onSelect={onSelect}
            />
          ))}
        </svg>
      </div>

      <div className="rounded-sm border border-[#E3E6E5] p-3">
        <h2 className="mb-2 text-sm font-black">Зураглалгүй сонгох</h2>
        <div className="grid grid-cols-2 gap-2">
          {regions.map((region) => (
            <button
              key={region.id}
              type="button"
              onClick={() => onSelect(region)}
              className={`rounded-sm border px-3 py-2 text-left text-sm font-black ${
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
