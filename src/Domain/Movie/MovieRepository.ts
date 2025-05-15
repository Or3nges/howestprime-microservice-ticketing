import { Movie } from 'Howestprime.Ticketing/Domain/Movie/Movie.ts';
import { Repository } from '@domaincrafters/domain';

export interface MovieRepository extends Repository<Movie> {
}