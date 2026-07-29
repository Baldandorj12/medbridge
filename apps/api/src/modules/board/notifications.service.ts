import { Injectable } from '@nestjs/common';
import { assertNotificationIsNonClinical } from '@hospital/domain';

@Injectable()
export class NotificationsService {
  buildStageChangedMessage(): string {
    const message = 'Таны хүсэлтийн төлөв өөрчлөгдлөө. Апп руу орж дэлгэрэнгүй харна уу.';
    if (!assertNotificationIsNonClinical(message)) {
      throw new Error('Мэдэгдлийн текст эмнэлгийн эмзэг мэдээлэл агуулж байна.');
    }
    return message;
  }

  async notifyStageChanged(_userId: string): Promise<{ sms: string; push: string }> {
    const message = this.buildStageChangedMessage();
    return { sms: message, push: message };
  }
}
