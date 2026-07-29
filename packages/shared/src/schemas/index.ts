import { z } from 'zod';

/**
 * Нэг тодорхойлолт — backend валидац хийхэд, клиент маягт шалгахад хоёуланд нь.
 * API гэрээ (docs/03-API-CONTRACT.md) энэ файлаас гарна.
 */

// ─── Нийтлэг ────────────────────────────────────────────────────────────────

/** Монголын утасны дугаар, E.164 */
export const phoneSchema = z
  .string()
  .trim()
  .regex(/^\+976\d{8}$/, 'Утасны дугаар +976XXXXXXXX хэлбэртэй байна');

export const cuidSchema = z.string().min(20).max(40);

// ─── Auth ───────────────────────────────────────────────────────────────────

export const otpRequestSchema = z.object({
  phone: phoneSchema,
});

export const otpVerifySchema = z.object({
  phone: phoneSchema,
  code: z.string().length(4).regex(/^\d{4}$/, 'Код 4 оронтой тоо байна'),
  anonymousSessionId: z.string().uuid().optional(),
});

export const passwordLoginSchema = z.object({
  phone: phoneSchema,
  password: z.string().min(8, 'Нууц үг хамгийн багадаа 8 тэмдэгт'),
});

export const consentSchema = z.object({
  terms: z.boolean().optional(),
  /** Хятад эмчид эрүүл мэндийн өгөгдөл дамжуулах тусдаа зөвшөөрөл (PRD §4.1) */
  crossBorder: z.boolean().optional(),
});

// ─── Профайл ────────────────────────────────────────────────────────────────

export const relationSchema = z.enum(['self', 'parent', 'child', 'spouse', 'sibling', 'other']);
export const sexSchema = z.enum(['male', 'female', 'other']);

export const createPatientSchema = z.object({
  relation: relationSchema,
  name: z.string().trim().min(1, 'Нэр оруулна уу').max(100),
  birthYear: z
    .number()
    .int()
    .min(1900)
    .max(new Date().getFullYear())
    .optional(),
  sex: sexSchema.optional(),
  phone: phoneSchema.optional(),
});

export const updatePatientSchema = createPatientSchema.partial();

// ─── Зөвлөгөө ───────────────────────────────────────────────────────────────

export const intentSchema = z.enum(['findHospital', 'symptomCheck', 'planTrip']);
export const severitySchema = z.enum(['mild', 'moderate', 'severe']);

export const createConsultationSchema = z.object({
  patientId: cuidSchema.optional(),
  intent: intentSchema,
});

export const putRegionsSchema = z.object({
  regions: z
    .array(
      z.object({
        regionId: z.string().min(1),
        symptoms: z
          .array(
            z.object({
              symptomId: z.string().min(1),
              severity: severitySchema.optional(),
              durationDays: z.number().int().min(0).max(3650).optional(),
            }),
          )
          .max(20),
      }),
    )
    .max(10, 'Хамгийн ихдээ 10 бүс сонгоно'),
});

export const patchConsultationSchema = z.object({
  freeText: z.string().max(500, 'Хамгийн ихдээ 500 тэмдэгт').optional(),
  transcript: z.string().max(5000).optional(),
});

export const putAnswersSchema = z.object({
  answers: z
    .array(
      z.object({
        questionId: z.string().min(1),
        value: z.string().min(1),
      }),
    )
    .max(20),
});

// ─── Бичиг баримт ───────────────────────────────────────────────────────────

export const documentKindSchema = z.enum([
  'diagnosis',
  'labResult',
  'medication',
  'imaging',
  'other',
]);

const ALLOWED_MIME = [
  'image/jpeg',
  'image/png',
  'image/heic',
  'image/webp',
  'application/pdf',
] as const;

export const uploadUrlSchema = z.object({
  patientId: cuidSchema,
  kind: documentKindSchema,
  mimeType: z.enum(ALLOWED_MIME),
  sizeBytes: z
    .number()
    .int()
    .positive()
    .max(10 * 1024 * 1024, 'Файл 10MB-аас хэтрэхгүй'),
});

export const confirmDocumentSchema = z.object({
  patientId: cuidSchema,
  consultationId: cuidSchema.optional(),
  kind: documentKindSchema,
  storageKey: z.string().min(1),
  checksum: z.string().min(1),
  title: z.string().max(200).optional(),
});

// ─── Багц, төлбөр ───────────────────────────────────────────────────────────

export const planIdSchema = z.enum(['free', 'precheck', 'board', 'care']);

export const createSubscriptionSchema = z.object({
  planId: planIdSchema,
  consultationId: cuidSchema.optional(),
});

export const createPaymentSchema = z.object({
  subscriptionId: cuidSchema,
  provider: z.enum(['qpay', 'card', 'bankTransfer']),
});

// ─── Doctor Board ───────────────────────────────────────────────────────────

export const boardChannelSchema = z.enum(['appVideo', 'wechat', 'phone']);
export const boardStageSchema = z.enum([
  'submitted',
  'documentsReview',
  'mnDoctorReview',
  'schedulingCn',
  'scheduled',
  'consultationDone',
  'planReady',
]);
export const boardOutcomeTypeSchema = z.enum(['come', 'tests', 'watch', 'emergency']);

export const createBoardRequestSchema = z.object({
  consultationId: cuidSchema,
  channel: boardChannelSchema,
  requestedSlot: z.string().datetime(),
});

export const advanceStageSchema = z.object({
  stage: boardStageSchema,
  noteMn: z.string().max(1000).optional(),
});

export const createOutcomeSchema = z.object({
  type: boardOutcomeTypeSchema,
  titleMn: z.string().min(1).max(200),
  summaryMn: z.string().min(1).max(4000),
  points: z.array(z.string().max(300)).min(1).max(10),
  recommendedHospitalId: cuidSchema.optional(),
  recommendedDeptId: z.string().optional(),
});

// ─── Аялал ──────────────────────────────────────────────────────────────────

export const tripItemKindSchema = z.enum(['flight', 'hotel', 'pickup', 'interpreter']);

export const putTripPlanSchema = z.object({
  arrivalDate: z.string().datetime().optional(),
  nights: z.number().int().min(1).max(60).optional(),
  selections: z
    .array(
      z.object({
        kind: tripItemKindSchema,
        optionId: cuidSchema,
      }),
    )
    .max(4)
    .optional(),
  visaChecklist: z.array(z.boolean()).length(4).optional(),
});

// ─── Төрөл гаргах ───────────────────────────────────────────────────────────

export type OtpRequestInput = z.infer<typeof otpRequestSchema>;
export type OtpVerifyInput = z.infer<typeof otpVerifySchema>;
export type CreatePatientInput = z.infer<typeof createPatientSchema>;
export type PutRegionsInput = z.infer<typeof putRegionsSchema>;
export type PutAnswersInput = z.infer<typeof putAnswersSchema>;
export type UploadUrlInput = z.infer<typeof uploadUrlSchema>;
export type ConfirmDocumentInput = z.infer<typeof confirmDocumentSchema>;
export type CreateBoardRequestInput = z.infer<typeof createBoardRequestSchema>;
export type CreateOutcomeInput = z.infer<typeof createOutcomeSchema>;
export type PutTripPlanInput = z.infer<typeof putTripPlanSchema>;
