import { Movie } from 'Howestprime.Ticketing/Domain/Movie/Movie.ts';
import { Optional } from '@domaincrafters/std';

export class MockMovieRepository {
    public movie: Movie | undefined = undefined;
    async byId(_id: any): Promise<Optional<Movie>> {
        return Optional.ofNullable<Movie>(this.movie);
    }
    async save(entity: Movie) {
        this.movie = entity;
        return Promise.resolve();
    }
    async remove(entity: Movie) {
        if (this.movie && this.movie.id.value === entity.id.value) {
            this.movie = undefined;
        }
        return Promise.resolve();
    }
    reset() {
        this.movie = undefined;
    }
}
