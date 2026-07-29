import { describe, expect, it } from 'vitest';
import { assertNotificationIsNonClinical, canAdvance } from '../board-flow.js';

describe('board-flow', () => {
  it('шат алгасахыг зөвшөөрөхгүй', () => {
    expect(canAdvance('submitted', 'planReady', 'coordinator')).toBe(false);
  });

  it('координатор дараагийн шат руу дэвшүүлнэ', () => {
    expect(canAdvance('submitted', 'documentsReview', 'coordinator')).toBe(true);
  });

  it('эмч зөвхөн mnDoctorReview -> schedulingCn шилжилт хийнэ', () => {
    expect(canAdvance('mnDoctorReview', 'schedulingCn', 'doctor')).toBe(true);
    expect(canAdvance('submitted', 'documentsReview', 'doctor')).toBe(false);
  });

  it('мэдэгдлийн текст эмнэлгийн мэдээлэл агуулахгүй', () => {
    expect(assertNotificationIsNonClinical('Таны хүсэлтийн төлөв өөрчлөгдлөө.')).toBe(true);
    expect(assertNotificationIsNonClinical('Таны элэгний онош гарлаа.')).toBe(false);
  });
});
