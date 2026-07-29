import { Body, Controller, Get, Param, Post } from '@nestjs/common';
import { z } from 'zod';
import { Audit } from '../../common/audit/audit.decorator.js';
import { CurrentUser } from '../../common/auth/auth.decorators.js';
import type { AuthenticatedUser } from '../../common/auth/authenticated-user.js';
import { ZodBody } from '../../common/validation/zod.pipe.js';
import { BoardRequestsService } from './board-requests.service.js';

const createBoardSchema = z.object({
  consultationId: z.string(),
  channel: z.enum(['appVideo', 'wechat', 'phone']).optional(),
  requestedSlot: z.string().datetime().optional(),
});

@Controller('board')
export class BoardRequestsController {
  constructor(private readonly board: BoardRequestsService) {}

  @Post('requests')
  @Audit({ action: 'board.request_create', resourceType: 'BoardRequest' })
  create(@CurrentUser() user: AuthenticatedUser, @ZodBody(createBoardSchema) body: z.infer<typeof createBoardSchema>) {
    return this.board.create(user.id, body);
  }

  @Get('requests')
  @Audit({ action: 'board.requests_read', resourceType: 'BoardRequest' })
  mine(@CurrentUser() user: AuthenticatedUser) {
    return this.board.mine(user.id);
  }

  @Get('requests/:id')
  @Audit({ action: 'board.request_read', resourceType: 'BoardRequest' })
  one(@CurrentUser() user: AuthenticatedUser, @Param('id') id: string) {
    return this.board.one(user.id, id);
  }
}
