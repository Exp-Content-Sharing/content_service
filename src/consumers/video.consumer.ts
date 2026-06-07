import { logger } from '../logger';
import { processVideoUploaded, processVideoTranscoded } from '../services/video.service';
export const topicHandlers: Record<string, (payload: any) => Promise<void>> = {
  'video.uploaded': async (payload) => {
    const { url } = payload;
    if (url) {
      logger.info(`Processing video.uploaded event for url: ${url}`);
      await processVideoUploaded(url);
    } else {
      logger.warn('Received video.uploaded event with missing data', payload);
    }
  },
  'video.transcoded': async (payload) => {
    const { uid, transcoded_url } = payload;
    if (uid && transcoded_url) {
      logger.info(`Processing video.transcoded event for uid: ${uid}`);
      await processVideoTranscoded(uid, transcoded_url);
    } else {
      logger.warn('Received video.transcoded event with missing data', payload);
    }
  }
};
