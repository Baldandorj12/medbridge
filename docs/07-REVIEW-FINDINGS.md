# Кодын хяналтын дүн — 2026-07-29

Тестүүд ногоон боловч дараах зүйлс тестээр баригдаагүй.

---

## F1. 🔴 НОЦТОЙ — Яаралтай шинжийн түгжээ зөвхөн клиент дээр

### Асуудал

`apps/web/app/plans/page.tsx` дээр товч идэвхгүй болдог. Гэвч **backend огт шалгадаггүй**:

- `apps/api/src/modules/billing/subscriptions.service.ts` → `create()` дотор `hasRedFlag` шалгалт байхгүй
- `apps/api/src/modules/board/board-requests.service.ts` → `create()` дотор мөн байхгүй

`grep -rn "hasRedFlag" apps/api/src` — зөвхөн `consultations.service.ts` дээр гарч ирнэ.

### Яагаад ноцтой вэ

Зүрхний шигдээсийн шинжтэй хэрэглэгч API-г шууд дуудаж (эсвэл UI-д ямар нэг алдаа гарвал) 390,000₮-ийн аяллын багц худалдан авч, Шанхай явахаар төлөвлөж чадна. Аппын гол аюулгүй байдлын амлалт бол яг үүнээс сэргийлэх.

Энэ нь архитектурын дүрмийг шууд зөрчиж байна (`docs/02-ARCHITECTURE.md` §6.3, `README.md` дүрэм 4):
> Багцын эрхийн шалгалт backend дээр заавал давхарлагдана. Клиентийн шалгалтад найдахгүй.

### Засвар

**1.** Дундын хамгаалалт үүсгэнэ:

`apps/api/src/common/guards/red-flag.guard.ts` (шинэ файл):

```ts
import { ForbiddenException, Injectable } from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service.js';

/**
 * Яаралтай шинж илэрсэн зөвлөгөөнд захиалга, багц, аялал хориглоно.
 *
 * ⚠️ Энэ бол ЭРХ МЭДЛИЙН ЭХ СУРВАЛЖ. Клиент дээрх түгжээ зөвхөн UX-ийн төлөө.
 *    PRD F-2.2: хэрэглэгч анхааруулгыг хаасан ч түгжээ хэвээр үлдэнэ.
 */
@Injectable()
export class RedFlagGuardService {
  constructor(private readonly prisma: PrismaService) {}

  async assertNotBlocked(consultationId: string | undefined): Promise<void> {
    if (!consultationId) return;

    const consultation = await this.prisma.consultation.findUnique({
      where: { id: consultationId },
      select: { hasRedFlag: true },
    });

    if (consultation?.hasRedFlag) {
      throw new ForbiddenException({
        error: {
          code: 'FORBIDDEN',
          message:
            'Яаралтай шинж илэрсэн тул захиалга түгжигдсэн. Одоо байгаа газартаа ' +
            'яаралтай тусламж авна уу.',
          details: { reason: 'RED_FLAG_EMERGENCY' },
        },
      });
    }
  }
}
```

**2.** Гурван газарт дуудна:

- `SubscriptionsService.create()` — `plan` олсны дараа, `subscription.create`-ээс өмнө
- `BoardRequestsService.create()` — `subscription` шалгасны дараа
- `TripsService` дахь аяллын төлөвлөгөө хадгалах метод

**3.** Тест нэмнэ — `apps/api/src/modules/billing/__tests__/`:

```
✓ hasRedFlag=true зөвлөгөөнд багц худалдан авахыг татгалзана
✓ hasRedFlag=false бол зөвшөөрнө
✓ consultationId байхгүй бол саадгүй өнгөрнө
✓ Board хүсэлт үүсгэхийг татгалзана
✓ Аяллын төлөвлөгөө хадгалахыг татгалзана
```

---

## F2. 🟠 `migrate deploy` локал DB дээр унана

### Асуудал

Локал DB нь `prisma db push`-ээр үүссэн тул `_prisma_migrations` хүснэгт байхгүй. Одоо `prisma/migrations/0001_init` үүссэн ч `migrate deploy` ажиллуулбал:

```
Error: P3005 — The database schema is not empty.
```

CI дээр асуудалгүй (DB хоосон), гэхдээ локал болон **ирээдүйн staging/production** дээр эхний удаад унана.

### Засвар — baseline тэмдэглэнэ

Локал (болон одоо байгаа схемтэй аль ч DB) дээр нэг удаа:

```bash
pnpm exec prisma migrate resolve --applied 0001_init
```

Энэ нь SQL ажиллуулахгүй, зөвхөн "аль хэдийн хийгдсэн" гэж тэмдэглэнэ. Дараа нь `migrate deploy` хэвийн ажиллана.

`README.md`-д нэмнэ:

```
### Одоо байгаа DB-г migration-д холбох (нэг удаа)
pnpm exec prisma migrate resolve --applied 0001_init
```

---

## F3. 🟠 Next.js build CI-д шалгагддаггүй

### Асуудал

`.github/workflows/ci.yml` нь `pnpm typecheck` ба `pnpm test` л ажиллуулна. `pnpm build` дуудагддаггүй тул **Next.js build хэзээ ч CI дээр шалгагдаагүй**.

Мөн `apps/admin/package.json` дээр:
```json
"build": "next build"
```
Харин `apps/web` нь workspace хамаарлаа эхлээд build хийдэг. Цэвэр `node_modules`-тэй орчинд admin build унана.

### Засвар

**1.** `apps/admin/package.json` дээр web-тэй адилтгана:
```json
"build": "pnpm --filter @hospital/shared build && pnpm --filter @hospital/api-client build && next build"
```

**2.** `.github/workflows/ci.yml` дээрх `unit` job-д нэмнэ:
```yaml
      - run: pnpm build
```
`- run: pnpm test`-ийн дараа тавина.

---

## F4. 🔴 Төсөл хувилбарын хяналтгүй

### Асуудал

`.git.disabled` ба `.git.empty` байгаа — төсөл git-д ороогүй. 15 долоо хоногийн ажил, эмнэлгийн систем, аюулгүй байдлын эмзэг код байхад:

- Өөрчлөлтийн түүх байхгүй → алдаа гарвал буцаах боломжгүй
- Хэн юуг хэзээ өөрчилснийг мэдэх боломжгүй (эмнэлгийн системд аудитын шаардлага)
- CI ажиллах боломжгүй — `.github/workflows/` бичигдсэн ч хэзээ ч ажиллаагүй
- Хамтран ажиллах боломжгүй
- **Дискний эвдрэл = бүх ажил алга**

### Засвар

```bash
cd "C:\Users\svtam\Documents\hospital app"
git init
git add -A
git status          # ⚠️ .env, .local-postgres/ ЖАГСААЛТАД БАЙХ ЁСГҮЙ
git commit -m "Эмнэлгийн туслах — MVP суурь"
```

`git status` дээр `.env` эсвэл `.local-postgres/` харагдвал **commit хийхгүй**, эхлээд `.gitignore`-оо шалгана.

Дараа нь хувийн (private) remote үүсгэж push хийнэ. Эрүүл мэндийн өгөгдөлтэй холбоотой код тул **нийтийн repo болгохгүй**.

---

## Засварын дараалал

1. **F4** — git (5 минут, бусад ажлыг хамгаална)
2. **F1** — яаралтай шинжийн серверийн түгжээ (аюулгүй байдал)
3. **F3** — CI build
4. **F2** — migration baseline

---

## Сайн хийгдсэн зүйлс

- `noImplicitAny` буцаагдсан
- Migration SQL зөв (31 хүснэгт = 30 модель + `_RegionSymptoms` холбоос)
- Вэб дээр `hasRedFlag`-ийг серверээс уншиж байгаа нь зөв хандлага
- Мобайл scaffold-ыг "дууссан" гэж тооцоогүй нь үнэн зөв
