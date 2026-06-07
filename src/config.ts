import fs from 'fs/promises';
import path from 'path';
import { logger } from "./logger";

export const config = {
  port: process.env.PORT || 3000,
  mongoUri: process.env.MONGO_URI || 'mongodb://localhost:27017/content',
  mongoUser: process.env.MONGO_USER || '',
  mongoPass: process.env.MONGO_PASS || '',
  logLevel: process.env.LOG_LEVEL || 'debug',
  awsRegion: process.env.AWS_REGION || 'us-east-1',
  awsEndpoint: process.env.AWS_ENDPOINT_URL || '',
  s3Bucket: process.env.S3_BUCKET_NAME || 'video-content-bucket',
  kafkaBrokers: process.env.KAFKA_BROKERS || 'localhost:9092',
  kafkaUser: process.env.KAFKA_USER || '',
  kafkaPassword: process.env.KAFKA_PASSWORD || '',
  kafkaSsl: process.env.KAFKA_SSL === 'true',
};

export async function initConfig() {
  const dbSecretPath = process.env.DB_SECRET_PATH || '/etc/secrets/db';
  const kafkaSecretPath = process.env.KAFKA_SECRET_PATH || '/etc/secrets/kafka';

  logger.debug(`Loading secrets from filesystem. DB: ${dbSecretPath}, KAFKA: ${kafkaSecretPath}`);

  try {
    const [mongourl, dbUser, dbPass, brokerEndpoint, kafkaUser, kafkaPass] = await Promise.all([
      fs.readFile(path.join(dbSecretPath, 'mongourl'), 'utf8'),
      fs.readFile(path.join(dbSecretPath, 'user'), 'utf8'),
      fs.readFile(path.join(dbSecretPath, 'password'), 'utf8'),
      fs.readFile(path.join(kafkaSecretPath, 'broker_endpoint'), 'utf8'),
      fs.readFile(path.join(kafkaSecretPath, 'user'), 'utf8'),
      fs.readFile(path.join(kafkaSecretPath, 'password'), 'utf8')
    ]);

    config.mongoUri = mongourl.trim();
    config.mongoUser = dbUser.trim();
    config.mongoPass = dbPass.trim();

    config.kafkaBrokers = brokerEndpoint.trim();
    config.kafkaUser = kafkaUser.trim();
    config.kafkaPassword = kafkaPass.trim();

    logger.info("Configuration initialized successfully from filesystem");
  } catch (err) {
    logger.error("Error reading secret files from disk", err);
    throw new Error(`Failed to initialize configuration from files: ${err instanceof Error ? err.message : String(err)}`);
  }
}
