import { Router } from 'express';
import { getServices } from './services.controller';

const router = Router();

router.get('/', getServices);

export default router;
