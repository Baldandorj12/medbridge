import { Body, Controller, Headers, Post } from '@nestjs/common';
import { Public } from '../../common/auth/auth.decorators.js';
import { PaymentsService } from './payments.service.js';

@Public()
@Controller('webhooks')
export class WebhooksController {
  constructor(private readonly payments: PaymentsService) {}

  @Post('qpay')
  qpay(@Body() body: { providerRef: string; status: 'paid' | 'failed' }, @Headers('x-qpay-signature') signature?: string) {
    return this.payments.handleWebhook(JSON.stringify(body), signature, body);
  }
}
