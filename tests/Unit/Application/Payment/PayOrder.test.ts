import { assertEquals, assertExists, assertInstanceOf, assert } from '@std/assert';
import {
    PayOrder,
    PayOrderInput,
    PayOrderOutput,
} from 'Howestprime.Ticketing/Application/Ticketing/Payment/mod.ts';
import {
    EventPublisher,
    PaymentData,
    PaymentResponse as GatewayPaymentResponse, 
    PaymentService, 
} from 'Howestprime.Ticketing/Application/Contracts/mod.ts';
import {
    BookingId, MovieId, Order, OrderId, Seat,
    PaymentProcessingStatus,
    PaymentSuccessful, PaymentFailed,
    Customer,
    Ticket,
    OrderStatus,
    PaymentStatus,
    PaymentId,
    TicketMovieDetails
} from 'Howestprime.Ticketing/Domain/mod.ts';
import { assertIdIsValid, MockUnitOfWork } from 'Howestprime.Ticketing/tests/Unit/Shared/mod.ts';
import { MockOrderRepository } from 'Howestprime.Ticketing/tests/Unit/Application/Ticketing/Order/MockOrderRepository.ts';
import { MockPaymentRepository } from './/MockPaymentRepository.ts';
import { NotFoundException, IllegalStateException, UUID } from '@domaincrafters/std';
import { TicketingDomainEvent } from 'Howestprime.Ticketing/Domain/Shared/TicketingDomainEvent.ts';

class MockEventPublisher implements EventPublisher {
    public publishedEvents: TicketingDomainEvent[] = [];
    async publish(event: TicketingDomainEvent): Promise<void> {
        this.publishedEvents.push(event);
        return Promise.resolve();
    }
    async publishAll(events: TicketingDomainEvent[]): Promise<void> {
        this.publishedEvents.push(...events);
        return Promise.resolve();
    }
    reset() {
        this.publishedEvents = [];
    }
}

class ControllableMockPaymentService implements PaymentService {
    public pay_wasCalled_withAmount: number | undefined;
    public pay_shouldReturn: GatewayPaymentResponse = { success: true, paymentId: "mock_external_id_123" };
    public pay_shouldThrowError: Error | undefined = undefined;

    async pay(amount: number): Promise<GatewayPaymentResponse> {
        this.pay_wasCalled_withAmount = amount;
        await new Promise(resolve => setTimeout(resolve, 1));

        if (this.pay_shouldThrowError) {
            throw this.pay_shouldThrowError;
        }
        return Promise.resolve(this.pay_shouldReturn);
    }

    reset(): void {
        this.pay_wasCalled_withAmount = undefined;
        this.pay_shouldReturn = { success: true, paymentId: "mock_external_id_123" };
        this.pay_shouldThrowError = undefined;
    }

    setPayResponse(response: GatewayPaymentResponse): void {
        this.pay_shouldReturn = response;
        this.pay_shouldThrowError = undefined;
    }

    setPayShouldThrow(error: Error): void {
        this.pay_shouldThrowError = error;
    }
}

Deno.test('Application: PayOrder Use Case', async (t) => {
    let mockOrderRepository: MockOrderRepository;
    let mockPaymentRepository: MockPaymentRepository;
    let mockPaymentService: ControllableMockPaymentService;
    let mockEventPublisher: MockEventPublisher;
    let mockUnitOfWork: MockUnitOfWork;
    let payOrderUseCase: PayOrder;

    const orderIdVal = UUID.create().toString();
    const bookingIdVal = UUID.create().toString();
    const movieIdVal = UUID.create().toString();

    const sampleMovieId = MovieId.create(movieIdVal);
    const sampleTicketMovieDetails: TicketMovieDetails = {id: sampleMovieId, title: "T", duration: 1, genres:[], poster:"p"};

    let sampleOrderInstance: Order;

    const setup = () => {
        mockOrderRepository = new MockOrderRepository();
        mockPaymentRepository = new MockPaymentRepository();
        mockPaymentService = new ControllableMockPaymentService();
        mockEventPublisher = new MockEventPublisher();
        mockUnitOfWork = new MockUnitOfWork();

        sampleOrderInstance = new Order(
            OrderId.create(orderIdVal),
            BookingId.create(bookingIdVal),
            Customer.create("Ms.", "Test", "User", "test@example.com"),
            [Ticket.create(10, sampleTicketMovieDetails, Seat.create("R","S1"), new Date())],
            10, true
        );
        mockOrderRepository.add(sampleOrderInstance);

        payOrderUseCase = new PayOrder(
            mockOrderRepository,
            mockPaymentRepository,
            mockPaymentService,
            mockEventPublisher,
            mockUnitOfWork
        );
    };

    const paymentDetailsInput: PaymentData = {
        paymentMethod: "Credit Card",
        cardNumber: "4111111111111111",
        expiryDate: "12/25",
        cvv: "123"
    };

    await t.step('should process successful payment', async () => {
        setup();
        const input: PayOrderInput = {
            orderId: sampleOrderInstance.id.value,
            paymentDetails: paymentDetailsInput,
        };
        mockPaymentService.setPayResponse({ success: true, paymentId: "external_success_id" });

        const output: PayOrderOutput = await payOrderUseCase.execute(input);

        assertEquals(output.status, PaymentProcessingStatus.Successful.valueOf());
        assertEquals(output.message, "Payment successful.");
        assertExists(output.paymentId);
        assertIdIsValid(PaymentId.create(output.paymentId));

        assertExists(mockPaymentRepository.save_wasCalled_withPayment);
        const savedPayment = mockPaymentRepository.save_wasCalled_withPayment!;
        assertEquals(savedPayment.status, PaymentProcessingStatus.Successful);
        assertEquals(savedPayment.externalId, "external_success_id");

        assertEquals(mockEventPublisher.publishedEvents.length, 1);
        assertInstanceOf(mockEventPublisher.publishedEvents[0], PaymentSuccessful);
        assertEquals((mockEventPublisher.publishedEvents[0] as PaymentSuccessful).paymentId.value, savedPayment.id.value);
    });

    await t.step('should handle payment failure from gateway', async () => {
        setup();
        const input: PayOrderInput = {
            orderId: sampleOrderInstance.id.value,
            paymentDetails: paymentDetailsInput,
        };
        const gatewayFailureReason = "Insufficient funds from gateway";
        mockPaymentService.setPayResponse({ success: false, paymentId: "external_fail_id", failureReason: gatewayFailureReason });

        const output: PayOrderOutput = await payOrderUseCase.execute(input);

        assertEquals(output.status, PaymentProcessingStatus.Failed.valueOf());
        assertEquals(output.message, gatewayFailureReason);

        assertExists(mockPaymentRepository.save_wasCalled_withPayment);
        const savedPayment = mockPaymentRepository.save_wasCalled_withPayment!;
        assertEquals(savedPayment.status, PaymentProcessingStatus.Failed);
        assertEquals(savedPayment.failureReason, gatewayFailureReason);
        assertEquals(savedPayment.externalId, "external_fail_id");

        assertEquals(mockEventPublisher.publishedEvents.length, 1);
        assertInstanceOf(mockEventPublisher.publishedEvents[0], PaymentFailed);
    });

    await t.step('should handle payment service throwing an error', async () => {
        setup();
         const input: PayOrderInput = {
            orderId: sampleOrderInstance.id.value,
            paymentDetails: paymentDetailsInput,
        };
        const serviceError = new Error("Network timeout");
        mockPaymentService.setPayShouldThrow(serviceError);

        const output: PayOrderOutput = await payOrderUseCase.execute(input);

        assertEquals(output.status, PaymentProcessingStatus.Failed.valueOf());
        assertEquals(output.message, serviceError.message);

        assertExists(mockPaymentRepository.save_wasCalled_withPayment);
        const savedPayment = mockPaymentRepository.save_wasCalled_withPayment!;
        assertEquals(savedPayment.status, PaymentProcessingStatus.Failed);
        assertEquals(savedPayment.failureReason, serviceError.message);

        assertEquals(mockEventPublisher.publishedEvents.length, 1);
        assertInstanceOf(mockEventPublisher.publishedEvents[0], PaymentFailed);
    });

    await t.step('should throw NotFoundException if order does not exist', async () => {
        setup();
        mockOrderRepository.reset();
        const nonExistentOrderId = UUID.create().toString();
        const input: PayOrderInput = {
            orderId: nonExistentOrderId,
            paymentDetails: paymentDetailsInput,
        };

        let thrown = false;
        try {
            await payOrderUseCase.execute(input);
        } catch (error) {
            thrown = true;
            assert(error instanceof NotFoundException);
            assertEquals((error as NotFoundException).message, `Order with ID ${nonExistentOrderId} not found.`);
        }
        assert(thrown, "Expected function to throw NotFoundException");
    });

    await t.step('should throw IllegalStateException if order is already paid', async () => {
        setup();
        const customerForPaidOrder = Customer.create(
            sampleOrderInstance.customer.salutation,
            sampleOrderInstance.customer.firstname,
            sampleOrderInstance.customer.lastname,
            sampleOrderInstance.customer.email
        );
        const paidOrder = new Order(
            sampleOrderInstance.id,
            sampleOrderInstance.bookingId,
            customerForPaidOrder,
            [...sampleOrderInstance.items],
            sampleOrderInstance.price,
            sampleOrderInstance.agreeToTerms,
            OrderStatus.Open,
            PaymentStatus.Successful
        );
        mockOrderRepository.reset();
        mockOrderRepository.add(paidOrder);

        const input: PayOrderInput = {
            orderId: paidOrder.id.value,
            paymentDetails: paymentDetailsInput,
        };

        let thrown = false;
        try {
            await payOrderUseCase.execute(input);
        } catch (error) {
            thrown = true;
            assert(error instanceof IllegalStateException);
            assertEquals((error as IllegalStateException).message, `Order ${paidOrder.id.value} has already been paid.`);
        }
        assert(thrown, "Expected function to throw IllegalStateException");
    });

    await t.step('should process successful payment and update order paymentStatus ONLY', async () => {
        setup();
        const input: PayOrderInput = {
            orderId: sampleOrderInstance.id.value,
            paymentDetails: paymentDetailsInput,
        };
        mockPaymentService.setPayResponse({ success: true, paymentId: "external_success_id" });

        const output: PayOrderOutput = await payOrderUseCase.execute(input);

        assertEquals(output.status, PaymentProcessingStatus.Successful.valueOf());
        const savedOrder = mockOrderRepository.save_wasCalled_withOrder!;
        assertEquals(savedOrder.paymentStatus, PaymentStatus.Successful);
    });
});
