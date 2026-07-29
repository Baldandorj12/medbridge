import { Body, Controller, Headers, Post } from '@nestjs/common';
import { createPaymentSchema, createSubscriptionSchema } from '@hospital/shared';
import type { z } from 'zod';
import { Audit } from '../../common/audit/audit.decorator.js';
import { CurrentUser } from '../../common/auth/auth.decorators.js';
import type { AuthenticatedUser } from '../../common/auth/authenticated-user.js';
import { ZodBody } from '../../common/validation/zod.pipe.js';
import { PaymentsService } from './payments.service.js';
import { SubscriptionsService } from './subscriptions.service.js';

@Controller('billing')
export class PaymentsController {
  constructor(
    private readonly subscriptions: SubscriptionsService,
    private readonly payments: PaymentsService,
  ) {}

  @Post('subscriptions')
  @Audit({ action: 'billing.subscription_create', resourceType: 'Subscription' })
  createSubscription(
    @CurrentUser() user: AuthenticatedUser,
    @ZodBody(createSubscriptionSchema) body: z.infer<typeof createSubscriptionSchema>,
  ) {
    return this.subscriptions.create(user.id, body);
  }

  @Post('payments')
  @Audit({ action: 'billing.payment_create', resourceType: 'Payment' })
  createPayment(
    @CurrentUser() user: AuthenticatedUser,
    @ZodBody(createPaymentSchema) body: z.infer<typeof createPaymentSchema>,
    @Headers('idempotency-key') idempotencyKey?: string,
  ) {
    return this.payments.create(user.id, body, idempotencyKey);
  }
}
