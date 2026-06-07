import { VideoContent } from '../model/Content';
import { generateUploadUrl, deleteResource } from './s3.service';
import { config } from '../config';
import mongoose from 'mongoose';

export const listVideoContents = async (skip: number, itemsPerPage: number) => {
  const contents = await VideoContent.find({ transcode_completed_at: { $ne: null } })
    .sort({ _id: 1 })
    .skip(skip)
    .limit(itemsPerPage);

  return contents.map((doc, index) => {
    return {
      _id: doc._id,
      name: doc.name,
      description: doc.description,
      sequence_number: skip + index + 1
    };
  });
};

export const getVideoContentById = async (id: string) => {
  const content = await VideoContent.findById(id);
  if (!content) {
    return null;
  }

  const obj = content.toObject();

  // Transform video_url to final HLS playlist URL
  if (obj.video_url) {
    const parts = obj.video_url.split('/');
    const fileName = parts[parts.length - 1];
    const videoId = fileName.split('.')[0];
    
    const hlsKey = `hls/${videoId}/playlist.m3u8`;
    // Fetching directly from S3 as CloudFront is not yet supported by Floci.
    const hlsUrl = config.awsEndpoint
      ? `${config.awsEndpoint}/${config.s3Bucket}/${hlsKey}`
      : `https://${config.s3Bucket}.s3.${config.awsRegion}.amazonaws.com/${hlsKey}`;
    
    (obj as any).hls_url = hlsUrl;
    obj.video_url = hlsUrl;
  }

  return obj;
};

export const createVideoContent = async (name: string, description: string) => {
  const objectId = new mongoose.Types.ObjectId();
  const videoId = objectId.toString();
  const key = `upload/${videoId}.mp4`;

  const originVideoUrl = config.awsEndpoint
    ? `${config.awsEndpoint}/${config.s3Bucket}/${key}`
    : `https://${config.s3Bucket}.s3.${config.awsRegion}.amazonaws.com/${key}`;

  // Insert metadata to db
  const videoContent = new VideoContent({
    _id: objectId,
    name,
    description,
    video_url: originVideoUrl,
  });
  await videoContent.save();

  // Create s3 upload url
  const uploadUrl = await generateUploadUrl(key, 'video/mp4');

  return {
    contentId: videoContent._id,
    uploadUrl,
    key,
  };
};

export const processVideoUploaded = async (url: string) => {
  await VideoContent.findOneAndUpdate({ video_url: url }, { upload_completed_at: new Date() });
};

export const processVideoTranscoded = async (uid: string, transcodedUrl: string) => {
  const video = await VideoContent.findById(uid);
  if (video && video.video_url) {
    let key = video.video_url;
    try {
      const urlObj = new URL(video.video_url);
      if (config.awsEndpoint) {
        const parts = urlObj.pathname.split('/').filter(p => p);
        key = parts.slice(1).join('/');
      } else {
        key = urlObj.pathname.substring(1);
      }
    } catch (e) {
      // Fallback: if it's already a key or split failed
    }
    await deleteResource(key);
    await VideoContent.findByIdAndUpdate(uid, {
      video_url: transcodedUrl,
      transcode_completed_at: new Date()
    });
  }
};
