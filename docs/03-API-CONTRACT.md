# API гэрээ — v1

**Суурь:** `https://api.<domain>/api/v1`
**Формат:** JSON · **Auth:** `Authorization: Bearer <accessToken>`
**Валидаци:** бүх хүсэлт/хариу `packages/shared/schemas`-ийн Zod схемээр

---

## 0. Нийтлэг дүрэм

### Алдааны формат

```json
{ "error": { "code": "VALIDATION_FAILED", "message": "Утасны дугаар буруу байна", "details": { "field": "phone" } } }
```

| Код | HTTP | Тайлбар |
|---|---|---|
| `VALIDATION_FAILED` | 400 | Оролт схемд нийцээгүй |
| `UNAUTHENTICATED` | 401 | Токен байхгүй/хүчингүй |
| `FORBIDDEN` | 403 | Эрх хүрэхгүй (RBAC эсвэл багц) |
| `PLAN_REQUIRED` | 403 | Багц шаардлагатай — `details.requiredPlan` |
| `NOT_FOUND` | 404 | |
| `CONFLICT` | 409 | Давхардсан үйлдэл |
| `RATE_LIMITED` | 429 | `details.retryAfterSec` |
| `INTERNAL` | 500 | |

### Толгойнууд
- `Idempotency-Key` — POST /payments, POST /board-requests-д **заавал**
- `X-Anonymous-Session` — нэвтрэхээс өмнөх сессийн ID
- `Accept-Language` — `mn` (үндсэн)

### Хуудаслалт
`?cursor=<id>&limit=20` → `{ items: [], nextCursor: string | null }`

---

## 1. Нэвтрэлт `/auth`

| Method | Path | Тайлбар |
|---|---|---|
| POST | `/auth/otp/request` | `{ phone }` → OTP илгээнэ. Rate limit: 1/60сек/дугаар |
| POST | `/auth/otp/verify` | `{ phone, code, anonymousSessionId? }` → `{ accessToken, refreshToken, user }` |
| POST | `/auth/password/login` | `{ phone, password }` → токен |
| POST | `/auth/refresh` | `{ refreshToken }` → шинэ хос (ротаци) |
| POST | `/auth/logout` | Идэвхтэй сессийг цуцлана |
| GET | `/auth/me` | Одоогийн хэрэглэгч + эрх |
| POST | `/auth/consent` | `{ terms?: bool, crossBorder?: bool }` — хилээр дамжуулах зөвшөөрөл |

**Тэмдэглэл:** `otp/verify` дээр `anonymousSessionId` дамжуулбал нэвтрэхээс өмнө үүсгэсэн `Consultation` шинэ хэрэглэгчийн профайлд холбогдоно (PRD F-4.4).

---

## 2. Профайл `/patients`

| Method | Path | Тайлбар |
|---|---|---|
| GET | `/patients` | Дансны бүх профайл |
| POST | `/patients` | `{ relation, name, birthYear?, sex? }` |
| GET | `/patients/:id` | |
| PATCH | `/patients/:id` | |
| DELETE | `/patients/:id` | Зөөлөн устгал |

---

## 3. Лавлагаа `/catalog` (нээлттэй, кэшлэгдэнэ)

| Method | Path | Тайлбар |
|---|---|---|
| GET | `/catalog/body-regions?view=body-front` | Шатлалт бүсүүд + hitArea |
| GET | `/catalog/body-regions/:id/symptoms` | Тухайн бүсийн шинж тэмдэг |
| GET | `/catalog/plans` | Багц + шинжүүд |
| GET | `/catalog/trip-options?kind=flight` | Аяллын хувилбарууд |
| GET | `/catalog/phrases` | Офлайн хятад фраз |

`Cache-Control: public, max-age=3600`

---

## 4. Зөвлөгөөний мөчлөг `/consultations`

| Method | Path | Тайлбар |
|---|---|---|
| POST | `/consultations` | `{ patientId?, intent }` → draft үүсгэнэ. Нэвтрээгүй бол `X-Anonymous-Session` шаардана |
| GET | `/consultations` | Хэрэглэгчийн мөчлөгүүд |
| GET | `/consultations/:id` | Бүрэн төлөв (бүс, шинж, хариу, санал, board, аялал) |
| PUT | `/consultations/:id/regions` | `{ regions: [{ regionId, symptoms: [{ symptomId, severity?, durationDays? }] }] }` — бүтнээр солино |
| PATCH | `/consultations/:id` | `{ freeText?, transcript? }` |
| GET | `/consultations/:id/questions` | Динамик асуултууд (domain логикоор үүссэн) |
| PUT | `/consultations/:id/answers` | `{ answers: [{ questionId, value }] }` |
| POST | `/consultations/:id/submit` | Улаан туг үнэлж, эмнэлгийн санал үүсгэнэ |
| GET | `/consultations/:id/recommendations` | `?sort=wait\|price\|distance&interpreter=true` |
| POST | `/consultations/:id/recommendations/:hospitalId/select` | |

### `POST /consultations/:id/submit` хариу

```json
{
  "status": "submitted",
  "redFlag": {
    "triggered": true,
    "severity": "emergency",
    "titleMn": "Яаралтай тусламжид хандах шаардлагатай",
    "matchedSymptoms": ["Цээж дарж, чангааж өвдөх", "Амьсгаадах"],
    "actions": [{ "type": "call", "value": "103", "labelMn": "103 руу залгах" }]
  },
  "recommendationCount": 3
}
```

> `redFlag.severity === "emergency"` үед клиент **бүх** цаг захиалга/аяллын товчийг түгжинэ.

---

## 5. Бичиг баримт `/documents`

| Method | Path | Тайлбар |
|---|---|---|
| POST | `/documents/upload-url` | `{ patientId, kind, mimeType, sizeBytes }` → `{ uploadUrl, storageKey, expiresIn }` |
| POST | `/documents` | `{ patientId, consultationId?, kind, storageKey, checksum, title? }` — байршуулалт дууссаны дараа баталгаажуулна |
| GET | `/documents/:id/download-url` | 15 минутын signed URL. **Аудит логт бүртгэгдэнэ** |
| DELETE | `/documents/:id` | |

Файл backend-ээр дамжихгүй — клиент шууд S3-д signed PUT-ээр байршуулна.

---

## 6. Багц ба төлбөр

| Method | Path | Тайлбар |
|---|---|---|
| GET | `/subscriptions` | Идэвхтэй багц + эрх |
| POST | `/subscriptions` | `{ planId, consultationId? }` → `pendingPayment` |
| POST | `/payments` | `{ subscriptionId, provider }` + `Idempotency-Key` → `{ paymentId, qrCode?, deepLinks?, redirectUrl? }` |
| GET | `/payments/:id` | Төлөв асуух (polling) |
| POST | `/webhooks/qpay` | Провайдерын вэбхүүк (гарын үсэг шалгана) |

**Дүрэм:** эрх зөвхөн `payment.status === paid` вэбхүүк ирсний дараа нээгдэнэ. Клиентийн мэдэгдэлд итгэхгүй.

---

## 7. Doctor Board `/board-requests`

### Өвчтөний талаас

| Method | Path | Тайлбар |
|---|---|---|
| POST | `/board-requests` | `{ consultationId, channel, requestedSlot }` + `Idempotency-Key`. `board` багц шаардана |
| GET | `/board-requests/:id` | Төлөв, үе шатны түүх, дүгнэлт |
| GET | `/board-requests/:id/slots` | Боломжит цагууд |
| PATCH | `/board-requests/:id` | Цаг/суваг солих (`scheduled`-ээс өмнө) |
| POST | `/board-requests/:id/outcome/acknowledge` | Дүгнэлт уншсаныг тэмдэглэх |

### Дотоод (coordinator / doctor)

| Method | Path | Эрх |
|---|---|---|
| GET | `/admin/board-requests?stage=…` | coordinator, admin |
| POST | `/admin/board-requests/:id/stage` | `{ stage, noteMn? }` — coordinator |
| POST | `/admin/board-requests/:id/assign` | `{ doctorId }` — coordinator |
| POST | `/admin/board-requests/:id/outcome` | `{ type, titleMn, summaryMn, points[], recommendedHospitalId? }` — doctor |
| GET | `/admin/consultations/:id` | Бүрэн клиник дүр зураг — doctor (зөвхөн оноогдсон), coordinator |

`stage` дэвшихэд өвчтөнд push + SMS илгээгдэнэ.

---

## 8. Аяллын төлөвлөлт `/trip-plans`

| Method | Path | Тайлбар |
|---|---|---|
| GET | `/consultations/:id/trip-plan` | Түгжээтэй бол `403 PLAN_REQUIRED` эсвэл `403 TRIP_LOCKED` |
| PUT | `/consultations/:id/trip-plan` | `{ arrivalDate?, nights?, selections: [{ kind, optionId }], visaChecklist? }` |
| GET | `/consultations/:id/trip-plan/budget` | Задаргаатай төсөв |

### Төсвийн хариу

```json
{
  "currency": "MNT",
  "lines": [
    { "kind": "plan", "labelMn": "Аяллын дэмжлэг багц", "amount": 390000 },
    { "kind": "flight", "labelMn": "Хүннү Эйр · шууд", "amount": 1620000 },
    { "kind": "hotel", "labelMn": "Эмнэлгийн урд, 4 од × 4 хоног", "amount": 840000 },
    { "kind": "pickup", "labelMn": "Угтах + эмнэлэг хүргэх", "amount": 160000 },
    { "kind": "interpreter", "labelMn": "Мэргэжлийн орчуулагч", "amount": 380000 }
  ],
  "medicalEstimate": { "minMnt": 196000, "maxMnt": 441000, "note": "¥400–900 · ханш 490₮" },
  "totalMinMnt": 3586000,
  "totalMaxMnt": 3831000,
  "fxRate": 490,
  "fxAsOf": "2026-07-28"
}
```

---

## 9. Хяналт `/follow-ups`

| Method | Path | Тайлбар |
|---|---|---|
| GET | `/consultations/:id/follow-ups` | 30 хоногийн хяналтын зүйлс |
| POST | `/consultations/:id/follow-ups/:fid/complete` | |

---

## 10. Админ лавлагаа `/admin`

| Method | Path | Эрх |
|---|---|---|
| GET/POST/PATCH | `/admin/hospitals` | admin |
| POST | `/admin/hospitals/:id/verify` | `{ field, status, sourceUrl }` — admin |
| GET/POST/PATCH | `/admin/plans`, `/admin/trip-options` | admin |
| GET | `/admin/audit-logs?consultationId=…` | admin |

---

## 11. Аудит логт заавал бүртгэгдэх үйлдлүүд

- `consultation.read` — дотоод хэрэглэгч өвчтөний мөчлөг нээх бүрд
- `document.download_url_issued`
- `board.outcome_created`, `board.stage_changed`
- `patient.read`, `patient.updated`
- `auth.login`, `auth.consent_given`
- `admin.role_changed`

Interceptor-оор автомат бүртгэгдэнэ — endpoint бүрд гараар бичихгүй.
