import type { BoardStage, Role } from '@hospital/shared';

const NEXT: Record<BoardStage, BoardStage[]> = {
  submitted: ['documentsReview'],
  documentsReview: ['mnDoctorReview'],
  mnDoctorReview: ['schedulingCn'],
  schedulingCn: ['scheduled'],
  scheduled: ['consultationDone'],
  consultationDone: ['planReady'],
  planReady: [],
};

export function canAdvance(from: BoardStage, to: BoardStage, actorRole: Role): boolean {
  if (!['coordinator', 'admin', 'doctor'].includes(actorRole)) return false;
  if (actorRole === 'doctor') {
    return from === 'mnDoctorReview' && to === 'schedulingCn';
  }
  return NEXT[from]?.includes(to) ?? false;
}

export function assertNotificationIsNonClinical(message: string): boolean {
  const blocked = ['онош', 'өвчин', 'эмчилгээ', 'цус', 'элэг', 'зүрх', 'хавдар'];
  const lower = message.toLowerCase();
  return !blocked.some((word) => lower.includes(word));
}
