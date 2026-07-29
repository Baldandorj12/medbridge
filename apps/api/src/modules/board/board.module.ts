import { Module } from '@nestjs/common';
import { RedFlagGuardService } from '../../common/guards/red-flag.guard.js';
import { PrismaModule } from '../../common/prisma/prisma.module.js';
import { BillingModule } from '../billing/billing.module.js';
import { BoardAdminController } from './board-admin.controller.js';
import { BoardAdminService } from './board-admin.service.js';
import { BoardRequestsController } from './board-requests.controller.js';
import { BoardRequestsService } from './board-requests.service.js';
import { NotificationsService } from './notifications.service.js';

@Module({
  imports: [PrismaModule, BillingModule],
  controllers: [BoardRequestsController, BoardAdminController],
  providers: [BoardRequestsService, BoardAdminService, NotificationsService, RedFlagGuardService],
})
export class BoardModule {}
