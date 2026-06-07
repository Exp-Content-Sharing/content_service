import mongoose from 'mongoose';

export async function connectTestServices() {
  await mongoose.connect(process.env.TEST_MONGODB_URI!);
}

export async function disconnectTestServices() {
  if (mongoose.connection.readyState !== 0) {
    await mongoose.connection.close();
  }
}
