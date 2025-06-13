import { UseCase } from '@domaincrafters/application';
import {
    OrderRepository,
    PaymentRepository,
    PaymentService,
    EventPublisher,
    UnitOfWork,
    PaymentData,
    PaymentConfirmationData,
} from 'Howestprime.Ticketing/Application/Contracts/mod.ts';
import {
    OrderId, Payment, PaymentSuccessful, PaymentFailed, 
    OrderStatus,
    PaymentStatus as OrderDomainPaymentStatus,
} from 'Howestprime.Ticketing/Domain/mod.ts';
import { NotFoundException, IllegalStateException } from '@domaincrafters/std';
import { PaymentResponse as GatewayPaymentResponse } from 'Howestprime.Ticketing/Application/Contracts/Ports/PaymentService.ts';

export interface PayOrderInput {
    orderId: string;
    paymentDetails: PaymentData;
}

export type PayOrderOutput = PaymentConfirmationData;

export class PayOrder implements UseCase<PayOrderInput, PayOrderOutput> {
    private readonly _orderRepository: OrderRepository;
    private readonly _paymentRepository: PaymentRepository;
    private readonly _paymentService: PaymentService;
    private readonly _eventPublisher: EventPublisher;
    private readonly _unitOfWork: UnitOfWork;

    constructor(
        orderRepository: OrderRepository,
        paymentRepository: PaymentRepository,
        paymentService: PaymentService,
        eventPublisher: EventPublisher,
        unitOfWork: UnitOfWork,
    ) {
        this._orderRepository = orderRepository;
        this._paymentRepository = paymentRepository;
        this._paymentService = paymentService;
        this._eventPublisher = eventPublisher;
        this._unitOfWork = unitOfWork;
    }

    async execute(input: PayOrderInput): Promise<PayOrderOutput> {
        const orderId = OrderId.create(input.orderId);
        console.log('[PayOrder UseCase] Received payment details:', input.paymentDetails);

        const paymentConfirmation: PayOrderOutput = await this._unitOfWork.do(async () => {
            const orderOptional = await this._orderRepository.byId(orderId);
            if (!orderOptional.isPresent) {
                throw new NotFoundException(`Order with ID ${input.orderId} not found.`);
            }
            const order = orderOptional.value; 

            if (order.paymentStatus === OrderDomainPaymentStatus.Successful) {
                throw new IllegalStateException(`Order ${order.id.value} has already been paid.`);
            }
            if (order.status === OrderStatus.Cancelled || order.status === OrderStatus.Closed) {
                throw new IllegalStateException(`Order ${order.id.value} is ${order.status} and cannot be paid.`);
            }

            const payment = Payment.create(
                order.id,
                order.bookingId,
                order.price,
                input.paymentDetails.paymentMethod,
            );
            await this._paymentRepository.save(payment);

            let gatewayResponse: GatewayPaymentResponse;
            try {
                gatewayResponse = await this._paymentService.pay(order.price);
            } catch (e: unknown) {
                const errorMessage = e instanceof Error ? e.message : "Payment gateway communication error";
                console.error("[PayOrder UseCase] Payment service processing error:", errorMessage);

                payment.markAsFailed(errorMessage);
                order.recordFailedPayment(); 

                await this._paymentRepository.save(payment);
                await this._orderRepository.save(order);

                await this._eventPublisher.publish(
                    new PaymentFailed(payment.id, order.id, order.bookingId, payment.failureReason!)
                );
                return {
                    paymentId: payment.id.value,
                    status: payment.status.valueOf(),
                    message: payment.failureReason || "Payment processing failed due to gateway error.",
                };
            }

            if (gatewayResponse.success) {
                payment.markAsSuccessful(gatewayResponse.paymentId);
                order.recordSuccessfulPayment(); 

                await this._paymentRepository.save(payment);
                await this._orderRepository.save(order);

                await this._eventPublisher.publish(
                    new PaymentSuccessful(payment.id, order.id, order.bookingId)
                );
                return {
                    paymentId: payment.id.value,
                    status: payment.status.valueOf(),
                    message: "Payment successful.",
                };
            } else {
                const reasonFromGateway = gatewayResponse.failureReason;
                const actualFailureReason = reasonFromGateway || "Payment declined by provider.";
                payment.markAsFailed(actualFailureReason, gatewayResponse.paymentId);
                order.recordFailedPayment(); 

                await this._paymentRepository.save(payment);
                await this._orderRepository.save(order);

                await this._eventPublisher.publish(
                    new PaymentFailed(payment.id, order.id, order.bookingId, payment.failureReason!)
                );
                return {
                    paymentId: payment.id.value,
                    status: payment.status.valueOf(),
                    message: payment.failureReason || "Payment failed.",
                };
            }
        });
        return paymentConfirmation;
    }
}
