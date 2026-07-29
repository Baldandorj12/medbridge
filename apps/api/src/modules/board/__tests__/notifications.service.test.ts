import { describe, expect, it } from 'vitest';
import { NotificationsService } from '../notifications.service.js';

describe('NotificationsService', () => {
  it('эмнэлгийн эмзэг мэдээлэлгүй stage notification үүсгэнэ', () => {
    const service = new NotificationsService();
    expect(service.buildStageChangedMessage()).toBe('Таны хүсэлтийн төлөв өөрчлөгдлөө. Апп руу орж дэлгэрэнгүй харна уу.');
  });
});
