export interface PaymentInvoice {
  providerRef: string;
  invoiceUrl: string;
}

export interface IPaymentProvider {
  createInvoice(input: { paymentId: string; amountMnt: number }): Promise<PaymentInvoice>;
  verifyWebhookSignature(rawBody: string, signature: string | undefined): boolean;
}
