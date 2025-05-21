export interface PaymentResponse {
    success: boolean;
    paymentId: string;
    failureReason?: string;
}

export interface PaymentService {
    pay(amount: number): Promise<PaymentResponse>;
}
