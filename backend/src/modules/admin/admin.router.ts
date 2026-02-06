import { Router } from 'express';
import {
  listAppointments,
  changeStatus,
  listBarbers,
  createBarber,
  updateBarber,
  deleteBarber,
  listServices,
  createService,
  updateService,
} from './admin.controller';
import { authenticate } from '../../middleware/auth';
import { adminOnly } from '../../middleware/adminOnly';

const router = Router();

router.use(authenticate, adminOnly);

router.get('/appointments', listAppointments);
router.patch('/appointments/:id/status', changeStatus);

router.get('/barbers', listBarbers);
router.post('/barbers', createBarber);
router.patch('/barbers/:id', updateBarber);
router.delete('/barbers/:id', deleteBarber);

router.get('/services', listServices);
router.post('/services', createService);
router.patch('/services/:id', updateService);

export default router;
