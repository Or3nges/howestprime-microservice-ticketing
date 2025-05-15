import { Movie, MovieId } from 'Howestprime.Ticketing/Domain/Movie/Movie.ts';
import { Document } from '@mongodb';
import {
    DocumentMapper,
    mapEntityToDocument,
} from 'Howestprime.Ticketing/Infrastructure/Persistence/MongoDb/Shared/mod.ts';

export class MovieDocumentMapper implements DocumentMapper<Movie> {
    toDocument(movie: Movie): Document {
        return mapEntityToDocument(movie);
    }

    reconstitute(document: Document): Movie {
        const movie = new Movie( 
            MovieId.create(document.id as string),
            document.title as string,
            document.duration as number,
            document.genres as string[],
            document.poster as string,
        );
        return movie;
    }
}