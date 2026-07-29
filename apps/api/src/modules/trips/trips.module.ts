import { Module } from '@nestjs/common';
import { RedFlagGuardService } from '../../common/guards/red-flag.guard.js';
import { PrismaModule } from '../../common/prisma/prisma.module.js';
import { TripsController } from './trips.controller.js';
import { TripsService } from './trips.service.js';

@Module({
  imports: [PrismaModule],
  controllers: [TripsController],
  providers: [TripsService, RedFlagGuardService],
})
export class TripsModule {}
