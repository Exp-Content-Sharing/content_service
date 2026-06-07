import mongoose from 'mongoose';
import { config } from '../config';
import { logger } from '../logger';

export const connectDB = async () => {
  try {
    const options: mongoose.ConnectOptions = {};
    if (config.mongoUser && config.mongoPass) {
      options.user = config.mongoUser;
      options.pass = config.mongoPass;
    }
    await mongoose.connect(config.mongoUri, options);
    logger.info('Successfully connected to MongoDB');
  } catch (error) {
    logger.error('Error connecting to MongoDB:', error);
    process.exit(1);
  }
};
