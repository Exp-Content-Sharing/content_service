import { Request, Response } from 'express';
import { Content } from '../model/Content';
import * as textHandler from './text.controller';
import * as videoHandler from './video.controller';

const handlers: Record<string, {
  list: (req: Request, res: Response) => Promise<void>;
  get: (req: Request, res: Response) => Promise<void>;
  post: (req: Request, res: Response) => Promise<void>;
}> = {
  text: textHandler as any,
  video: videoHandler as any
};

export const getCount = async (req: Request, res: Response): Promise<void> => {
  try {
    const { type } = req.query;
    if (!type || typeof type !== 'string') {
      res.status(400).json({ error: 'type query parameter is required and must be a string' });
      return;
    }
    const count = await Content.countDocuments({ type });
    res.json({ count });
  } catch (error) {
    res.status(500).json({ error: 'Internal Server Error' });
  }
};

export const getList = async (req: Request, res: Response): Promise<void> => {
  const { type } = req.query;
  if (!type || typeof type !== 'string' || !handlers[type]) {
    res.status(400).json({ error: 'Invalid or missing type query parameter' });
    return;
  }
  return handlers[type].list(req, res);
};

export const getById = async (req: Request, res: Response): Promise<void> => {
  const { type } = req.query;
  if (type && typeof type === 'string' && handlers[type]) {
    return handlers[type].get(req, res);
  }

  try {
    const { id } = req.params;
    if (!id) {
      res.status(400).json({ error: 'id in request parameter is required' });
      return;
    }
    const content = await Content.findById(id).select('type');
    if (!content) {
      res.status(404).json({ error: 'Content not found' });
      return;
    }
    
    const contentType = content.type as string;
    if (handlers[contentType]) {
      return handlers[contentType].get(req, res);
    }
    
    res.status(400).json({ error: 'Unsupported content type' });
  } catch (error) {
    res.status(500).json({ error: 'Internal Server Error' });
  }
};

export const createContent = async (req: Request, res: Response): Promise<void> => {
  const { type } = req.body;
  if (!type || typeof type !== 'string' || !handlers[type]) {
    res.status(400).json({ error: 'Invalid or missing type in request body' });
    return;
  }
  return handlers[type].post(req, res);
};
