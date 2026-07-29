import { ExecutionContext, ForbiddenException, UnauthorizedException } from '@nestjs/common';
import { Reflector } from '@nestjs/core';
import { describe, expect, it, vi } from 'vitest';
import type { Feature, PlanId, Role } from '@hospital/shared';
import { IS_PUBLIC, REQUIRED_FEATURE, REQUIRED_ROLES } from '../auth.decorators.js';
import { RolesGuard } from '../roles.guard.js';
import type { AuthenticatedUser } from '../authenticated-user.js';

interface Meta {
  isPublic?: boolean;
  roles?: Role[];
  feature?: Feature;
}

function makeGuard(meta: Meta) {
  const reflector = {
    getAllAndOverride: vi.fn((key: string) => {
      if (key === IS_PUBLIC) return meta.isPublic;
      if (key === REQUIRED_ROLES) return meta.roles;
      if (key === REQUIRED_FEATURE) return meta.feature;
      return undefined;
    }),
  } as unknown as Reflector;

  return new RolesGuard(reflector);
}

function makeContext(user?: AuthenticatedUser): ExecutionContext {
  const request = { user, method: 'GET', path: '/api/v1/test', headers: {} };
  return {
    switchToHttp: () => ({ getRequest: () => request }),
    getHandler: () => ({}),
    getClass: () => ({}),
  } as unknown as ExecutionContext;
}

function user(role: Role, plan: PlanId | null = null): AuthenticatedUser {
  return { id: 'u1', role, plan, crossBorderConsent: false, sessionId: 's1' };
}

describe('RolesGuard — default deny', () => {
  it('нэвтрээгүй хэрэглэгчийг татгалзана', () => {
    expect(() => makeGuard({}).canActivate(makeContext())).toThrow(UnauthorizedException);
  });

  it('@Public() endpoint нэвтрэлт шаардахгүй', () => {
    expect(makeGuard({ isPublic: true }).canActivate(makeContext())).toBe(true);
  });

  it('үүрэг заагаагүй бол ямар ч нэвтэрсэн хэрэглэгч нэвтэрнэ', () => {
    expect(makeGuard({}).canActivate(makeContext(user('patient')))).toBe(true);
  });
});

describe('RolesGuard — үүргийн шалгалт', () => {
  it('зөвшөөрөгдсөн үүрэг нэвтэрнэ', () => {
    const guard = makeGuard({ roles: ['coordinator', 'admin'] });
    expect(guard.canActivate(makeContext(user('coordinator')))).toBe(true);
  });

  it('зөвшөөрөгдөөгүй үүргийг татгалзана', () => {
    const guard = makeGuard({ roles: ['coordinator', 'admin'] });
    expect(() => guard.canActivate(makeContext(user('patient')))).toThrow(ForbiddenException);
  });

  it('өвчтөн админы endpoint рүү орж чадахгүй', () => {
    const guard = makeGuard({ roles: ['admin'] });
    expect(() => guard.canActivate(makeContext(user('patient', 'care')))).toThrow(
      ForbiddenException,
    );
  });

  it('эмч координаторын endpoint рүү орж чадахгүй', () => {
    const guard = makeGuard({ roles: ['coordinator'] });
    expect(() => guard.canActivate(makeContext(user('doctor')))).toThrow(ForbiddenException);
  });
});

describe('RolesGuard — багцын эрх', () => {
  it('багцгүй өвчтөн Doctor Board руу орж чадахгүй', () => {
    const guard = makeGuard({ feature: 'doctor_board' });
    expect(() => guard.canActivate(makeContext(user('patient', null)))).toThrow(ForbiddenException);
  });

  it('үнэгүй багцаар Doctor Board хаалттай', () => {
    const guard = makeGuard({ feature: 'doctor_board' });
    expect(() => guard.canActivate(makeContext(user('patient', 'free')))).toThrow(
      ForbiddenException,
    );
  });

  it('board багцаар Doctor Board нээлттэй', () => {
    const guard = makeGuard({ feature: 'doctor_board' });
    expect(guard.canActivate(makeContext(user('patient', 'board')))).toBe(true);
  });

  it('board багцаар аяллын төлөвлөлт хаалттай', () => {
    const guard = makeGuard({ feature: 'trip_planning' });
    expect(() => guard.canActivate(makeContext(user('patient', 'board')))).toThrow(
      ForbiddenException,
    );
  });

  it('care багцаар аяллын төлөвлөлт нээлттэй', () => {
    const guard = makeGuard({ feature: 'trip_planning' });
    expect(guard.canActivate(makeContext(user('patient', 'care')))).toBe(true);
  });

  it('алдаанд шаардагдах багцыг мэдээлнэ', () => {
    const guard = makeGuard({ feature: 'trip_planning' });
    try {
      guard.canActivate(makeContext(user('patient', 'free')));
      expect.unreachable();
    } catch (error) {
      const response = (error as ForbiddenException).getResponse() as {
        error: { code: string; details: { requiredPlan: string; currentPlan: string } };
      };
      expect(response.error.code).toBe('PLAN_REQUIRED');
      expect(response.error.details.requiredPlan).toBe('care');
      expect(response.error.details.currentPlan).toBe('free');
    }
  });

  it('дотоод ажилтан багцын хязгаарлалтад захирагдахгүй', () => {
    const guard = makeGuard({ feature: 'trip_planning' });
    expect(guard.canActivate(makeContext(user('coordinator', null)))).toBe(true);
    expect(guard.canActivate(makeContext(user('doctor', null)))).toBe(true);
    expect(guard.canActivate(makeContext(user('admin', null)))).toBe(true);
  });
});

describe('RolesGuard — үүрэг ба багц хамт', () => {
  it('үүрэг таарсан ч багц хүрэхгүй бол татгалзана', () => {
    const guard = makeGuard({ roles: ['patient'], feature: 'doctor_board' });
    expect(() => guard.canActivate(makeContext(user('patient', 'free')))).toThrow(
      ForbiddenException,
    );
  });

  it('хоёул хангагдвал нэвтэрнэ', () => {
    const guard = makeGuard({ roles: ['patient'], feature: 'doctor_board' });
    expect(guard.canActivate(makeContext(user('patient', 'board')))).toBe(true);
  });
});
