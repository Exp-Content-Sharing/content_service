import express from 'express';
import * as baseController from './controllers/index';

const router = express.Router();

router.get('/count', baseController.getCount);
router.get('/list', baseController.getList);
router.get('/:id', baseController.getById);
router.post('/', baseController.createContent);

export default router;
