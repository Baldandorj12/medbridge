import { Body, Controller, Get, Param, Put } from '@nestjs/common';
import { putTripPlanSchema } from '@hospital/shared';
import type { z } from 'zod';
import { Audit } from '../../common/audit/audit.decorator.js';
import { CurrentUser } from '../../common/auth/auth.decorators.js';
import type { AuthenticatedUser } from '../../common/auth/authenticated-user.js';
import { ZodBody } from '../../common/validation/zod.pipe.js';
import { TripsService } from './trips.service.js';

@Controller('trips')
export class TripsController {
  constructor(private readonly trips: TripsService) {}

  @Get(':consultationId')
  @Audit({ action: 'trip.read', resourceType: 'TripPlan', resourceIdParam: 'consultationId' })
  get(@CurrentUser() user: AuthenticatedUser, @Param('consultationId') consultationId: string) {
    return this.trips.get(user.id, consultationId);
  }

  @Put(':consultationId')
  @Audit({ action: 'trip.update', resourceType: 'TripPlan', resourceIdParam: 'consultationId' })
  update(@CurrentUser() user: AuthenticatedUser, @Param('consultationId') consultationId: string, @ZodBody(putTripPlanSchema) body: z.infer<typeof putTripPlanSchema>) {
    return this.trips.update(user.id, consultationId, body);
  }

  @Get(':consultationId/budget')
  @Audit({ action: 'trip.budget_read', resourceType: 'TripPlan', resourceIdParam: 'consultationId' })
  budget(@CurrentUser() user: AuthenticatedUser, @Param('consultationId') consultationId: string) {
    return this.trips.budget(user.id, consultationId);
  }
}
