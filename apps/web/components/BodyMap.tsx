'use client';

import Image from 'next/image';
import { groupRegions } from '@hospital/domain';
import type { BodyRegion } from '@hospital/shared';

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
  allRegions,
  selectedIds,
  onSelect,
}: {
  view: 'body-front' | 'body-back' | 'head-front';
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
  const selectedRegions = allRegions.filter((region) => selectedIds.includes(region.id));

  return (
    <div className="space-y-3">
      <div
        className="relative mx-auto w-full max-w-[270px] overflow-hidden rounded-sm border border-[#E3E6E5] bg-white shadow-sm"
        style={{ aspectRatio: aspect.ratio }}
      >
        <Image src={`/body/${view}.png`} alt="" fill className="object-contain p-2 opacity-95" priority />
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
          <h2 className="text-base font-black text-[#22323A]">Биеийн хэсгээ жагсаалтаас сонгоно уу</h2>
          <p className="mt-1 text-sm leading-5 text-[#5E6E76]">
            Утсан дээр жижиг дүрс дарахаас илүү энэ жагсаалт найдвартай. Олон хэсэг сонгож болно.
          </p>
        </div>

        {grouped.map(({ group, regions: items }) => (
          <section key={group.id} className="mb-4 last:mb-0">
            <h3 className="mb-2 text-sm font-black text-[#12A67F]">
              {group.labelMn}
            </h3>
            <div className="grid grid-cols-2 gap-2 sm:grid-cols-3">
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
