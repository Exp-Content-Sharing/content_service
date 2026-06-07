import { Kafka, SASLOptions, Consumer } from 'kafkajs';
import { config } from '../config';
import { logger } from '../logger';

let kafka: Kafka;
let consumer: Consumer;

export const startKafkaConsumers = async (
  handlers: Record<string, (payload: any) => Promise<void>>
): Promise<Consumer> => {
  if (!consumer) {
    const kafkaConfig: any = {
      clientId: 'content',
      brokers: [config.kafkaBrokers],
      ssl: config.kafkaSsl,
    };

    if (config.kafkaUser && config.kafkaPassword) {
      kafkaConfig.sasl = {
        mechanism: 'plain',
        username: config.kafkaUser,
        password: config.kafkaPassword,
      } as SASLOptions;
    }

    kafka = new Kafka(kafkaConfig);
    consumer = kafka.consumer({ groupId: 'content-service-group' });

    await consumer.connect();
    logger.info('Kafka consumer connected');
  }

  const topics = Object.keys(handlers);
  for (const topic of topics) {
    await consumer.subscribe({ topic, fromBeginning: true });
  }

  await consumer.run({
    eachMessage: async ({ topic, message }) => {
      if (!message.value) return;

      try {
        const payload = JSON.parse(message.value.toString());
        const handler = handlers[topic];
        
        if (handler) {
          await handler(payload);
        } else {
          logger.warn(`No handler defined for topic: ${topic}`);
        }
      } catch (error) {
        logger.error(`Error processing kafka message for topic ${topic}`, error);
      }
    }
  });

  return consumer;
};
