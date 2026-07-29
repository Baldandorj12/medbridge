import { Controller, Delete, Get, HttpCode, HttpStatus, Param, Patch, Post } from '@nestjs/common';
import { createPatientSchema, updatePatientSchema, type CreatePatientInput } from '@hospital/shared';
import { Audit } from '../../common/audit/audit.decorator.js';
import { CurrentUser } from '../../common/auth/auth.decorators.js';
import type { AuthenticatedUser } from '../../common/auth/authenticated-user.js';
import { ZodBody } from '../../common/validation/zod.pipe.js';
import { PatientsService } from './patients.service.js';

@Controller('patients')
export class PatientsController {
  constructor(private readonly patients: PatientsService) {}

  @Get()
  @Audit({ action: 'patient.list_read', resourceType: 'Patient' })
  list(@CurrentUser() user: AuthenticatedUser) {
    return this.patients.list(user.id);
  }

  @Post()
  @Audit({ action: 'patient.create', resourceType: 'Patient' })
  create(@CurrentUser() user: AuthenticatedUser, @ZodBody(createPatientSchema) body: CreatePatientInput) {
    return this.patients.create(user.id, body);
  }

  @Patch(':id')
  @Audit({ action: 'patient.update', resourceType: 'Patient' })
  update(
    @CurrentUser() user: AuthenticatedUser,
    @Param('id') id: string,
    @ZodBody(updatePatientSchema) body: Partial<CreatePatientInput>,
  ) {
    return this.patients.update(user.id, id, body);
  }

  @Delete(':id')
  @HttpCode(HttpStatus.NO_CONTENT)
  @Audit({ action: 'patient.delete', resourceType: 'Patient' })
  remove(@CurrentUser() user: AuthenticatedUser, @Param('id') id: string) {
    return this.patients.remove(user.id, id);
  }
}
