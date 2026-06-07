import express, { Request, Response } from 'express';
import contentRouter from './route';

const app = express();

app.use(express.json());

app.get('/', (req: Request, res: Response) => {
  res.send('Content Service is running');
});

app.use('/content', contentRouter);

export default app;
