export default async () => {
  console.log("\\n[Global Teardown] Stopping test containers...");

  const mongodbContainer = (global as any).__MONGODB_CONTAINER__;

  if (mongodbContainer) {
    await mongodbContainer.stop();
  }

  console.log("[Global Teardown] Completed.\\n");
};
