export interface PaymentInvoice {
  providerRef: string;
  invoiceUrl: string;
}

export interface PaymentRefund {
  providerRefundRef: string;
  raw?: Record<string, unknown>;
}

export interface IPaymentProvider {
  createInvoice(input: { paymentId: string; amountMnt: number }): Promise<PaymentInvoice>;
  refundPayment(input: {
    paymentId: string;
    providerRef: string;
    amountMnt: number;
    reason: string;
  }): Promise<PaymentRefund>;
  verifyWebhookSignature(rawBody: string, signature: string | undefined): boolean;
}
