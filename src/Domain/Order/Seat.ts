import { Guard } from '@domaincrafters/std';


export interface SeatProps {
    readonly room: string;
    readonly number: string;
}

export class Seat implements SeatProps {
    public readonly room: string;
    public readonly number: string;

    private constructor(props: SeatProps) {
        this.room = props.room;
        this.number = props.number;
        this.validate();
    }

    public static create(room: string, number: string): Seat {
        return new Seat({ room, number });
    }

    private validate(): void {
        Guard.check(this.room, 'Seat.room').againstEmpty();
        Guard.check(this.number, 'Seat.number').againstEmpty();

    }

    public equals(other?: Seat | null): boolean {
        if (other === null || other === undefined) {
            return false;
        }
        return this.room === other.room && this.number === other.number;
    }
}