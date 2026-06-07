import { MongoDBContainer } from '@testcontainers/mongodb';

export default async () => {
  console.log("\\n[Global Setup] Starting test containers...");

  // Increase timeout for container startup
  const mongodbContainer = await new MongoDBContainer("mongo:6.0.1").start();

  // Save container instance globally so teardown can access it
  (global as any).__MONGODB_CONTAINER__ = mongodbContainer;

  let uri = mongodbContainer.getConnectionString();
  if (!uri.includes('?')) {
    uri += '?directConnection=true';
  } else {
    uri += '&directConnection=true';
  }

  // Set environment variable for test workers
  process.env.TEST_MONGODB_URI = uri;

  console.log("[Global Setup] Completed.\\n");
};
