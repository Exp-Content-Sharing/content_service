import app from './app';
import { connectDB } from './lib/database';
import { config, initConfig } from './config';
import { logger } from './logger';
import { startKafkaConsumers } from './lib/kafka';
import { topicHandlers } from './consumers/video.consumer';

initConfig().then(() => {
  return connectDB();
}).then(() => {
  startKafkaConsumers(topicHandlers);
  app.listen(config.port, () => {
    logger.info(`Server is running on port ${config.port}`);
  });
}).catch(err => {
  logger.error("Failed to initialize config", err);
  process.exit(1);
});
