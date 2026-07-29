import { Body, Controller, Get, Param, Post, Put, Query } from '@nestjs/common';
import { createOutcomeSchema } from '@hospital/shared';
import { z } from 'zod';
import { Audit } from '../../common/audit/audit.decorator.js';
import { CurrentUser, Roles } from '../../common/auth/auth.decorators.js';
import type { AuthenticatedUser } from '../../common/auth/authenticated-user.js';
import { ZodBody } from '../../common/validation/zod.pipe.js';
import { BoardAdminService } from './board-admin.service.js';

const stageSchema = createOutcomeSchema.pick({}).extend({
  stage: z.enum(['submitted', 'documentsReview', 'mnDoctorReview', 'schedulingCn', 'scheduled', 'consultationDone', 'planReady']),
  noteMn: z.string().max(1000).optional(),
});

@Roles('coordinator', 'doctor', 'admin')
@Controller('admin/board')
export class BoardAdminController {
  constructor(private readonly admin: BoardAdminService) {}

  @Get('queue')
  @Audit({ action: 'board.queue_read', resourceType: 'BoardRequest', includeQuery: true })
  queue(@Query('stage') stage?: any) {
    return this.admin.queue(stage);
  }

  @Get('requests/:id')
  @Audit({ action: 'consultation.read', resourceType: 'Consultation' })
  read(@CurrentUser() user: AuthenticatedUser, @Param('id') id: string) {
    return this.admin.read(id, user);
  }

  @Put('requests/:id/stage')
  @Audit({ action: 'board.stage_advance', resourceType: 'BoardRequest' })
  advance(@CurrentUser() user: AuthenticatedUser, @Param('id') id: string, @ZodBody(stageSchema) body: z.infer<typeof stageSchema>) {
    return this.admin.advance(id, user, body);
  }

  @Post('requests/:id/outcome')
  @Audit({ action: 'board.outcome_create', resourceType: 'BoardOutcome' })
  outcome(@CurrentUser() user: AuthenticatedUser, @Param('id') id: string, @ZodBody(createOutcomeSchema) body: z.infer<typeof createOutcomeSchema>) {
    return this.admin.createOutcome(id, user, body);
  }
}
