import { Request, Response } from 'express';
import * as textService from '../services/text.service';

export const list = async (req: Request, res: Response) => {
  try {
    const { seq, limit } = req.query;
    
    const seqParam = seq as string;
    const limitParam = limit as string;

    const skip = seqParam && !isNaN(parseInt(seqParam)) ? parseInt(seqParam) : 0;
    const itemsPerPage = limitParam && !isNaN(parseInt(limitParam)) ? parseInt(limitParam) : 10;

    const mappedContents = await textService.listTextContents(skip, itemsPerPage);
    res.json(mappedContents);
  } catch (error) {
    res.status(500).json({ error: 'Internal Server Error' });
  }
};

export const get = async (req: Request, res: Response) => {
  try {
    const { id } = req.params;
    const content = await textService.getTextContentById(id as string);
    if (!content) {
      res.status(404).json({ error: 'Content not found' });
      return;
    }
    res.json(content);
  } catch (error) {
    res.status(500).json({ error: 'Internal Server Error' });
  }
};

export const post = async (req: Request, res: Response) => {
  try {
    const { name, description, text } = req.body;

    if (!name || !description || !text) {
      res.status(400).json({ error: 'Missing required fields' });
      return;
    }

    const newContent = await textService.createTextContent(name, description, text);
    res.status(201).json(newContent);
  } catch (error) {
    res.status(500).json({ error: 'Internal Server Error' });
  }
};
