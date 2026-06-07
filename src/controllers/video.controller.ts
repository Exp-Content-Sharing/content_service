import { Request, Response } from 'express';
import * as videoService from '../services/video.service';

export const list = async (req: Request, res: Response) => {
  try {
    const { seq, limit } = req.query;

    const seqParam = seq as string;
    const limitParam = limit as string;

    const skip = seqParam && !isNaN(parseInt(seqParam)) ? parseInt(seqParam) : 0;
    const itemsPerPage = limitParam && !isNaN(parseInt(limitParam)) ? parseInt(limitParam) : 10;

    const mappedContents = await videoService.listVideoContents(skip, itemsPerPage);
    res.json(mappedContents);
  } catch (error) {
    res.status(500).json({ error: 'Internal Server Error' });
  }
};

export const get = async (req: Request, res: Response) => {
  try {
    const { id } = req.params;
    const content = await videoService.getVideoContentById(id as string);
    if (!content) {
      res.status(404).json({ error: 'Content not found' });
      return;
    }

    res.json(content);
  } catch (error) {
    res.status(500).json({ error: 'Internal Server Error' });
  }
};

export const post = async (req: Request, res: Response): Promise<void> => {
  try {
    const { name, description } = req.body;

    if (!name || !description) {
      res.status(400).json({ error: 'Name and description are required' });
      return;
    }

    const result = await videoService.createVideoContent(name, description);

    res.status(201).json({
      message: 'Video content created successfully',
      ...result
    });
  } catch (error) {
    console.error('Error creating video content:', error);
    res.status(500).json({ error: 'Internal server error' });
  }
};
