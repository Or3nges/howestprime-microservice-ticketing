import { Entity, UUIDEntityId } from '@domaincrafters/domain';
import { Guard, IllegalArgumentException } from '@domaincrafters/std';

export class MovieId extends UUIDEntityId {
    private constructor(id?: string) {
        super(id);
    }

    static create(id?: string): MovieId {
        return new MovieId(id);
    }
}

export class Movie extends Entity {
    private _title: string;
    private _duration: number;
    private _genres: string[];
    private _poster: string; 

    constructor(
        id: MovieId,
        title: string,
        duration: number,
        genres: string[],
        poster: string,
    ) {
        super(id);
        this._title = title;
        this._duration = duration;
        this._genres = genres;
        this._poster = poster;
        this.validateState();
    }

    static create(
        id: MovieId,
        title: string,
        duration: number,
        genres: string[],
        poster: string,
    ): Movie {
        const movie = new Movie(id, title, duration, genres, poster);
        return movie;
    }

    updateDetails(
        title: string,
        duration: number,
        genres: string[],
        poster: string,
    ): void {
        this._title = title;
        this._duration = duration;
        this._genres = genres;
        this._poster = poster;
        this.validateState();
    }

    override get id(): MovieId {
        return this._id as MovieId;
    }

    get title(): string {
        return this._title;
    }

    get duration(): number {
        return this._duration;
    }

    get genres(): ReadonlyArray<string> {
        return this._genres;
    }

    get poster(): string {
        return this._poster;
    }

    public validateState(): void {
        Guard.check(this.id.value, 'id').againstEmpty();
        Guard.check(this._title, 'title').againstEmpty();
        Guard.check(this._duration, 'duration').againstNegative();
        if (this._duration === 0) {
            throw new IllegalArgumentException('Movie duration cannot be zero (property: duration).');
        }

        Guard.check(this._genres, 'genres').againstEmpty('Movie genres cannot be an empty list (property: genres).');
        this._genres.forEach((genre, index) => Guard.check(genre, `genres[${index}]`).againstEmpty());

        Guard.check(this._poster, 'poster').againstEmpty();
        try {
            new URL(this._poster);
        } catch (_) {
            throw new IllegalArgumentException('Poster must be a valid URL (property: poster).');
        }
    }
}