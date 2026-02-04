import { Router } from 'express';
import { getBarbers, getSlots } from './barbers.controller';

const router = Router();

router.get('/', getBarbers);
router.get('/:id/slots', getSlots);

export default router;
