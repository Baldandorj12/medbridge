# Шанхайн эмнэлгийн туслах

Монгол хэрэглэгчид Шанхайн эмнэлгээр үйлчлүүлэх шийдвэрээ зөв гаргахад туслах эмнэлгийн аяллын апп.

> ⚠️ **Энэ апп нь онош тавьдаггүй.** Урьдчилсан чиглүүлэг өгч, эмчийн зөвлөгөөнд холбоно.

---

## Одоогийн байдал

| Шат | Төлөв |
|---|---|
| 1. Шаардлага тодорхойлох | ✅ `docs/01-PRD.md` |
| 2. Архитектур & Дизайн | ✅ `docs/02-ARCHITECTURE.md`, `prisma/schema.prisma`, `docs/03-API-CONTRACT.md` |
| 3. Хөгжүүлэлт | 🔨 Монорепо + домэйн логик бэлэн; backend/frontend хийгдэж байна |
| 4. Тест & Чанар | ⏳ Домэйн тест бэлэн |
| 5. Зах зээлд нэвтрүүлэх | ⏳ |
| 6. Арчилгаа | ⏳ |

---

## Бүтэц

```
apps/
  api/       NestJS backend
  web/       Next.js — өвчтөний апп
  admin/     Next.js — координатор/эмчийн панел
  mobile/    Expo — iOS + Android
packages/
  shared/    Төрөл + Zod схем (нэг эх сурвалж)
  domain/    Бизнес логик: улаан туг, эрх, төсөв, эмнэлгийн эрэмбэ
  api-client/
  ui-tokens/
prisma/      Схем + seed
docs/        PRD, архитектур, API гэрээ
legacy-prototype/  v5 прототип (дизайн/текстийн лавлагаа)
```

**Гол зарчим:** аюулгүй байдалд нөлөөлөх логик (улаан туг, багцын эрх) `packages/domain`-д **нэг л удаа** бичигдэж, бүрэн тесттэй байна. Клиент дээр UX-ийн төлөө, backend дээр эрх мэдлийн эх сурвалж болгож хэрэглэнэ.

---

## Эхлүүлэх

```bash
# 1. Хамаарал суулгах
pnpm install

# 2. Орчны тохиргоо
cp .env.example .env
# FIELD_ENCRYPTION_KEY, BLIND_INDEX_KEY, JWT_* утгуудыг үүсгэнэ:
#   openssl rand -base64 32

# 3. Өгөгдлийн сан + файл хадгалалт
pnpm db:up
pnpm db:migrate
pnpm db:seed

# 4. Хөгжүүлэлтийн сервер
pnpm dev
```

### Одоо байгаа DB-г migration-д холбох (нэг удаа)

Хэрэв локал эсвэл staging DB өмнө нь `prisma db push`-ээр үүссэн бол эхний migration-ийг
аль хэдийн хэрэгжсэн гэж нэг удаа тэмдэглэнэ. Энэ команд SQL ажиллуулахгүй, зөвхөн
`_prisma_migrations` түүхийг baseline болгоно.

```bash
pnpm exec prisma migrate resolve --applied 0001_init
```

| Апп | Хаяг |
|---|---|
| API | http://localhost:4000/api/v1 |
| Вэб | http://localhost:3000 |
| Админ | http://localhost:3001 |
| Prisma Studio | `pnpm db:studio` |

---

## Тест

```bash
pnpm test                          # бүх багц
pnpm --filter @hospital/domain test  # зөвхөн домэйн логик
```

---

## ⚠️ Аюулгүй байдлын заавал мөрдөх дүрэм

1. **`.env` файлыг git-д хэзээ ч оруулахгүй.** Production нууц утга KMS/Secret Manager-т.
2. **Улаан тугийн дүрэм** (`packages/domain/src/red-flag-rules.ts`) — эмнэлгийн мэргэжилтэн хянаж баталгаажуулаагүй дүрэм production-д ажиллахгүй (`clinicallyReviewed: false`). Энэ хамгаалалтыг тойрч гарахгүй.
3. **Эрүүл мэндийн өгөгдөлд хандах бүр** аудит логт бүртгэгдэнэ. Interceptor-ыг унтраахгүй.
4. **Багцын эрхийн шалгалт** backend дээр заавал давхарлагдана. Клиентийн шалгалтад найдахгүй.
5. **Бичиг баримт** зөвхөн түр хугацааны signed URL-ээр. Нийтийн URL үүсгэхгүй.
6. **Хятад эмчид өгөгдөл дамжуулахын өмнө** тусдаа зөвшөөрөл (`crossBorderConsentAt`) шалгана.

---

## Баримт бичиг

- [Бүтээгдэхүүний шаардлага (PRD)](docs/01-PRD.md)
- [Архитектур](docs/02-ARCHITECTURE.md)
- [API гэрээ](docs/03-API-CONTRACT.md)
- [Биеийн зураглалын клиник таксономи](body-map-clinical-taxonomy.md)
