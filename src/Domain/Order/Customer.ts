import { Guard, IllegalArgumentException } from '@domaincrafters/std';

export interface CustomerProps {
    readonly salutation: string;
    readonly firstname: string;
    readonly lastname: string;
    readonly email: string;
}

export class Customer implements CustomerProps {
    public readonly salutation: string;
    public readonly firstname: string;
    public readonly lastname: string;
    public readonly email: string;

    private constructor(props: CustomerProps) {
        this.salutation = props.salutation;
        this.firstname = props.firstname;
        this.lastname = props.lastname;
        this.email = props.email;
        this.validate();
    }

    public static create(
        salutation: string,
        firstname: string,
        lastname: string,
        email: string,
    ): Customer {
        return new Customer({ salutation, firstname, lastname, email });
    }

    private validate(): void {
        Guard.check(this.salutation, 'Customer.salutation').againstEmpty();
        Guard.check(this.firstname, 'Customer.firstname').againstEmpty();
        Guard.check(this.lastname, 'Customer.lastname').againstEmpty();
        Guard.check(this.email, 'Customer.email').againstEmpty();
        if (!/.+@.+\..+/.test(this.email)) {
            throw new IllegalArgumentException('Invalid email format (property: Customer.email).');
        }
    }

    public equals(other?: Customer | null): boolean {
        if (!other) return false;
        return this.salutation === other.salutation &&
               this.firstname === other.firstname &&
               this.lastname === other.lastname &&
               this.email === other.email;
    }
}