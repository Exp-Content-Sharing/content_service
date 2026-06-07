import request from 'supertest';
import mongoose from 'mongoose';
import app from '../../src/app';
import { Content, VideoContent } from '../../src/model/Content';
import { connectTestServices, disconnectTestServices } from './setup';

describe('Content Integration Tests', () => {

  jest.setTimeout(120000);

  beforeAll(async () => {
    await connectTestServices();
  }, 120000);

  afterAll(async () => {
    await disconnectTestServices();
  });

  beforeEach(async () => {
    await Content.deleteMany({});
  });

  it('should create new text content', async () => {
    const response = await request(app)
      .post('/content')
      .send({
        type: 'text',
        name: 'Test Content',
        description: 'Test Description',
        text: 'Hello World'
      });

    expect(response.status).toBe(201);
    expect(response.body.name).toBe('Test Content');
    expect(response.body.text).toBe('Hello World');
    expect(response.body.type).toBe('text');
  });

  it('should get content count', async () => {
    await request(app)
      .post('/content')
      .send({
        type: 'text',
        name: 'Test Content 1',
        description: 'Test Description 1',
        text: 'Hello World 1'
      });

    const response = await request(app)
      .get('/content/count')
      .query({ type: 'text' });

    expect(response.status).toBe(200);
    expect(response.body.count).toBe(1);
  });

  it('should list content with pagination', async () => {
     // Seed data
     for (let i = 1; i <= 15; i++) {
        await request(app)
          .post('/content')
          .send({
            type: 'text',
            name: `Test Content ${i}`,
            description: `Test Description ${i}`,
            text: `Hello World ${i}`
          });
     }

     const response = await request(app)
       .get('/content/list')
       .query({ type: 'text', limit: 10 });

     expect(response.status).toBe(200);
     expect(response.body.length).toBe(10);
     expect(response.body[0].sequence_number).toBe(1);
     expect(response.body[9].sequence_number).toBe(10);
  });

  it('should list content starting from a sequence number', async () => {
    // Seed data
    for (let i = 1; i <= 5; i++) {
       await request(app)
         .post('/content')
         .send({
           type: 'text',
           name: `Test Content ${i}`,
           description: `Test Description ${i}`,
           text: `Hello World ${i}`
         });
    }

    const response = await request(app)
      .get('/content/list')
      .query({ type: 'text', seq: 2, limit: 10 });

    expect(response.status).toBe(200);
    expect(response.body.length).toBe(3);
    expect(response.body[0].sequence_number).toBe(3);
 });

  it('should get single content by ID in URL parameter', async () => {
    const createResponse = await request(app)
      .post('/content')
      .send({
        type: 'text',
        name: 'Single Content',
        description: 'Single Description',
        text: 'Single Text'
      });

    const id = createResponse.body._id;

    const response = await request(app)
      .get(`/content/${id}`);

    expect(response.status).toBe(200);
    expect(response.body._id).toBe(id);
    expect(response.body.name).toBe('Single Content');
  });

  it('should return 404 when content not found by ID', async () => {
    const fakeId = new mongoose.Types.ObjectId();
    const response = await request(app)
      .get(`/content/${fakeId}`);

    expect(response.status).toBe(404);
  });

  describe('Video Content Tests', () => {
    it('should create new video content with upload path', async () => {
      const response = await request(app)
        .post('/content')
        .send({
          type: 'video',
          name: 'Test Video',
          description: 'Test Description'
        });

      expect(response.status).toBe(201);
      expect(response.body.key).toMatch(/^upload\/.*\.mp4$/);
      
      // Verify database record
      const video = await VideoContent.findById(response.body.contentId);
      expect(video).toBeDefined();
      expect(video?.video_url).toContain(response.body.key);
      expect(video?.video_url).toMatch(/^http/);
    });

    it('should list video content with only name and description', async () => {
      const createResponse = await request(app)
        .post('/content')
        .send({
          type: 'video',
          name: 'Video 1',
          description: 'Description 1'
        });

      const id = createResponse.body.contentId;
      const key = createResponse.body.key;

      // Simulate Kafka consumer updating the video_url and transcode_completed_at
      await VideoContent.findByIdAndUpdate(id, { video_url: key, transcode_completed_at: new Date() });

      const response = await request(app)
        .get('/content/list')
        .query({ type: 'video' });

      expect(response.status).toBe(200);
      expect(response.body.length).toBeGreaterThan(0);
      const video = response.body.find((v: any) => v.name === 'Video 1');
      expect(video).toBeDefined();
      expect(video).toHaveProperty('name', 'Video 1');
      expect(video).toHaveProperty('description', 'Description 1');
      expect(video).not.toHaveProperty('video_url');
    });

    it('should get video content with transformed url', async () => {
      const createResponse = await request(app)
        .post('/content')
        .send({
          type: 'video',
          name: 'Video Transform',
          description: 'Description'
        });

      const id = createResponse.body.contentId;
      const key = createResponse.body.key;
      const videoId = key.split('/')[1].split('.')[0];

      // Simulate Kafka consumer updating the video_url and transcode_completed_at
      await VideoContent.findByIdAndUpdate(id, { video_url: key, transcode_completed_at: new Date() });

      const response = await request(app)
        .get(`/content/${id}`)
        .query({ type: 'video' });

      expect(response.status).toBe(200);
      expect(response.body.video_url).toContain(`hls/${videoId}/playlist.m3u8`);
    });

    it('should NOT list video content that has not been transcoded', async () => {
      await request(app)
        .post('/content')
        .send({
          type: 'video',
          name: 'Untranscoded Video',
          description: 'Description'
        });

      const response = await request(app)
        .get('/content/list')
        .query({ type: 'video' });

      expect(response.status).toBe(200);
      const video = response.body.find((v: any) => v.name === 'Untranscoded Video');
      expect(video).toBeUndefined();
    });
  });
});
