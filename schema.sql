-- =====================================================================
-- MedBridge — Монгол ⇄ Хятад эмнэлгийн платформ
-- PostgreSQL schema (MVP)
-- =====================================================================

CREATE EXTENSION IF NOT EXISTS "pgcrypto";

-- ---------- ENUM төрлүүд ----------
CREATE TYPE user_role        AS ENUM ('patient','doctor','hospital','translator','admin');
CREATE TYPE user_status      AS ENUM ('active','pending_verification','suspended','deleted');
CREATE TYPE lang_code        AS ENUM ('mn','zh','en','ru');
CREATE TYPE gender_t         AS ENUM ('male','female','other');
CREATE TYPE verify_status    AS ENUM ('pending','approved','rejected');
CREATE TYPE appt_type        AS ENUM ('online_consultation','hospital_visit','follow_up');
CREATE TYPE appt_status      AS ENUM (
  'draft','consultation_requested','doctor_reviewing','recommendation_ready',
  'hospital_selected','translator_selected','payment_pending','confirmed',
  'in_service','completed','cancelled','refunded');
CREATE TYPE doc_category     AS ENUM ('lab_result','imaging','discharge_summary','prescription','passport','insurance','other');
CREATE TYPE payment_kind     AS ENUM ('consultation_fee','brokerage_fee','translator_deposit','hospital_deposit','followup_fee','platform_fee');
CREATE TYPE payment_status   AS ENUM ('pending','processing','paid','failed','refunded','partially_refunded');
CREATE TYPE order_status     AS ENUM ('pending','accepted','declined','cancelled','completed');
CREATE TYPE review_target    AS ENUM ('doctor','hospital','translator','platform');

-- =====================================================================
-- 1. Хэрэглэгч
-- =====================================================================
CREATE TABLE users (
  id              uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  role            user_role   NOT NULL,
  email           text UNIQUE,
  phone           text UNIQUE,
  password_hash   text        NOT NULL,
  full_name       text        NOT NULL,
  preferred_lang  lang_code   NOT NULL DEFAULT 'mn',
  status          user_status NOT NULL DEFAULT 'active',
  avatar_url      text,
  last_login_at   timestamptz,
  created_at      timestamptz NOT NULL DEFAULT now(),
  updated_at      timestamptz NOT NULL DEFAULT now()
);
CREATE INDEX idx_users_role ON users(role);

CREATE TABLE patients (
  id                 uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id            uuid UNIQUE NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  birth_date         date,
  gender             gender_t,
  city               text,
  emergency_contact  text,
  blood_type         text,
  allergies          text,
  chronic_conditions text,
  consent_signed_at  timestamptz,          -- эрсдэлийн зөвшөөрөл
  created_at         timestamptz NOT NULL DEFAULT now()
);

-- Өвчний асуулга (нэг өвчтөнд олон удаа)
CREATE TABLE intake_forms (
  id             uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  patient_id     uuid NOT NULL REFERENCES patients(id) ON DELETE CASCADE,
  chief_complaint text NOT NULL,
  duration        text,
  prior_diagnosis text,
  current_meds    text,
  preferred_lang  lang_code NOT NULL DEFAULT 'mn',
  answers         jsonb NOT NULL DEFAULT '{}',
  created_at      timestamptz NOT NULL DEFAULT now()
);
CREATE INDEX idx_intake_patient ON intake_forms(patient_id);

-- =====================================================================
-- 2. Эмч
-- =====================================================================
CREATE TABLE doctors (
  id                  uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id             uuid UNIQUE NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  specialty           text NOT NULL,
  sub_specialties     text[],
  license_no          text NOT NULL,
  license_file_url    text,
  license_expires_at  date,
  experience_years    int  NOT NULL DEFAULT 0,
  languages           lang_code[] NOT NULL DEFAULT '{mn}',
  bio                 text,
  consultation_fee    numeric(12,2) NOT NULL DEFAULT 0,
  rating              numeric(2,1) NOT NULL DEFAULT 0,
  rating_count        int NOT NULL DEFAULT 0,
  verify_status       verify_status NOT NULL DEFAULT 'pending',
  verified_at         timestamptz,
  created_at          timestamptz NOT NULL DEFAULT now()
);
CREATE INDEX idx_doctors_specialty ON doctors(specialty);

CREATE TABLE doctor_availability (
  id         uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  doctor_id  uuid NOT NULL REFERENCES doctors(id) ON DELETE CASCADE,
  starts_at  timestamptz NOT NULL,
  ends_at    timestamptz NOT NULL,
  is_booked  boolean NOT NULL DEFAULT false,
  UNIQUE (doctor_id, starts_at)
);

-- =====================================================================
-- 3. Эмнэлэг
-- =====================================================================
CREATE TABLE hospitals (
  id                 uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id            uuid UNIQUE REFERENCES users(id) ON DELETE SET NULL,
  name_mn            text NOT NULL,
  name_zh            text,
  name_en            text,
  city               text NOT NULL,
  province           text,
  address            text,
  grade              text,                    -- 3甲 гэх мэт
  accepts_intl       boolean NOT NULL DEFAULT false,
  support_languages  lang_code[] NOT NULL DEFAULT '{zh}',
  price_level        text,                    -- low / mid / high
  avg_wait_days      int,
  rating             numeric(2,1) NOT NULL DEFAULT 0,
  rating_count       int NOT NULL DEFAULT 0,
  contract_file_url  text,
  verify_status      verify_status NOT NULL DEFAULT 'pending',
  created_at         timestamptz NOT NULL DEFAULT now()
);
CREATE INDEX idx_hospitals_city ON hospitals(city);

CREATE TABLE hospital_departments (
  id            uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  hospital_id   uuid NOT NULL REFERENCES hospitals(id) ON DELETE CASCADE,
  name_mn       text NOT NULL,
  name_zh       text,
  specialty     text NOT NULL,
  head_doctor   text,
  est_price_min numeric(12,2),
  est_price_max numeric(12,2),
  wait_days     int
);
CREATE INDEX idx_dept_hospital ON hospital_departments(hospital_id);

CREATE TABLE hospital_slots (
  id            uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  department_id uuid NOT NULL REFERENCES hospital_departments(id) ON DELETE CASCADE,
  slot_date     date NOT NULL,
  slot_time     time,
  capacity      int NOT NULL DEFAULT 1,
  booked        int NOT NULL DEFAULT 0
);

-- Үнийн багц
CREATE TABLE service_packages (
  id            uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  hospital_id   uuid REFERENCES hospitals(id) ON DELETE CASCADE,
  title         text NOT NULL,
  description   text,
  includes      text[],
  price_min     numeric(12,2),
  price_max     numeric(12,2),
  currency      char(3) NOT NULL DEFAULT 'MNT',
  is_active     boolean NOT NULL DEFAULT true
);

-- =====================================================================
-- 4. Орчуулагч
-- =====================================================================
CREATE TABLE translators (
  id                       uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id                  uuid UNIQUE NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  languages                lang_code[] NOT NULL DEFAULT '{mn,zh}',
  chinese_level            text,                -- HSK 4/5/6
  medical_experience_years int NOT NULL DEFAULT 0,
  specialties              text[],              -- хавдар, зүрх, ортопед...
  city                     text NOT NULL,
  gender                   gender_t,
  hourly_rate              numeric(12,2) NOT NULL DEFAULT 0,
  daily_rate               numeric(12,2) NOT NULL DEFAULT 0,
  rating                   numeric(2,1) NOT NULL DEFAULT 0,
  rating_count             int NOT NULL DEFAULT 0,
  is_verified              boolean NOT NULL DEFAULT false,
  verify_status            verify_status NOT NULL DEFAULT 'pending',
  availability_status      text NOT NULL DEFAULT 'available',
  id_document_url          text,
  created_at               timestamptz NOT NULL DEFAULT now()
);
CREATE INDEX idx_translators_city ON translators(city);
CREATE INDEX idx_translators_spec ON translators USING gin(specialties);

CREATE TABLE translator_availability (
  id            uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  translator_id uuid NOT NULL REFERENCES translators(id) ON DELETE CASCADE,
  day           date NOT NULL,
  is_free       boolean NOT NULL DEFAULT true,
  UNIQUE (translator_id, day)
);

CREATE TABLE translator_orders (
  id             uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  appointment_id uuid,                       -- FK доор нэмэгдэнэ
  translator_id  uuid NOT NULL REFERENCES translators(id) ON DELETE CASCADE,
  patient_id     uuid NOT NULL REFERENCES patients(id) ON DELETE CASCADE,
  start_date     date NOT NULL,
  days           int  NOT NULL DEFAULT 1,
  rate_type      text NOT NULL DEFAULT 'daily',
  total_amount   numeric(12,2) NOT NULL,
  status         order_status NOT NULL DEFAULT 'pending',
  responded_at   timestamptz,
  created_at     timestamptz NOT NULL DEFAULT now()
);

-- =====================================================================
-- 5. Зөвлөгөө ба цаг товлолт
-- =====================================================================
CREATE TABLE appointments (
  id                uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  code              text UNIQUE NOT NULL,        -- APT-2201
  patient_id        uuid NOT NULL REFERENCES patients(id) ON DELETE CASCADE,
  doctor_id         uuid REFERENCES doctors(id) ON DELETE SET NULL,
  hospital_id       uuid REFERENCES hospitals(id) ON DELETE SET NULL,
  department_id     uuid REFERENCES hospital_departments(id) ON DELETE SET NULL,
  translator_id     uuid REFERENCES translators(id) ON DELETE SET NULL,
  intake_form_id    uuid REFERENCES intake_forms(id) ON DELETE SET NULL,
  appointment_type  appt_type   NOT NULL DEFAULT 'online_consultation',
  appointment_date  timestamptz,
  city              text,
  status            appt_status NOT NULL DEFAULT 'draft',
  notes             text,
  cancelled_reason  text,
  created_at        timestamptz NOT NULL DEFAULT now(),
  updated_at        timestamptz NOT NULL DEFAULT now()
);
CREATE INDEX idx_appt_patient ON appointments(patient_id);
CREATE INDEX idx_appt_status  ON appointments(status);
ALTER TABLE translator_orders
  ADD CONSTRAINT fk_order_appt FOREIGN KEY (appointment_id) REFERENCES appointments(id) ON DELETE CASCADE;

-- Төлөв солигдсон түүх (audit)
CREATE TABLE appointment_status_history (
  id             bigserial PRIMARY KEY,
  appointment_id uuid NOT NULL REFERENCES appointments(id) ON DELETE CASCADE,
  from_status    appt_status,
  to_status      appt_status NOT NULL,
  changed_by     uuid REFERENCES users(id),
  note           text,
  created_at     timestamptz NOT NULL DEFAULT now()
);

CREATE TABLE consultations (
  id                 uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  appointment_id     uuid NOT NULL REFERENCES appointments(id) ON DELETE CASCADE,
  doctor_id          uuid NOT NULL REFERENCES doctors(id),
  patient_id         uuid NOT NULL REFERENCES patients(id),
  channel            text NOT NULL DEFAULT 'chat',   -- chat / video
  started_at         timestamptz,
  ended_at           timestamptz,
  doctor_note        text,
  preliminary_opinion text,
  required_tests     text[],
  recommended_hospital_id   uuid REFERENCES hospitals(id),
  recommended_department_id uuid REFERENCES hospital_departments(id),
  created_at         timestamptz NOT NULL DEFAULT now()
);

-- =====================================================================
-- 6. Эмнэлгийн бичиг баримт
-- =====================================================================
CREATE TABLE medical_documents (
  id                  uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  patient_id          uuid NOT NULL REFERENCES patients(id) ON DELETE CASCADE,
  appointment_id      uuid REFERENCES appointments(id) ON DELETE SET NULL,
  file_url            text NOT NULL,          -- шифрлэгдсэн санд
  file_name           text NOT NULL,
  file_type           text NOT NULL,          -- pdf / jpg / dicom
  file_size_bytes     bigint,
  document_category   doc_category NOT NULL DEFAULT 'other',
  translated_file_url text,
  translated_by       uuid REFERENCES translators(id),
  checksum_sha256     text,
  uploaded_at         timestamptz NOT NULL DEFAULT now(),
  deleted_at          timestamptz
);
CREATE INDEX idx_docs_patient ON medical_documents(patient_id);

-- Хэн, хэзээ, ямар файлыг үзсэн (нууцлалын audit)
CREATE TABLE document_access_log (
  id          bigserial PRIMARY KEY,
  document_id uuid NOT NULL REFERENCES medical_documents(id) ON DELETE CASCADE,
  user_id     uuid NOT NULL REFERENCES users(id),
  action      text NOT NULL,                  -- view / download
  ip          inet,
  created_at  timestamptz NOT NULL DEFAULT now()
);

-- =====================================================================
-- 7. Төлбөр
-- =====================================================================
CREATE TABLE payments (
  id               uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  appointment_id   uuid REFERENCES appointments(id) ON DELETE SET NULL,
  payer_id         uuid NOT NULL REFERENCES users(id),
  kind             payment_kind   NOT NULL,
  amount           numeric(12,2)  NOT NULL,
  currency         char(3)        NOT NULL DEFAULT 'MNT',
  platform_fee     numeric(12,2)  NOT NULL DEFAULT 0,
  provider         text,                       -- qpay / khanbank / alipay / wechat
  provider_txn_id  text,
  status           payment_status NOT NULL DEFAULT 'pending',
  paid_at          timestamptz,
  refunded_amount  numeric(12,2) NOT NULL DEFAULT 0,
  refunded_at      timestamptz,
  created_at       timestamptz NOT NULL DEFAULT now()
);
CREATE INDEX idx_payments_appt ON payments(appointment_id);

CREATE TABLE payouts (
  id          uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  payee_id    uuid NOT NULL REFERENCES users(id),
  amount      numeric(12,2) NOT NULL,
  period_from date, period_to date,
  status      text NOT NULL DEFAULT 'pending',
  paid_at     timestamptz
);

-- =====================================================================
-- 8. Харилцаа, үнэлгээ, гомдол
-- =====================================================================
CREATE TABLE conversations (
  id             uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  appointment_id uuid REFERENCES appointments(id) ON DELETE CASCADE,
  created_at     timestamptz NOT NULL DEFAULT now()
);
CREATE TABLE conversation_members (
  conversation_id uuid NOT NULL REFERENCES conversations(id) ON DELETE CASCADE,
  user_id         uuid NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  PRIMARY KEY (conversation_id, user_id)
);
CREATE TABLE messages (
  id              bigserial PRIMARY KEY,
  conversation_id uuid NOT NULL REFERENCES conversations(id) ON DELETE CASCADE,
  sender_id       uuid NOT NULL REFERENCES users(id),
  body            text,
  attachment_url  text,
  original_lang   lang_code,
  translated_body text,
  read_at         timestamptz,
  created_at      timestamptz NOT NULL DEFAULT now()
);
CREATE INDEX idx_msg_conv ON messages(conversation_id, created_at);

CREATE TABLE reviews (
  id             uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  appointment_id uuid NOT NULL REFERENCES appointments(id) ON DELETE CASCADE,
  reviewer_id    uuid NOT NULL REFERENCES users(id),
  target_type    review_target NOT NULL,
  target_id      uuid,
  rating         int NOT NULL CHECK (rating BETWEEN 1 AND 5),
  comment        text,
  created_at     timestamptz NOT NULL DEFAULT now(),
  UNIQUE (appointment_id, reviewer_id, target_type, target_id)
);

CREATE TABLE complaints (
  id             uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  appointment_id uuid REFERENCES appointments(id) ON DELETE SET NULL,
  reporter_id    uuid NOT NULL REFERENCES users(id),
  subject        text NOT NULL,
  body           text,
  status         text NOT NULL DEFAULT 'open',   -- open / investigating / resolved / refunded
  resolution     text,
  created_at     timestamptz NOT NULL DEFAULT now(),
  resolved_at    timestamptz
);

-- =====================================================================
-- 9. Админ
-- =====================================================================
CREATE TABLE admin_users (
  id           uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id      uuid UNIQUE NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  permissions  text[] NOT NULL DEFAULT '{}',
  created_at   timestamptz NOT NULL DEFAULT now()
);

CREATE TABLE verifications (
  id            uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  subject_type  user_role NOT NULL,              -- doctor / translator / hospital
  subject_id    uuid NOT NULL,
  document_url  text,
  status        verify_status NOT NULL DEFAULT 'pending',
  reviewed_by   uuid REFERENCES admin_users(id),
  review_note   text,
  created_at    timestamptz NOT NULL DEFAULT now(),
  reviewed_at   timestamptz
);

CREATE TABLE audit_log (
  id         bigserial PRIMARY KEY,
  actor_id   uuid REFERENCES users(id),
  action     text NOT NULL,
  entity     text NOT NULL,
  entity_id  uuid,
  payload    jsonb,
  ip         inet,
  created_at timestamptz NOT NULL DEFAULT now()
);

-- =====================================================================
-- Жишээ query: орчуулагчийн matching
-- =====================================================================
-- SELECT t.*,
--        (CASE WHEN t.city = :city THEN 40 ELSE 0 END)
--      + (CASE WHEN t.specialties && :specialties THEN 25 ELSE 0 END)
--      + (CASE WHEN ta.is_free THEN 15 ELSE 0 END)
--      + t.rating * 4
--      + LEAST(t.medical_experience_years, 8) AS match_score
-- FROM translators t
-- LEFT JOIN translator_availability ta
--        ON ta.translator_id = t.id AND ta.day = :visit_date
-- WHERE t.is_verified AND t.availability_status = 'available'
-- ORDER BY match_score DESC
-- LIMIT 20;
