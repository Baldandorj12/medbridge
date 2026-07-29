import { Controller, Get, Param, Query } from '@nestjs/common';
import { z } from 'zod';
import { Public } from '../../common/auth/auth.decorators.js';
import { ZodQuery } from '../../common/validation/zod.pipe.js';
import { CatalogService } from './catalog.service.js';

const bodyRegionQuerySchema = z.object({
  view: z.enum(['body-front', 'body-back', 'head-front']).optional(),
});

@Public()
@Controller('catalog')
export class CatalogController {
  constructor(private readonly catalog: CatalogService) {}

  @Get('body-regions')
  bodyRegions(@ZodQuery(bodyRegionQuerySchema) query: { view?: string }) {
    return this.catalog.bodyRegions(query.view);
  }

  @Get('body-regions/:id/symptoms')
  symptoms(@Param('id') regionId: string) {
    return this.catalog.symptoms(regionId);
  }

  @Get('plans')
  plans() {
    return this.catalog.plans();
  }

  @Get('trip-options')
  tripOptions() {
    return this.catalog.tripOptions();
  }

  @Get('phrases')
  phrases(@Query('category') category?: string) {
    return this.catalog.phrases(category);
  }
}
