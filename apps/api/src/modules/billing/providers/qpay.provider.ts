import { Injectable } from '@nestjs/common';
import { MockPaymentProvider } from './mock.provider.js';

@Injectable()
export class QPayProvider extends MockPaymentProvider {}
