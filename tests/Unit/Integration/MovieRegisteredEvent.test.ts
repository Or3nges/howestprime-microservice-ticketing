// import {
//     assertEquals,
//     assertExists,
//     fail,
// } from '@std/assert';
// import { Config } from 'Howestprime.Ticketing/Infrastructure/Shared/mod.ts';
// import { AMQPClient, AMQPChannel } from '@cloudamqp/amqp-client';
// import { MongoClient as NativeMongoClient, Document as MongoDocument } from '@mongodb'; // Removed ObjectId import, added MongoDocument
// import { MongoDbClient } from 'Howestprime.Ticketing/Infrastructure/Persistence/MongoDb/Shared/mod.ts';
// import { UUID } from '@domaincrafters/std';

// // Helper function to delay execution
// const delay = (ms: number) => new Promise(resolve => setTimeout(resolve, ms));

// // Define a simple interface for the document structure in this test
// interface MovieTestDocument extends MongoDocument {
//     _id: string; // Explicitly state _id is a string
//     title: string;
//     duration: number;
//     genres: string[];
//     poster: string;
//     // Add other fields if your Movie entity has more that are persisted
// }


// Deno.test('MovieRegistered Event Processing - Integration Test', async (t) => {
//     const config = Config.create();

//     // AMQP Configuration
//     const amqpHost = config.get('MESSAGING_LAVINMQ_HOSTNAME');
//     const amqpPort = config.get('MESSAGING_LAVINMQ_PORT');
//     const amqpUser = config.get('MESSAGING_LAVINMQ_USER');
//     const amqpPass = config.get('MESSAGING_LAVINMQ_PASS');
//     const amqpVhost = config.get('MESSAGING_LAVINMQ_VHOST');
//     const amqpConnectionString = `amqp://${amqpUser}:${amqpPass}@${amqpHost}:${amqpPort}/${amqpVhost === '/' ? '' : amqpVhost}`;
//     const exchangeName = 'howestprime';
//     const routingKeyMovieRegistered = 'howestprime.movies.MovieRegistered';

//     // MongoDB Configuration
//     const dbProtocol = config.get('PERSISTENCE_MONGO_DB_PROTOCOL');
//     const dbUser = config.get('PERSISTENCE_MONGO_DB_USER');
//     const dbPass = config.get('PERSISTENCE_MONGO_DB_PASS');
//     const dbHost = config.get('PERSISTENCE_MONGO_DB_HOST');
//     const dbPort = config.get('PERSISTENCE_MONGO_DB_PORT');
//     const dbName = config.get('PERSISTENCE_MONGO_DB_NAME');
//     const dbOptions = config.get('PERSISTENCE_MONGO_DB_OPTIONS');
//     const dbDirectConnection = config.get('PERSISTENCE_MONGO_DB_DIRECT_CONNECTION') === 'true';
//     const dbConnectionString = MongoDbClient.createConnectionString(dbProtocol, dbHost, dbPort, dbOptions, dbName, dbUser, dbPass);

//     let amqpClient: AMQPClient | undefined;
//     let amqpChannel: AMQPChannel | undefined;
//     let nativeMongoClient: NativeMongoClient | undefined;

//     try {
//         amqpClient = new AMQPClient(amqpConnectionString);
//         await amqpClient.connect();
//         amqpChannel = await amqpClient.channel();
//         console.log('[Test] AMQP Client Connected and Channel Created.');
//         await amqpChannel.exchangeDeclare(exchangeName, 'topic', { durable: false, autoDelete: true });

//         nativeMongoClient = new NativeMongoClient(dbConnectionString, { directConnection: dbDirectConnection });
//         await nativeMongoClient.connect();
//         console.log('[Test] MongoDB Client Connected for verification.');
//     } catch (e: unknown) {
//         console.error('[Test] Setup failed:', e);
//         if (amqpChannel) await amqpChannel.close();
//         if (amqpClient && amqpClient.closed === false) await amqpClient.close();
//         if (nativeMongoClient) await nativeMongoClient.close();
//         const errorMessage = e instanceof Error ? e.message : 'Unknown error during setup';
//         fail(`Test setup failed: ${errorMessage}`);
//         return;
//     }

//     await t.step('should process MovieRegistered event and save movie to database', async () => {
//         assertExists(amqpChannel, "AMQP Channel must exist");
//         assertExists(nativeMongoClient, "MongoDB Client must exist");

//         const testMovieIdString = UUID.create().toString();
//         const movieRegisteredPayload = {
//             id: testMovieIdString,
//             title: 'Event Test Movie - Registered',
//             duration: 135,
//             genres: ['EventTest', 'Sci-Fi'],
//             poster: 'https://example.com/event-test-registered.jpg',
//         };

//         console.log(`[Test] Publishing MovieRegistered event for ID: ${testMovieIdString}`);
//         await amqpChannel.basicPublish(
//             exchangeName,
//             routingKeyMovieRegistered,
//             JSON.stringify(movieRegisteredPayload),
//             { contentType: 'application/json' }
//         );

//         const processingDelayMs = 3000;
//         console.log(`[Test] Waiting ${processingDelayMs / 1000} seconds for event processing...`);
//         await delay(processingDelayMs);

//         const db = nativeMongoClient.db(dbName);
//         // Explicitly type the collection
//         const moviesCollection = db.collection<MovieTestDocument>('movies');

//         const foundMovieDocument = await moviesCollection.findOne({ _id: testMovieIdString });

//         assertExists(foundMovieDocument, `Movie with ID ${testMovieIdString} not found in database after event.`);
//         assertEquals(foundMovieDocument!._id, testMovieIdString); // Now _id is known to be string
//         assertEquals(foundMovieDocument!.title, movieRegisteredPayload.title);
//         assertEquals(foundMovieDocument!.duration, movieRegisteredPayload.duration);
//         assertEquals(foundMovieDocument!.genres, movieRegisteredPayload.genres);
//         assertEquals(foundMovieDocument!.poster, movieRegisteredPayload.poster);
//         console.log(`[Test] Successfully verified movie ${testMovieIdString} in database.`);


//     });

//     if (amqpChannel) await amqpChannel.close();
//     if (amqpClient && amqpClient.closed === false) await amqpClient.close();
//     if (nativeMongoClient) await nativeMongoClient.close();
//     console.log('[Test] AMQP and MongoDB connections closed.');
// });