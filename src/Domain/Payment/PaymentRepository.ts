import { Payment } from 'Howestprime.Ticketing/Domain/Payment/Payment.ts';
import { Repository } from '@domaincrafters/domain';

export interface PaymentRepository extends Repository<Payment> {
}