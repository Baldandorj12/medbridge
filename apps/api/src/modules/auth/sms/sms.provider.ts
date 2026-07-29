import { Injectable, Logger } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';

/**
 * SMS провайдерын адаптер.
 *
 * Архитектур §7: гуравдагч тал бүрийн ард интерфэйс тавина — провайдер
 * солиход домэйн код өөрчлөгдөхгүй.
 */
export interface ISmsProvider {
  send(phone: string, message: string): Promise<void>;
}

export const SMS_PROVIDER = Symbol('SMS_PROVIDER');

/**
 * Хөгжүүлэлтийн провайдер — SMS илгээхгүй, лог руу бичнэ.
 *
 * ⚠️ Production-д ХЭЗЭЭ Ч ашиглахгүй. `AuthModule` нь `NODE_ENV=production`
 *    үед `SMS_PROVIDER=mock` байвал програмыг эхлэхээс татгалзана.
 */
@Injectable()
export class MockSmsProvider implements ISmsProvider {
  private readonly logger = new Logger(MockSmsProvider.name);

  async send(phone: string, message: string): Promise<void> {
    // Дугаарыг бүтнээр логлохгүй — хувийн мэдээлэл.
    const masked = phone.slice(0, 8) + '••••';
    this.logger.warn(`[MOCK SMS] ${masked}: ${message}`);
  }
}

/**
 * Монголын SMS gateway (Мессеж Про / Skytel).
 *
 * TODO: гэрээ байгуулж, эцсийн endpoint болон нэвтрэлтийн хэлбэрийг
 * баталгаажуулсны дараа хэрэгжүүлнэ.
 */
@Injectable()
export class MongoliaSmsProvider implements ISmsProvider {
  private readonly logger = new Logger(MongoliaSmsProvider.name);

  constructor(private readonly config: ConfigService) {}

  async send(phone: string, message: string): Promise<void> {
    const apiKey = this.config.get<string>('SMS_API_KEY');
    if (!apiKey) throw new Error('SMS_API_KEY тохируулаагүй байна.');

    // Хэрэгжүүлэлт нь сонгосон провайдерын API-аас хамаарна.
    void phone;
    void message;
    this.logger.error('SMS провайдер хараахан хэрэгжээгүй байна.');
    throw new Error('SMS провайдер хараахан хэрэгжээгүй байна.');
  }
}
