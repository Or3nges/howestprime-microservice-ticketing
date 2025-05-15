import { MovieRepository } from 'Howestprime.Ticketing/Domain/Movie/MovieRepository.ts';
import { Movie } from 'Howestprime.Ticketing/Domain/Movie/Movie.ts';
import {
    DocumentMapper,
    MongoDbClient,
    MongoDbRepository,
} from 'Howestprime.Ticketing/Infrastructure/Persistence/MongoDb/Shared/mod.ts';

export class MongoDbMovieRepository extends MongoDbRepository<Movie>
    implements MovieRepository {
    constructor(
        client: MongoDbClient,
        documentMapper: DocumentMapper<Movie>,
    ) {
        super(client, 'movies', documentMapper); 
    }
}