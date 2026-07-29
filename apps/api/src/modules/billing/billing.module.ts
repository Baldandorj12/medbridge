import { Module } from '@nestjs/common';
import { ConfigModule } from '@nestjs/config';
import { RedFlagGuardService } from '../../common/guards/red-flag.guard.js';
import { PrismaModule } from '../../common/prisma/prisma.module.js';
import { BillingTestableProvider } from './billing.provider.js';
import { PaymentsController } from './payments.controller.js';
import { PaymentsService } from './payments.service.js';
import { RefundPolicyService } from './refund-policy.service.js';
import { SubscriptionsService } from './subscriptions.service.js';
import { WebhooksController } from './webhooks.controller.js';

@Module({
  imports: [ConfigModule, PrismaModule],
  controllers: [PaymentsController, WebhooksController],
  providers: [
    BillingTestableProvider,
    PaymentsService,
    RedFlagGuardService,
    RefundPolicyService,
    SubscriptionsService,
  ],
  exports: [RefundPolicyService],
})
export class BillingModule {}
