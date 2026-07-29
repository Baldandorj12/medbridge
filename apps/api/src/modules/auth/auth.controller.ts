import { Body, Controller, Get, HttpCode, HttpStatus, Post, Req } from '@nestjs/common';
import { Throttle } from '@nestjs/throttler';
import type { Request } from 'express';
import {
  consentSchema,
  otpRequestSchema,
  otpVerifySchema,
  type OtpVerifyInput,
} from '@hospital/shared';
import { z } from 'zod';
import { Audit } from '../../common/audit/audit.decorator.js';
import { CurrentUser, Public } from '../../common/auth/auth.decorators.js';
import type { AuthenticatedUser } from '../../common/auth/authenticated-user.js';
import { ZodBody } from '../../common/validation/zod.pipe.js';
import { AuthService, type LoginContext } from './auth.service.js';

const refreshSchema = z.object({ refreshToken: z.string().min(20) });

@Controller('auth')
export class AuthController {
  constructor(private readonly auth: AuthService) {}

  @Public()
  @Post('otp/request')
  @HttpCode(HttpStatus.OK)
  // Нэмэлт хамгаалалт: OtpService нь дугаараар хязгаарладаг, энэ нь IP-гээр.
  @Throttle({ default: { limit: 5, ttl: 60_000 } })
  async requestOtp(@ZodBody(otpRequestSchema) body: { phone: string }) {
    return this.auth.requestOtp(body.phone);
  }

  @Public()
  @Post('otp/verify')
  @HttpCode(HttpStatus.OK)
  @Throttle({ default: { limit: 10, ttl: 60_000 } })
  @Audit({ action: 'auth.login', resourceType: 'User' })
  async verifyOtp(@ZodBody(otpVerifySchema) body: OtpVerifyInput, @Req() request: Request) {
    return this.auth.verifyOtp(body, this.contextOf(request));
  }

  @Public()
  @Post('refresh')
  @HttpCode(HttpStatus.OK)
  @Throttle({ default: { limit: 20, ttl: 60_000 } })
  async refresh(
    @ZodBody(refreshSchema) body: { refreshToken: string },
    @Req() request: Request,
  ) {
    return this.auth.refresh(body.refreshToken, this.contextOf(request));
  }

  @Post('logout')
  @HttpCode(HttpStatus.NO_CONTENT)
  async logout(@CurrentUser() user: AuthenticatedUser): Promise<void> {
    await this.auth.logout(user.sessionId);
  }

  @Get('me')
  me(@CurrentUser() user: AuthenticatedUser) {
    return {
      id: user.id,
      role: user.role,
      plan: user.plan,
      crossBorderConsent: user.crossBorderConsent,
    };
  }

  @Post('consent')
  @HttpCode(HttpStatus.NO_CONTENT)
  @Audit({ action: 'auth.consent_given', resourceType: 'User' })
  async consent(
    @ZodBody(consentSchema) body: { terms?: boolean; crossBorder?: boolean },
    @CurrentUser() user: AuthenticatedUser,
  ): Promise<void> {
    await this.auth.recordConsent(user.id, body);
  }

  private contextOf(request: Request): LoginContext {
    const forwarded = request.headers['x-forwarded-for'];
    return {
      userAgent: request.headers['user-agent'],
      ip: typeof forwarded === 'string' ? forwarded.split(',')[0]?.trim() : request.ip,
    };
  }
}
