import {
  Body,
  Controller,
  Get,
  Headers,
  HttpCode,
  HttpStatus,
  Param,
  Post,
  Put,
  Query,
  Req,
} from '@nestjs/common';
import type { Request } from 'express';
import {
  createConsultationSchema,
  putAnswersSchema,
  putRegionsSchema,
  type PutAnswersInput,
  type PutRegionsInput,
} from '@hospital/shared';
import { z } from 'zod';
import { Audit } from '../../common/audit/audit.decorator.js';
import { Public } from '../../common/auth/auth.decorators.js';
import type { AuthenticatedUser } from '../../common/auth/authenticated-user.js';
import { ZodBody, ZodQuery } from '../../common/validation/zod.pipe.js';
import { ConsultationsService } from './consultations.service.js';

const recommendationsQuerySchema = z.object({
  sort: z.enum(['wait', 'price', 'distance']).optional(),
  interpreterOnly: z
    .enum(['true', 'false'])
    .optional()
    .transform((value) => value === 'true'),
});

type CreateConsultationInput = z.infer<typeof createConsultationSchema>;
type RecommendationsQuery = z.infer<typeof recommendationsQuerySchema>;

@Public()
@Controller('consultations')
export class ConsultationsController {
  constructor(private readonly consultations: ConsultationsService) {}

  @Post()
  @Audit({ action: 'consultation.create', resourceType: 'Consultation' })
  create(
    @ZodBody(createConsultationSchema) body: CreateConsultationInput,
    @Headers('x-anonymous-session') anonymousSessionId: string | undefined,
    @Req() request: Request & { user?: AuthenticatedUser },
  ) {
    return this.consultations.create(body, {
      user: request.user,
      anonymousSessionId,
    });
  }

  @Get(':id')
  @Audit({ action: 'consultation.read', resourceType: 'Consultation' })
  read(
    @Param('id') id: string,
    @Headers('x-anonymous-session') anonymousSessionId: string | undefined,
    @Req() request: Request & { user?: AuthenticatedUser },
  ) {
    return this.consultations.read(id, { user: request.user, anonymousSessionId });
  }

  @Put(':id/regions')
  @Audit({ action: 'consultation.symptoms_update', resourceType: 'Consultation' })
  updateRegions(
    @Param('id') id: string,
    @ZodBody(putRegionsSchema) body: PutRegionsInput,
    @Headers('x-anonymous-session') anonymousSessionId: string | undefined,
    @Req() request: Request & { user?: AuthenticatedUser },
  ) {
    return this.consultations.updateRegions(id, body, {
      user: request.user,
      anonymousSessionId,
    });
  }

  @Get(':id/questions')
  @Audit({ action: 'consultation.questions_read', resourceType: 'Consultation' })
  questions(
    @Param('id') id: string,
    @Headers('x-anonymous-session') anonymousSessionId: string | undefined,
    @Req() request: Request & { user?: AuthenticatedUser },
  ) {
    return this.consultations.questions(id, { user: request.user, anonymousSessionId });
  }

  @Put(':id/answers')
  @Audit({ action: 'consultation.answers_update', resourceType: 'Consultation' })
  updateAnswers(
    @Param('id') id: string,
    @ZodBody(putAnswersSchema) body: PutAnswersInput,
    @Headers('x-anonymous-session') anonymousSessionId: string | undefined,
    @Req() request: Request & { user?: AuthenticatedUser },
  ) {
    return this.consultations.updateAnswers(id, body, {
      user: request.user,
      anonymousSessionId,
    });
  }

  @Post(':id/submit')
  @HttpCode(HttpStatus.OK)
  @Audit({ action: 'consultation.submit', resourceType: 'Consultation' })
  submit(
    @Param('id') id: string,
    @Headers('x-anonymous-session') anonymousSessionId: string | undefined,
    @Req() request: Request & { user?: AuthenticatedUser },
  ) {
    return this.consultations.submit(id, { user: request.user, anonymousSessionId });
  }

  @Get(':id/recommendations')
  @Audit({
    action: 'consultation.recommendations_read',
    resourceType: 'Consultation',
    includeQuery: true,
  })
  recommendations(
    @Param('id') id: string,
    @ZodQuery(recommendationsQuerySchema) query: RecommendationsQuery,
    @Headers('x-anonymous-session') anonymousSessionId: string | undefined,
    @Req() request: Request & { user?: AuthenticatedUser },
  ) {
    return this.consultations.recommendations(id, query, {
      user: request.user,
      anonymousSessionId,
    });
  }
}
