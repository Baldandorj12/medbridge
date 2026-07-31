import { describe, expect, it } from 'vitest';
import { BODY_GROUPS } from '../bodyGroups.js';
import {
  BODY_HIT_AREAS,
  hitAreasForView,
  mappableRegionIds,
  type BodyView,
  type HitRegion,
} from '../bodyHitAreas.js';

const VIEWS: BodyView[] = ['body-front', 'body-back', 'head-front'];

/** Дүрсийн төвийн X координат — зүүн/баруун талыг шалгахад. */
function centerX(region: HitRegion): number {
  const s = region.shape;
  if (s.type === 'ellipse') return s.cx;
  if (s.type === 'polygon') {
    return s.points.reduce((sum, p) => sum + p[0], 0) / s.points.length;
  }
  return s.items.reduce((sum, i) => sum + i.cx, 0) / s.items.length;
}

function find(view: BodyView, regionId: string): HitRegion {
  const region = BODY_HIT_AREAS[view].find((r) => r.regionId === regionId);
  if (!region) throw new Error(`${view} дээр ${regionId} олдсонгүй`);
  return region;
}

describe('⚠️ ЗҮҮН/БАРУУН — клиникийн чухал шалгалт', () => {
  // Буруу тал бүртгэгдвэл эмч буруу эрхтэнд дүгнэлт өгнө.
  // Энэ бол зураглалын хамгийн аюултай алдаа.

  it('УРД харагдац: өвчтөний БАРУУН тал дэлгэцийн ЗҮҮН талд', () => {
    const pairs: Array<[string, string]> = [
      ['right_shoulder', 'left_shoulder'],
      ['right_upper_arm', 'left_upper_arm'],
      ['right_elbow', 'left_elbow'],
      ['right_forearm', 'left_forearm'],
      ['right_wrist_hand', 'left_wrist_hand'],
      ['right_breast', 'left_breast'],
      ['right_hip', 'left_hip'],
      ['right_thigh', 'left_thigh'],
      ['right_knee', 'left_knee'],
      ['right_shin', 'left_shin'],
      ['right_ankle_foot', 'left_ankle_foot'],
      ['right_groin', 'left_groin'],
    ];

    for (const [rightId, leftId] of pairs) {
      const right = centerX(find('body-front', rightId));
      const left = centerX(find('body-front', leftId));
      expect(right, `${rightId} нь дэлгэцийн зүүн талд байх ёстой`).toBeLessThan(50);
      expect(left, `${leftId} нь дэлгэцийн баруун талд байх ёстой`).toBeGreaterThan(50);
    }
  });

  it('УРД харагдац: RUQ зүүн талд, LUQ баруун талд (өвчтөний талаар)', () => {
    // Баруун дээд квадрант = элэг = өвчтөний баруун = дэлгэцийн зүүн
    expect(centerX(find('body-front', 'ruq'))).toBeLessThan(50);
    expect(centerX(find('body-front', 'luq'))).toBeGreaterThan(50);
    expect(centerX(find('body-front', 'rlq'))).toBeLessThan(50);
    expect(centerX(find('body-front', 'llq'))).toBeGreaterThan(50);
  });

  it('ТОЛГОЙН харагдац: өвчтөний баруун нүд дэлгэцийн зүүн талд', () => {
    expect(centerX(find('head-front', 'right_eye'))).toBeLessThan(50);
    expect(centerX(find('head-front', 'left_eye'))).toBeGreaterThan(50);
  });

  it('АР харагдац: өвчтөний ЗҮҮН тал дэлгэцийн ЗҮҮН талд (эсрэгээрээ)', () => {
    // Нуруугаа харуулж байгаа тул тал солигдохгүй.
    const pairs: Array<[string, string]> = [
      ['left_shoulder', 'right_shoulder'],
      ['left_buttock', 'right_buttock'],
      ['hamstring_l', 'hamstring_r'],
      ['left_calf', 'right_calf'],
      ['left_heel', 'right_heel'],
    ];

    for (const [leftId, rightId] of pairs) {
      expect(centerX(find('body-back', leftId)), `${leftId}`).toBeLessThan(50);
      expect(centerX(find('body-back', rightId)), `${rightId}`).toBeGreaterThan(50);
    }
  });

  it('УРД ба АР харагдацад мөр эсрэг талд байна', () => {
    // Энэ бол дээрх хоёр дүрмийн шууд үр дагавар — андуурвал энд баригдана.
    const frontLeft = centerX(find('body-front', 'left_shoulder'));
    const backLeft = centerX(find('body-back', 'left_shoulder'));
    expect(frontLeft).toBeGreaterThan(50);
    expect(backLeft).toBeLessThan(50);
  });
});

describe('координатын хүрээ', () => {
  it('бүх координат 0–100 хооронд', () => {
    for (const view of VIEWS) {
      for (const region of BODY_HIT_AREAS[view]) {
        const s = region.shape;
        const check = (value: number, label: string) => {
          expect(value, `${view}/${region.regionId} ${label}=${value}`).toBeGreaterThanOrEqual(0);
          expect(value, `${view}/${region.regionId} ${label}=${value}`).toBeLessThanOrEqual(100);
        };

        if (s.type === 'polygon') {
          for (const [x, y] of s.points) {
            check(x, 'x');
            check(y, 'y');
          }
        } else if (s.type === 'ellipse') {
          check(s.cx - s.rx, 'зүүн ирмэг');
          check(s.cx + s.rx, 'баруун ирмэг');
          check(s.cy - s.ry, 'дээд ирмэг');
          check(s.cy + s.ry, 'доод ирмэг');
        } else {
          for (const item of s.items) {
            check(item.cx - item.rx, 'зүүн ирмэг');
            check(item.cx + item.rx, 'баруун ирмэг');
          }
        }
      }
    }
  });

  it('олон өнцөгт дор хаяж 3 цэгтэй', () => {
    for (const view of VIEWS) {
      for (const region of BODY_HIT_AREAS[view]) {
        if (region.shape.type === 'polygon') {
          expect(region.shape.points.length, `${view}/${region.regionId}`).toBeGreaterThanOrEqual(3);
        }
      }
    }
  });

  it('эллипсийн радиус эерэг', () => {
    for (const view of VIEWS) {
      for (const region of BODY_HIT_AREAS[view]) {
        if (region.shape.type === 'ellipse') {
          expect(region.shape.rx, `${view}/${region.regionId}`).toBeGreaterThan(0);
          expect(region.shape.ry, `${view}/${region.regionId}`).toBeGreaterThan(0);
        }
      }
    }
  });
});

describe('бүрэн бүтэн байдал', () => {
  it('харагдац дотор бүс давхардаагүй', () => {
    for (const view of VIEWS) {
      const ids = BODY_HIT_AREAS[view].map((r) => r.regionId);
      expect(new Set(ids).size, view).toBe(ids.length);
    }
  });

  it('зураглалын бүс бүр бүлэгт бүртгэгдсэн', () => {
    const grouped = new Set(BODY_GROUPS.flatMap((g) => g.regionIds));
    const missing = [...mappableRegionIds()].filter((id) => !grouped.has(id));
    expect(missing, `Бүлэггүй: ${missing.join(', ')}`).toEqual([]);
  });

  it('гол клиник бүсүүд зурган дээр сонгогдоно', () => {
    // Прототипийн жишээ өвчтөний зовиур эдгээрээр илэрхийлэгдэнэ.
    const mappable = mappableRegionIds();
    for (const id of ['chest', 'epigastric', 'upper_abdomen', 'ruq', 'lower_back', 'left_calf']) {
      expect(mappable.has(id), `${id} зурган дээр байхгүй`).toBe(true);
    }
  });

  it('харагдац бүр бүстэй', () => {
    for (const view of VIEWS) {
      expect(BODY_HIT_AREAS[view].length, view).toBeGreaterThan(5);
    }
  });
});

describe('hitAreasForView — давхаргын эрэмбэ', () => {
  it('доод давхарга эхэлж зурагдана', () => {
    const ordered = hitAreasForView('body-front');
    const layers = ordered.map((r) => r.layer ?? 1);
    expect(layers).toEqual([...layers].sort((a, b) => a - b));
  });

  it('жижиг бүс томынхоо дээр байна', () => {
    const ordered = hitAreasForView('body-front');
    const index = (id: string) => ordered.findIndex((r) => r.regionId === id);

    // Гүдэс нь хэвлийн дээд хэсгийн дотор — дээр байх ёстой, эс тэгвэл
    // дарахад томоор нь сонгогдоно.
    expect(index('epigastric')).toBeGreaterThan(index('upper_abdomen'));
    expect(index('navel')).toBeGreaterThan(index('lower_abdomen'));
    expect(index('sternum')).toBeGreaterThan(index('chest'));
  });
});
