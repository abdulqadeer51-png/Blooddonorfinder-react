import { Router } from 'express';
import {
  createDonor,
  getDonorContact,
  listDonors,
  removeDonor,
  toggleAvailability,
} from '../controllers/donorController.js';
import { requireAuth } from '../middleware/authMiddleware.js';

const router = Router();

router.get('/', listDonors);
router.get('/:id/contact', requireAuth, getDonorContact);
router.post('/', requireAuth, createDonor);
router.patch('/:id/availability', requireAuth, toggleAvailability);
router.delete('/:id', requireAuth, removeDonor);

export default router;
