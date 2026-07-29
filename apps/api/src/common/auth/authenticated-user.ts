import type { PlanId, Role } from '@hospital/shared';

/** JWT-ээс задарсан хэрэглэгчийн мэдээлэл — `request.user` дээр байрлана. */
export interface AuthenticatedUser {
  id: string;
  role: Role;
  /** Идэвхтэй багц — эрхийн шалгалтад ашиглана */
  plan: PlanId | null;
  /** Хятад эмчид өгөгдөл дамжуулах зөвшөөрөл өгсөн эсэх */
  crossBorderConsent: boolean;
  sessionId: string;
}

declare module 'express' {
  interface Request {
    user?: AuthenticatedUser;
  }
}
