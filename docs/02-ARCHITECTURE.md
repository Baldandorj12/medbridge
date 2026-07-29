# Архитектур ба техникийн дизайн

**Хувилбар:** 1.0 · **Огноо:** 2026-07-28

---

## 1. Технологийн сонголт ба үндэслэл

| Давхарга | Сонголт | Яагаад |
|---|---|---|
| Хэл | **TypeScript** (бүх давхаргад) | Вэб/мобайл/backend хооронд төрөл, валидаци, бизнес логик хуваалцана |
| Backend | **NestJS** | Модульчлагдсан бүтэц, DI, guard/interceptor нь RBAC + аудит логт төгс тохирно |
| DB | **PostgreSQL 16** | Реляц өгөгдөл (хэрэглэгч→профайл→хүсэлт→board→аялал), `pgcrypto` шифрлэлт, JSONB уян хатан талбарт |
| ORM | **Prisma** | Төрөл-аюулгүй, migration сайн, schema нь баримт болно |
| Вэб | **Next.js 15 (App Router)** | SEO (эмнэлгийн хуудсууд органик хайлтаар олдоно), server actions, зураг оптимизаци |
| Мобайл | **Expo (React Native)** | Нэг кодоос iOS+Android, OTA шинэчлэлт, вэбтэй React мэдлэг хуваалцана |
| UI | **Tailwind + shadcn/ui** (вэб) · **NativeWind** (мобайл) | Прототипийн дизайн токеныг шууд буулгана |
| Төлөв | **TanStack Query + Zustand** | Сервер төлөв vs UI төлөв тусгаарлана |
| Файл | **S3-нийцтэй** (Cloudflare R2) | Хувийн bucket, signed URL |
| SMS | **Мессеж Про / Skytel API** | Монголын дотоодын OTP |
| Төлбөр | **QPay** + **Golomt eCommerce** | Монголын зах зээлийн стандарт |
| Deploy | **Docker + Fly.io** (эхэлж), CI: GitHub Actions | Хямд эхлэл, дараа AWS руу шилжих боломж |

### Прототипээс юуг хадгалж авах вэ

Дараах зүйлс маш үнэ цэнтэй тул шууд шилжүүлнэ:

- **Дизайн токен** (`:root` дэх өнгө, товч/картын хэв маяг) → Tailwind config
- **Биеийн зураглалын өгөгдөл** (`region-catalog.json`, `bodymap-data.js`, зурагнууд) → seed + статик asset
- **Шинж тэмдгийн каталог** (`symptoms-mn.js`) → DB seed
- **Эмнэлэг, багц, аяллын өгөгдөл** (`app-data.js`) → DB seed
- **UX урсгал ба текст** (35 дэлгэц) → Next.js route бүтэц

---

## 2. Монорепогийн бүтэц

```
hospital-app/
├─ apps/
│  ├─ api/                  # NestJS backend
│  ├─ web/                  # Next.js — өвчтөний вэб апп
│  ├─ admin/                # Next.js — координатор/эмчийн панел
│  └─ mobile/               # Expo — iOS + Android
├─ packages/
│  ├─ shared/               # Төрөл, Zod схем, тогтмол (бүх апп хэрэглэнэ)
│  ├─ api-client/           # Төрөл-аюулгүй API клиент (web+mobile+admin)
│  ├─ domain/               # Бизнес логик: red flag дүрэм, төсөв тооцоо, багцын эрх
│  └─ ui-tokens/            # Дизайн токен (өнгө, зай, фонт)
├─ prisma/
│  ├─ schema.prisma
│  └─ seed/                 # Прототипийн өгөгдлөөс үүсгэсэн seed
├─ legacy-prototype/        # Одоогийн v5 прототип (лавлагаа)
├─ docs/
├─ docker-compose.yml
└─ pnpm-workspace.yaml
```

**Гол зарчим:** улаан тугийн дүрэм, төсвийн тооцоо, багцын эрхийн шалгалт зэрэг бизнес логик `packages/domain`-д **нэг л удаа** бичигдэж, backend болон клиент хоёулаа хэрэглэнэ. Клиент дээр UX-ийн төлөө, backend дээр эрх мэдлийн эх сурвалж болгож.

---

## 3. Өгөгдлийн загвар

### 3.1 Гол entity-үүд

```
User (данс, утасны дугаар)
 └─ Patient (профайл: өөрөө / ээж / хүүхэд …)
     ├─ Document (шинжилгээ, онош, эм — шифрлэгдсэн)
     └─ Consultation (нэг зовиурын мөчлөг)  ◄── ГОЛ ENTITY
         ├─ ConsultationRegion (сонгосон биеийн бүс)
         │   └─ ConsultationSymptom (тухайн бүсийн шинж тэмдэг)
         ├─ ConsultationAnswer (динамик асуултын хариу)
         ├─ RedFlagEvent (яаралтай шинж илэрсэн бүртгэл)
         ├─ HospitalRecommendation (санал болгосон эмнэлгүүд)
         ├─ BoardRequest (Doctor Board хүсэлт)
         │   ├─ BoardStatusEvent (7 үе шатны түүх)
         │   └─ BoardOutcome (дүгнэлт)
         └─ TripPlan (аяллын төлөвлөгөө)
             └─ TripSelection (нислэг/буудал/угталт/орчуулагч)

Subscription (хэрэглэгчийн идэвхтэй багц)
 └─ Payment (гүйлгээ)

Hospital · Department · BodyRegion · Symptom · Plan  ← лавлагааны хүснэгт
AuditLog ← бүх эрүүл мэндийн өгөгдлийн хандалт
```

### 3.2 Яагаад `Consultation` гол entity вэ?

Хэрэглэгч нэг зовиураар нэг мөчлөг явна: зовиур → санал → board → аялал → хяналт. Энэ бүхэн нэг `Consultation`-д харьяалагдана. Хожим ижил хүн өөр зовиураар дахин ирвэл шинэ `Consultation` үүснэ. Ингэснээр:

- Түүх нь тодорхой (өвчтөний өмнөх мөчлөгүүдийг эмч харна)
- Төлбөр нь мөчлөгт холбогдоно (Board 180k = нэг consultation)
- Аудит лог нь мөчлөгөөр бүлэглэгдэнэ

### 3.3 Шифрлэлтийн стратеги

| Түвшин | Юу | Арга |
|---|---|---|
| **Талбар** | Зовиурын текст, онош, эмийн жагсаалт, board тэмдэглэл | Аппликейшн түвшний AES-256-GCM (`packages/shared/crypto`), түлхүүр KMS-д |
| **Файл** | Бичиг баримт (зураг, PDF) | S3 server-side encryption + хувийн bucket + 15 минутын signed URL |
| **Бүхэлд** | Бүх DB | Disk-level encryption at rest |
| **Дамжуулалт** | Бүх холболт | TLS 1.3, HSTS, certificate pinning (мобайл) |

Хайлт хийх шаардлагатай шифрлэгдсэн талбарт HMAC blind index ашиглана.

### 3.4 Аудит лог

Эрүүл мэндийн өгөгдөл агуулсан **бүх** унших/бичих үйлдэл бүртгэгдэнэ:

```
AuditLog { actorId, actorRole, action, resourceType, resourceId,
           consultationId, ip, userAgent, createdAt }
```

- NestJS interceptor-оор автомат (гараар бичихийг найдахгүй)
- Зөвхөн нэмэгддэг (append-only) — UPDATE/DELETE эрх DB түвшинд хаагдсан
- Тусдаа хадгалалт, 7 жил хадгална

---

## 4. Эрхийн загвар (RBAC)

| Үүрэг | Юу харна | Юу хийнэ |
|---|---|---|
| `patient` | Зөвхөн өөрийн данс дахь профайл, consultation | Зовиур оруулах, багц авах, аялал төлөвлөх |
| `doctor` | Зөвхөн өөрт **оноогдсон** BoardRequest | Дүгнэлт бичих, тэмдэглэл нэмэх |
| `coordinator` | Бүх идэвхтэй хүсэлт | Төлөв дэвшүүлэх, цаг тохирох, аялал зохион байгуулах |
| `admin` | Бүх зүйл + лавлагааны сан | Эмнэлэг/багц удирдах, хэрэглэгчийн үүрэг олгох |

**Хэрэгжүүлэлт:** NestJS `@Roles()` decorator + Prisma middleware-ээр мөр түвшний шүүлт (`patient` бол `where.userId = ctx.userId` автоматаар нэмэгдэнэ). Guard-ыг тойрч гарах боломжгүй байхаар default-deny.

---

## 5. API загвар

- **REST**, `/api/v1/…`, JSON
- Хүсэлт/хариу бүр `packages/shared` дахь **Zod схемээр** валидацлагдана — нэг тодорхойлолт, backend болон клиент хоёулаа хэрэглэнэ
- Алдааны нэгдсэн формат: `{ error: { code, message, details? } }`
- Auth: **JWT access token (15 мин) + refresh token (30 хоног, ротацитай)**
- Rate limit: OTP endpoint-д хатуу (1 удаа / 60 сек / дугаар), бусдад стандарт
- Idempotency key: төлбөр, хүсэлт үүсгэх endpoint-д заавал

Дэлгэрэнгүйг `03-API-CONTRACT.md`-ээс үзнэ үү.

---

## 6. Домэйн логик — `packages/domain`

Гурван апп хуваалцах цэвэр функцууд (side-effect-гүй, бүрэн тесттэй):

### 6.1 `redFlag.ts`
```ts
evaluateRedFlags(input: { regions, symptoms, answers }): RedFlagResult
```
Дүрмүүд өгөгдөл болгож `red-flag-rules.ts`-д тодорхойлогдоно (кодод шингээхгүй) — ингэснээр эмч хянахад хялбар, тест бичихэд амархан, дараа админ панелаас удирдах боломжтой.

### 6.2 `questions.ts`
```ts
buildQuestions(regions, symptoms): Question[]
```
Сонгосон шинж тэмдгээс хамаарч асуултын мод үүсгэнэ.

### 6.3 `entitlements.ts`
```ts
can(plan: PlanId, feature: Feature): boolean
planRank(plan): number
```
Прототипийн `PLAN_RANK` логикийг албажуулсан хувилбар. **Backend дээр заавал давхар шалгана** — клиентийн шалгалт зөвхөн UX-ийн төлөө.

### 6.4 `budget.ts`
```ts
computeBudget(plan, tripSelections, hospital): BudgetBreakdown
```

### 6.5 `hospitalMatch.ts`
```ts
rankHospitals(regions, symptoms, filters, hospitals): RankedHospital[]
```
MVP-д дүрэмд суурилсан (шинж тэмдэг → тасаг → эмнэлгийн хүч). Дараагийн шатанд сурах загвар.

---

## 7. Гуравдагч талын интеграци

| Үйлчилгээ | Хэрэглээ | Fallback |
|---|---|---|
| SMS gateway | OTP, төлөвийн мэдэгдэл | Хоёр дахь провайдер |
| QPay | Төлбөр | Банкны шилжүүлэг + гар баталгаажуулалт |
| Cloudflare R2 | Бичиг баримт | — |
| Push (Expo / FCM / APNs) | Board төлөв өөрчлөгдөх | SMS |
| Видео дуудлага | 3 талт зөвлөгөө | WeChat, утас |
| STT (монгол хэл) | Дуу хоолойгоор зовиур оруулах | Текст оруулах |

**Зарчим:** гуравдагч тал бүрийн ард адаптер интерфэйс тавина (`ISmsProvider`, `IPaymentProvider`) — провайдер солиход домэйн код өөрчлөгдөхгүй.

---

## 8. Орчин

| Орчин | Зориулалт | Өгөгдөл |
|---|---|---|
| `local` | Хөгжүүлэлт | Docker compose, seed өгөгдөл |
| `staging` | QA, туршилт | Бодит бус өгөгдөл, sandbox төлбөр |
| `production` | Бодит | Бодит өгөгдөл, хязгаарлагдсан хандалт |

Production DB-д хөгжүүлэгч шууд хандахгүй. Бүх өөрчлөлт migration-аар.

---

## 9. Шилжилтийн төлөвлөгөө (прототип → бүтээгдэхүүн)

| Спринт | Гаралт |
|---|---|
| **S0** | Монорепо, Docker, Prisma schema, CI, seed |
| **S1** | Auth (OTP+JWT), профайл, RBAC, аудит лог |
| **S2** | Intake API + вэб: биеийн зураглал, шинж тэмдэг, асуулт, улаан туг |
| **S3** | Эмнэлгийн санал, шүүлтүүр, эмнэлгийн дэлгэрэнгүй |
| **S4** | Багц, төлбөр (QPay), эрхийн шалгалт |
| **S5** | Doctor Board урсгал + админ панел |
| **S6** | Аяллын төлөвлөлт, төсөв, офлайн горим |
| **S7** | Мобайл апп (Expo) — вэбийн бүх урсгал |
| **S8** | Тест, аюулгүй байдлын аудит, deploy, App Store/Play |

Прототип `legacy-prototype/`-д хадгалагдаж, дизайн болон текстийн лавлагаа болно.
