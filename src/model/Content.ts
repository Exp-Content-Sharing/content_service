import mongoose, { Schema, Document } from 'mongoose';

export interface IContent extends Document {
  name: string;
  type: string;
  description: string;
}

const contentOptions = {
  discriminatorKey: 'type',
  collection: 'contents',
};

const contentSchema = new Schema<IContent>(
  {
    name: { type: String, required: true },
    description: { type: String, required: true },
  },
  contentOptions
);

export const Content = mongoose.model<IContent>('Content', contentSchema);

export interface ITextContent extends IContent {
  text: string;
}

const textContentSchema = new Schema<ITextContent>({
  text: { type: String, required: true },
});

export const TextContent = Content.discriminator<ITextContent>('text', textContentSchema);

export interface IVideoContent extends IContent {
  video_url: string;
  upload_completed_at?: Date;
  transcode_completed_at?: Date;
}

const videoContentSchema = new Schema<IVideoContent>({
  video_url: { type: String, default: null },
  upload_completed_at: { type: Date },
  transcode_completed_at: { type: Date },
});

export const VideoContent = Content.discriminator<IVideoContent>('video', videoContentSchema);
