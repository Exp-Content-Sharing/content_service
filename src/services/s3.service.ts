import { S3Client, PutObjectCommand, DeleteObjectCommand } from '@aws-sdk/client-s3';
import { getSignedUrl } from '@aws-sdk/s3-request-presigner';
import { config } from '../config';
import { logger } from '../logger';

const s3Client = new S3Client({
  region: config.awsRegion,
  endpoint: config.awsEndpoint || undefined,
  forcePathStyle: true,
});

export const generateUploadUrl = async (key: string, contentType: string): Promise<string> => {
  try {
    logger.info(`Generating S3 upload URL for key: ${key}`);
    const putCommand = new PutObjectCommand({
      Bucket: config.s3Bucket,
      Key: key,
      ContentType: contentType,
    });
    
    const uploadUrl = await getSignedUrl(s3Client, putCommand, { expiresIn: 3600 });
    logger.info(`Successfully generated S3 upload URL for key: ${key}`);
    return uploadUrl;
  } catch (error) {
    logger.error(`Error generating S3 upload URL for key: ${key}`, { error });
    throw error;
  }
};

export const deleteResource = async (key: string): Promise<void> => {
  try {
    logger.info(`Deleting S3 resource with key: ${key}`);
    const deleteCommand = new DeleteObjectCommand({
      Bucket: config.s3Bucket,
      Key: key,
    });
    await s3Client.send(deleteCommand);
    logger.info(`Successfully deleted S3 resource with key: ${key}`);
  } catch (error) {
    logger.error(`Error deleting S3 resource with key: ${key}`, { error });
    throw error;
  }
};
