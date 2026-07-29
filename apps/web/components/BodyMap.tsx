'use client';

import Image from 'next/image';
import { groupRegions } from '@hospital/domain';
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

/**
 * ⚠️ ЗУРАГНЫ ХАРЬЦАА БА ДАРААЛСАН ДАВХАРГА
 *
 * `hitArea` координатууд нь ЗУРГИЙН хэмжээнээс хувиар (0–100) хадгалагдсан.
 * Хэрэв контейнерийн харьцаа зургийнхаас ялгаатай бол `object-contain` нь
 * зургийг голлуулж, дээд/доод (эсвэл хажуу) талд хоосон зай үлдээнэ. SVG нь
 * контейнерийг бүтнээр эзэлдэг тул бүсүүд зурагнаас ШИЛЖИНЭ.
 *
 * Шийдэл: контейнерийн харьцааг зургийн бодит харьцаатай ЯГ тэнцүү болгоно.
 * Ингэснээр 0–100 координат зурган дээр яг таарна.
 */
const VIEW_ASPECT: Record<string, { ratio: string; width: number; height: number }> = {
  'body-front': { ratio: '3 / 4', width: 900, height: 1200 },
  'body-back': { ratio: '3 / 4', width: 900, height: 1200 },
  'head-front': { ratio: '1 / 1', width: 900, height: 900 },
};

export function BodyMap({
  view,
  regions,
  allRegions,
  selectedIds,
  onSelect,
}: {
  view: 'body-front' | 'body-back' | 'head-front';
  /** Тухайн харагдац дээр зурагдах бүсүүд */
  regions: BodyRegion[];
  /**
   * БҮХ бүс — жагсаалтад харуулна.
   * ⚠️ Зураглал зөвхөн 3 харагдац дэмждэг тул цээж, хэвлий зэрэг бүсүүд
   *    зурган дээр гарахгүй. Жагсаалт нь тэдгээрийг хүртээмжтэй байлгана.
   */
  allRegions: BodyRegion[];
  selectedIds: string[];
  onSelect: (region: BodyRegion) => void;
}) {
  const aspect = VIEW_ASPECT[view] ?? VIEW_ASPECT['body-front']!;
  const grouped = groupRegions(allRegions.map((r) => ({ ...r, nameMn: r.nameMn })));

  return (
    <div className="space-y-4">
      <div
        className="relative mx-auto w-full max-w-[390px] overflow-hidden rounded-sm border border-[#E3E6E5] bg-[#F6F8F7]"
        style={{ aspectRatio: aspect.ratio }}
      >
        <Image src={`/body/${view}.png`} alt="" fill className="object-fill" priority />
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
        <h2 className="text-sm font-black">Жагсаалтаас сонгох</h2>
        <p className="mb-3 mt-1 text-xs leading-5 text-[#8A9AA3]">
          Зураглал дээрээс олдохгүй бол эндээс сонгоно уу. Бүх биеийн хэсэг энд байна.
        </p>

        {grouped.map(({ group, regions: items }) => (
          <section key={group.id} className="mb-4 last:mb-0">
            <h3 className="mb-2 text-xs font-black uppercase tracking-wider text-[#12A67F]">
              {group.labelMn}
            </h3>
            <div className="grid grid-cols-2 gap-2">
              {items.map((region) => (
                <button
                  key={region.id}
                  type="button"
                  aria-pressed={selectedIds.includes(region.id)}
                  onClick={() => onSelect(region as BodyRegion)}
                  className={`min-h-11 rounded-sm border px-3 py-2 text-left text-sm font-black ${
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
