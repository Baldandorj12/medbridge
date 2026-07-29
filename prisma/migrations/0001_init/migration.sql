-- CreateEnum
CREATE TYPE "Role" AS ENUM ('patient', 'doctor', 'coordinator', 'admin');

-- CreateEnum
CREATE TYPE "Relation" AS ENUM ('self', 'parent', 'child', 'spouse', 'sibling', 'other');

-- CreateEnum
CREATE TYPE "Sex" AS ENUM ('male', 'female', 'other');

-- CreateEnum
CREATE TYPE "DocumentKind" AS ENUM ('diagnosis', 'labResult', 'medication', 'imaging', 'other');

-- CreateEnum
CREATE TYPE "VerificationStatus" AS ENUM ('verified', 'unverified', 'mock');

-- CreateEnum
CREATE TYPE "ConsultationStatus" AS ENUM ('draft', 'submitted', 'boardRequested', 'boardCompleted', 'tripPlanning', 'completed', 'cancelled');

-- CreateEnum
CREATE TYPE "IntentType" AS ENUM ('findHospital', 'symptomCheck', 'planTrip');

-- CreateEnum
CREATE TYPE "Severity" AS ENUM ('mild', 'moderate', 'severe');

-- CreateEnum
CREATE TYPE "PlanId" AS ENUM ('free', 'precheck', 'board', 'care');

-- CreateEnum
CREATE TYPE "SubscriptionStatus" AS ENUM ('pendingPayment', 'active', 'expired', 'refunded', 'cancelled');

-- CreateEnum
CREATE TYPE "PaymentProvider" AS ENUM ('qpay', 'card', 'bankTransfer');

-- CreateEnum
CREATE TYPE "PaymentStatus" AS ENUM ('created', 'pending', 'paid', 'failed', 'refunded');

-- CreateEnum
CREATE TYPE "BoardChannel" AS ENUM ('appVideo', 'wechat', 'phone');

-- CreateEnum
CREATE TYPE "BoardStage" AS ENUM ('submitted', 'documentsReview', 'mnDoctorReview', 'schedulingCn', 'scheduled', 'consultationDone', 'planReady');

-- CreateEnum
CREATE TYPE "BoardOutcomeType" AS ENUM ('come', 'tests', 'watch', 'emergency');

-- CreateEnum
CREATE TYPE "TripItemKind" AS ENUM ('flight', 'hotel', 'pickup', 'interpreter');

-- CreateTable
CREATE TABLE "User" (
    "id" TEXT NOT NULL,
    "phone" TEXT NOT NULL,
    "phoneVerified" BOOLEAN NOT NULL DEFAULT false,
    "passwordHash" TEXT,
    "role" "Role" NOT NULL DEFAULT 'patient',
    "locale" TEXT NOT NULL DEFAULT 'mn',
    "crossBorderConsentAt" TIMESTAMP(3),
    "termsAcceptedAt" TIMESTAMP(3),
    "disabledAt" TIMESTAMP(3),
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "User_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "Session" (
    "id" TEXT NOT NULL,
    "userId" TEXT NOT NULL,
    "refreshTokenHash" TEXT NOT NULL,
    "userAgent" TEXT,
    "ip" TEXT,
    "expiresAt" TIMESTAMP(3) NOT NULL,
    "revokedAt" TIMESTAMP(3),
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "Session_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "OtpChallenge" (
    "id" TEXT NOT NULL,
    "userId" TEXT,
    "phone" TEXT NOT NULL,
    "codeHash" TEXT NOT NULL,
    "attempts" INTEGER NOT NULL DEFAULT 0,
    "consumedAt" TIMESTAMP(3),
    "expiresAt" TIMESTAMP(3) NOT NULL,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "OtpChallenge_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "Patient" (
    "id" TEXT NOT NULL,
    "userId" TEXT NOT NULL,
    "relation" "Relation" NOT NULL,
    "name" TEXT NOT NULL,
    "birthYear" INTEGER,
    "sex" "Sex",
    "phone" TEXT,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,
    "deletedAt" TIMESTAMP(3),

    CONSTRAINT "Patient_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "Document" (
    "id" TEXT NOT NULL,
    "patientId" TEXT NOT NULL,
    "kind" "DocumentKind" NOT NULL,
    "title" TEXT,
    "note" TEXT,
    "storageKey" TEXT NOT NULL,
    "mimeType" TEXT NOT NULL,
    "sizeBytes" INTEGER NOT NULL,
    "checksum" TEXT NOT NULL,
    "consultationId" TEXT,
    "uploadedAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "deletedAt" TIMESTAMP(3),

    CONSTRAINT "Document_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "BodyRegion" (
    "id" TEXT NOT NULL,
    "parentId" TEXT,
    "view" TEXT NOT NULL,
    "nameMn" TEXT NOT NULL,
    "nameCn" TEXT,
    "nameLatin" TEXT,
    "hitArea" JSONB,
    "a11yLabel" TEXT,
    "sortOrder" INTEGER NOT NULL DEFAULT 0,

    CONSTRAINT "BodyRegion_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "Symptom" (
    "id" TEXT NOT NULL,
    "nameMn" TEXT NOT NULL,
    "nameCn" TEXT,
    "descMn" TEXT,
    "redFlagWeight" INTEGER NOT NULL DEFAULT 0,
    "concepts" TEXT[] DEFAULT ARRAY[]::TEXT[],
    "sortOrder" INTEGER NOT NULL DEFAULT 0,

    CONSTRAINT "Symptom_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "Department" (
    "id" TEXT NOT NULL,
    "nameMn" TEXT NOT NULL,
    "nameCn" TEXT NOT NULL,

    CONSTRAINT "Department_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "Hospital" (
    "id" TEXT NOT NULL,
    "nameCn" TEXT NOT NULL,
    "nameMn" TEXT NOT NULL,
    "nameEn" TEXT,
    "addressCn" TEXT NOT NULL,
    "addressMn" TEXT,
    "branch" TEXT,
    "latitude" DOUBLE PRECISION,
    "longitude" DOUBLE PRECISION,
    "rationaleMn" TEXT,
    "priceMinCny" INTEGER,
    "priceMaxCny" INTEGER,
    "waitHours" INTEGER,
    "hasInterpreterMn" BOOLEAN NOT NULL DEFAULT false,
    "acceptsForeigners" BOOLEAN NOT NULL DEFAULT false,
    "nameStatus" "VerificationStatus" NOT NULL DEFAULT 'unverified',
    "addressStatus" "VerificationStatus" NOT NULL DEFAULT 'unverified',
    "rationaleStatus" "VerificationStatus" NOT NULL DEFAULT 'unverified',
    "verifiedAt" TIMESTAMP(3),
    "sourceUrl" TEXT,
    "isActive" BOOLEAN NOT NULL DEFAULT true,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "Hospital_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "HospitalDepartment" (
    "hospitalId" TEXT NOT NULL,
    "departmentId" TEXT NOT NULL,
    "strength" INTEGER NOT NULL DEFAULT 50,

    CONSTRAINT "HospitalDepartment_pkey" PRIMARY KEY ("hospitalId","departmentId")
);

-- CreateTable
CREATE TABLE "HospitalTag" (
    "id" TEXT NOT NULL,
    "hospitalId" TEXT NOT NULL,
    "labelMn" TEXT NOT NULL,
    "status" "VerificationStatus" NOT NULL DEFAULT 'unverified',

    CONSTRAINT "HospitalTag_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "Consultation" (
    "id" TEXT NOT NULL,
    "patientId" TEXT,
    "anonymousSessionId" TEXT,
    "intent" "IntentType",
    "status" "ConsultationStatus" NOT NULL DEFAULT 'draft',
    "freeText" TEXT,
    "transcript" TEXT,
    "hasRedFlag" BOOLEAN NOT NULL DEFAULT false,
    "redFlagDismissedAt" TIMESTAMP(3),
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,
    "submittedAt" TIMESTAMP(3),

    CONSTRAINT "Consultation_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "ConsultationRegion" (
    "id" TEXT NOT NULL,
    "consultationId" TEXT NOT NULL,
    "regionId" TEXT NOT NULL,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "ConsultationRegion_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "ConsultationSymptom" (
    "id" TEXT NOT NULL,
    "consultationRegionId" TEXT NOT NULL,
    "symptomId" TEXT NOT NULL,
    "severity" "Severity",
    "durationDays" INTEGER,

    CONSTRAINT "ConsultationSymptom_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "ConsultationAnswer" (
    "id" TEXT NOT NULL,
    "consultationId" TEXT NOT NULL,
    "questionId" TEXT NOT NULL,
    "value" TEXT NOT NULL,
    "answeredAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "ConsultationAnswer_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "RedFlagEvent" (
    "id" TEXT NOT NULL,
    "consultationId" TEXT NOT NULL,
    "ruleId" TEXT NOT NULL,
    "matched" JSONB NOT NULL,
    "severity" TEXT NOT NULL,
    "dismissedAt" TIMESTAMP(3),
    "notifiedTeamAt" TIMESTAMP(3),
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "RedFlagEvent_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "HospitalRecommendation" (
    "id" TEXT NOT NULL,
    "consultationId" TEXT NOT NULL,
    "hospitalId" TEXT NOT NULL,
    "departmentId" TEXT,
    "rank" INTEGER NOT NULL,
    "score" DOUBLE PRECISION NOT NULL,
    "reasonMn" TEXT,
    "selectedAt" TIMESTAMP(3),
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "HospitalRecommendation_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "Plan" (
    "id" "PlanId" NOT NULL,
    "nameMn" TEXT NOT NULL,
    "priceMnt" INTEGER NOT NULL,
    "unitMn" TEXT,
    "rank" INTEGER NOT NULL,
    "isActive" BOOLEAN NOT NULL DEFAULT true,

    CONSTRAINT "Plan_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "PlanFeature" (
    "id" TEXT NOT NULL,
    "planId" "PlanId" NOT NULL,
    "labelMn" TEXT NOT NULL,
    "included" BOOLEAN NOT NULL,
    "sortOrder" INTEGER NOT NULL DEFAULT 0,

    CONSTRAINT "PlanFeature_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "Subscription" (
    "id" TEXT NOT NULL,
    "userId" TEXT NOT NULL,
    "planId" "PlanId" NOT NULL,
    "consultationId" TEXT,
    "status" "SubscriptionStatus" NOT NULL DEFAULT 'pendingPayment',
    "startsAt" TIMESTAMP(3),
    "expiresAt" TIMESTAMP(3),
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "Subscription_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "Payment" (
    "id" TEXT NOT NULL,
    "userId" TEXT NOT NULL,
    "subscriptionId" TEXT,
    "provider" "PaymentProvider" NOT NULL,
    "amountMnt" INTEGER NOT NULL,
    "status" "PaymentStatus" NOT NULL DEFAULT 'created',
    "idempotencyKey" TEXT NOT NULL,
    "providerRef" TEXT,
    "rawWebhook" JSONB,
    "paidAt" TIMESTAMP(3),
    "refundedAt" TIMESTAMP(3),
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "Payment_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "BoardRequest" (
    "id" TEXT NOT NULL,
    "consultationId" TEXT NOT NULL,
    "stage" "BoardStage" NOT NULL DEFAULT 'submitted',
    "channel" "BoardChannel",
    "requestedSlot" TIMESTAMP(3),
    "confirmedSlot" TIMESTAMP(3),
    "meetingUrl" TEXT,
    "wechatState" INTEGER NOT NULL DEFAULT 0,
    "assignedDoctorId" TEXT,
    "internalNotes" TEXT,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "BoardRequest_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "BoardStatusEvent" (
    "id" TEXT NOT NULL,
    "boardRequestId" TEXT NOT NULL,
    "stage" "BoardStage" NOT NULL,
    "noteMn" TEXT,
    "actorId" TEXT,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "BoardStatusEvent_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "BoardOutcome" (
    "id" TEXT NOT NULL,
    "boardRequestId" TEXT NOT NULL,
    "type" "BoardOutcomeType" NOT NULL,
    "titleMn" TEXT NOT NULL,
    "summaryMn" TEXT NOT NULL,
    "points" JSONB NOT NULL,
    "recommendedHospitalId" TEXT,
    "recommendedDeptId" TEXT,
    "issuedByDoctorId" TEXT,
    "issuedAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "acknowledgedAt" TIMESTAMP(3),

    CONSTRAINT "BoardOutcome_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "TripOption" (
    "id" TEXT NOT NULL,
    "kind" "TripItemKind" NOT NULL,
    "titleMn" TEXT NOT NULL,
    "descMn" TEXT,
    "priceMnt" INTEGER NOT NULL,
    "isActive" BOOLEAN NOT NULL DEFAULT true,
    "sortOrder" INTEGER NOT NULL DEFAULT 0,

    CONSTRAINT "TripOption_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "TripPlan" (
    "id" TEXT NOT NULL,
    "consultationId" TEXT NOT NULL,
    "unlockedAt" TIMESTAMP(3),
    "arrivalDate" TIMESTAMP(3),
    "nights" INTEGER NOT NULL DEFAULT 4,
    "visaChecklist" JSONB NOT NULL DEFAULT '[false,false,false,false]',
    "totalBudgetMnt" INTEGER,
    "budgetSnapshot" JSONB,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "TripPlan_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "TripSelection" (
    "id" TEXT NOT NULL,
    "tripPlanId" TEXT NOT NULL,
    "kind" "TripItemKind" NOT NULL,
    "optionId" TEXT NOT NULL,
    "quantity" INTEGER NOT NULL DEFAULT 1,
    "priceMnt" INTEGER NOT NULL,

    CONSTRAINT "TripSelection_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "AuditLog" (
    "id" TEXT NOT NULL,
    "actorId" TEXT,
    "actorRole" "Role",
    "action" TEXT NOT NULL,
    "resourceType" TEXT NOT NULL,
    "resourceId" TEXT,
    "consultationId" TEXT,
    "ip" TEXT,
    "userAgent" TEXT,
    "metadata" JSONB,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "AuditLog_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "FollowUp" (
    "id" TEXT NOT NULL,
    "consultationId" TEXT NOT NULL,
    "dueAt" TIMESTAMP(3) NOT NULL,
    "titleMn" TEXT NOT NULL,
    "noteMn" TEXT,
    "completedAt" TIMESTAMP(3),
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "FollowUp_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "Phrase" (
    "id" TEXT NOT NULL,
    "mn" TEXT NOT NULL,
    "cn" TEXT NOT NULL,
    "pronunciation" TEXT,
    "category" TEXT NOT NULL DEFAULT 'general',
    "sortOrder" INTEGER NOT NULL DEFAULT 0,

    CONSTRAINT "Phrase_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "_RegionSymptoms" (
    "A" TEXT NOT NULL,
    "B" TEXT NOT NULL
);

-- CreateIndex
CREATE UNIQUE INDEX "User_phone_key" ON "User"("phone");

-- CreateIndex
CREATE INDEX "User_role_idx" ON "User"("role");

-- CreateIndex
CREATE UNIQUE INDEX "Session_refreshTokenHash_key" ON "Session"("refreshTokenHash");

-- CreateIndex
CREATE INDEX "Session_userId_idx" ON "Session"("userId");

-- CreateIndex
CREATE INDEX "OtpChallenge_phone_createdAt_idx" ON "OtpChallenge"("phone", "createdAt");

-- CreateIndex
CREATE INDEX "Patient_userId_idx" ON "Patient"("userId");

-- CreateIndex
CREATE INDEX "Document_patientId_idx" ON "Document"("patientId");

-- CreateIndex
CREATE INDEX "Document_consultationId_idx" ON "Document"("consultationId");

-- CreateIndex
CREATE INDEX "BodyRegion_parentId_idx" ON "BodyRegion"("parentId");

-- CreateIndex
CREATE INDEX "BodyRegion_view_idx" ON "BodyRegion"("view");

-- CreateIndex
CREATE INDEX "HospitalTag_hospitalId_idx" ON "HospitalTag"("hospitalId");

-- CreateIndex
CREATE INDEX "Consultation_patientId_idx" ON "Consultation"("patientId");

-- CreateIndex
CREATE INDEX "Consultation_status_idx" ON "Consultation"("status");

-- CreateIndex
CREATE INDEX "Consultation_anonymousSessionId_idx" ON "Consultation"("anonymousSessionId");

-- CreateIndex
CREATE UNIQUE INDEX "ConsultationRegion_consultationId_regionId_key" ON "ConsultationRegion"("consultationId", "regionId");

-- CreateIndex
CREATE UNIQUE INDEX "ConsultationSymptom_consultationRegionId_symptomId_key" ON "ConsultationSymptom"("consultationRegionId", "symptomId");

-- CreateIndex
CREATE UNIQUE INDEX "ConsultationAnswer_consultationId_questionId_key" ON "ConsultationAnswer"("consultationId", "questionId");

-- CreateIndex
CREATE INDEX "RedFlagEvent_consultationId_idx" ON "RedFlagEvent"("consultationId");

-- CreateIndex
CREATE INDEX "HospitalRecommendation_consultationId_rank_idx" ON "HospitalRecommendation"("consultationId", "rank");

-- CreateIndex
CREATE UNIQUE INDEX "HospitalRecommendation_consultationId_hospitalId_key" ON "HospitalRecommendation"("consultationId", "hospitalId");

-- CreateIndex
CREATE INDEX "PlanFeature_planId_idx" ON "PlanFeature"("planId");

-- CreateIndex
CREATE INDEX "Subscription_userId_status_idx" ON "Subscription"("userId", "status");

-- CreateIndex
CREATE UNIQUE INDEX "Payment_idempotencyKey_key" ON "Payment"("idempotencyKey");

-- CreateIndex
CREATE INDEX "Payment_userId_idx" ON "Payment"("userId");

-- CreateIndex
CREATE INDEX "Payment_status_idx" ON "Payment"("status");

-- CreateIndex
CREATE UNIQUE INDEX "BoardRequest_consultationId_key" ON "BoardRequest"("consultationId");

-- CreateIndex
CREATE INDEX "BoardRequest_stage_idx" ON "BoardRequest"("stage");

-- CreateIndex
CREATE INDEX "BoardRequest_assignedDoctorId_idx" ON "BoardRequest"("assignedDoctorId");

-- CreateIndex
CREATE INDEX "BoardStatusEvent_boardRequestId_createdAt_idx" ON "BoardStatusEvent"("boardRequestId", "createdAt");

-- CreateIndex
CREATE UNIQUE INDEX "BoardOutcome_boardRequestId_key" ON "BoardOutcome"("boardRequestId");

-- CreateIndex
CREATE INDEX "TripOption_kind_idx" ON "TripOption"("kind");

-- CreateIndex
CREATE UNIQUE INDEX "TripPlan_consultationId_key" ON "TripPlan"("consultationId");

-- CreateIndex
CREATE UNIQUE INDEX "TripSelection_tripPlanId_kind_key" ON "TripSelection"("tripPlanId", "kind");

-- CreateIndex
CREATE INDEX "AuditLog_actorId_createdAt_idx" ON "AuditLog"("actorId", "createdAt");

-- CreateIndex
CREATE INDEX "AuditLog_resourceType_resourceId_idx" ON "AuditLog"("resourceType", "resourceId");

-- CreateIndex
CREATE INDEX "AuditLog_consultationId_idx" ON "AuditLog"("consultationId");

-- CreateIndex
CREATE INDEX "AuditLog_createdAt_idx" ON "AuditLog"("createdAt");

-- CreateIndex
CREATE INDEX "FollowUp_consultationId_idx" ON "FollowUp"("consultationId");

-- CreateIndex
CREATE INDEX "FollowUp_dueAt_idx" ON "FollowUp"("dueAt");

-- CreateIndex
CREATE UNIQUE INDEX "_RegionSymptoms_AB_unique" ON "_RegionSymptoms"("A", "B");

-- CreateIndex
CREATE INDEX "_RegionSymptoms_B_index" ON "_RegionSymptoms"("B");

-- AddForeignKey
ALTER TABLE "Session" ADD CONSTRAINT "Session_userId_fkey" FOREIGN KEY ("userId") REFERENCES "User"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "OtpChallenge" ADD CONSTRAINT "OtpChallenge_userId_fkey" FOREIGN KEY ("userId") REFERENCES "User"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "Patient" ADD CONSTRAINT "Patient_userId_fkey" FOREIGN KEY ("userId") REFERENCES "User"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "Document" ADD CONSTRAINT "Document_patientId_fkey" FOREIGN KEY ("patientId") REFERENCES "Patient"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "Document" ADD CONSTRAINT "Document_consultationId_fkey" FOREIGN KEY ("consultationId") REFERENCES "Consultation"("id") ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "BodyRegion" ADD CONSTRAINT "BodyRegion_parentId_fkey" FOREIGN KEY ("parentId") REFERENCES "BodyRegion"("id") ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "HospitalDepartment" ADD CONSTRAINT "HospitalDepartment_hospitalId_fkey" FOREIGN KEY ("hospitalId") REFERENCES "Hospital"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "HospitalDepartment" ADD CONSTRAINT "HospitalDepartment_departmentId_fkey" FOREIGN KEY ("departmentId") REFERENCES "Department"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "HospitalTag" ADD CONSTRAINT "HospitalTag_hospitalId_fkey" FOREIGN KEY ("hospitalId") REFERENCES "Hospital"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "Consultation" ADD CONSTRAINT "Consultation_patientId_fkey" FOREIGN KEY ("patientId") REFERENCES "Patient"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "ConsultationRegion" ADD CONSTRAINT "ConsultationRegion_consultationId_fkey" FOREIGN KEY ("consultationId") REFERENCES "Consultation"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "ConsultationRegion" ADD CONSTRAINT "ConsultationRegion_regionId_fkey" FOREIGN KEY ("regionId") REFERENCES "BodyRegion"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "ConsultationSymptom" ADD CONSTRAINT "ConsultationSymptom_consultationRegionId_fkey" FOREIGN KEY ("consultationRegionId") REFERENCES "ConsultationRegion"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "ConsultationSymptom" ADD CONSTRAINT "ConsultationSymptom_symptomId_fkey" FOREIGN KEY ("symptomId") REFERENCES "Symptom"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "ConsultationAnswer" ADD CONSTRAINT "ConsultationAnswer_consultationId_fkey" FOREIGN KEY ("consultationId") REFERENCES "Consultation"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "RedFlagEvent" ADD CONSTRAINT "RedFlagEvent_consultationId_fkey" FOREIGN KEY ("consultationId") REFERENCES "Consultation"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "HospitalRecommendation" ADD CONSTRAINT "HospitalRecommendation_consultationId_fkey" FOREIGN KEY ("consultationId") REFERENCES "Consultation"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "HospitalRecommendation" ADD CONSTRAINT "HospitalRecommendation_hospitalId_fkey" FOREIGN KEY ("hospitalId") REFERENCES "Hospital"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "PlanFeature" ADD CONSTRAINT "PlanFeature_planId_fkey" FOREIGN KEY ("planId") REFERENCES "Plan"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "Subscription" ADD CONSTRAINT "Subscription_userId_fkey" FOREIGN KEY ("userId") REFERENCES "User"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "Subscription" ADD CONSTRAINT "Subscription_planId_fkey" FOREIGN KEY ("planId") REFERENCES "Plan"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "Payment" ADD CONSTRAINT "Payment_userId_fkey" FOREIGN KEY ("userId") REFERENCES "User"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "Payment" ADD CONSTRAINT "Payment_subscriptionId_fkey" FOREIGN KEY ("subscriptionId") REFERENCES "Subscription"("id") ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "BoardRequest" ADD CONSTRAINT "BoardRequest_consultationId_fkey" FOREIGN KEY ("consultationId") REFERENCES "Consultation"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "BoardRequest" ADD CONSTRAINT "BoardRequest_assignedDoctorId_fkey" FOREIGN KEY ("assignedDoctorId") REFERENCES "User"("id") ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "BoardStatusEvent" ADD CONSTRAINT "BoardStatusEvent_boardRequestId_fkey" FOREIGN KEY ("boardRequestId") REFERENCES "BoardRequest"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "BoardOutcome" ADD CONSTRAINT "BoardOutcome_boardRequestId_fkey" FOREIGN KEY ("boardRequestId") REFERENCES "BoardRequest"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "TripPlan" ADD CONSTRAINT "TripPlan_consultationId_fkey" FOREIGN KEY ("consultationId") REFERENCES "Consultation"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "TripSelection" ADD CONSTRAINT "TripSelection_tripPlanId_fkey" FOREIGN KEY ("tripPlanId") REFERENCES "TripPlan"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "TripSelection" ADD CONSTRAINT "TripSelection_optionId_fkey" FOREIGN KEY ("optionId") REFERENCES "TripOption"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "AuditLog" ADD CONSTRAINT "AuditLog_actorId_fkey" FOREIGN KEY ("actorId") REFERENCES "User"("id") ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "AuditLog" ADD CONSTRAINT "AuditLog_consultationId_fkey" FOREIGN KEY ("consultationId") REFERENCES "Consultation"("id") ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "_RegionSymptoms" ADD CONSTRAINT "_RegionSymptoms_A_fkey" FOREIGN KEY ("A") REFERENCES "BodyRegion"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "_RegionSymptoms" ADD CONSTRAINT "_RegionSymptoms_B_fkey" FOREIGN KEY ("B") REFERENCES "Symptom"("id") ON DELETE CASCADE ON UPDATE CASCADE;

