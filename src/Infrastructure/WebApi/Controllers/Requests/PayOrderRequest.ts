export interface PayOrderRequest {
    paymentMethod: string;
    cardNumber: string;
    expiryDate: string;
    cvv: string;
}