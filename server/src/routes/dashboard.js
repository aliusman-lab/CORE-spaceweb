import { Router } from 'express';
import { User } from '../models/User.js';
import { Mission } from '../models/Mission.js';
import { Favorite } from '../models/Favorite.js';
import { requireAuth, requireDb } from '../middleware/auth.js';

const router = Router();
router.use(requireDb, requireAuth);

router.get('/', async (req, res, next) => {
  try {
    const [user, missions, favorites] = await Promise.all([
      User.findById(req.userId).select('-passwordHash'),
      Mission.find({ owner: req.userId }).sort({ updatedAt: -1 }),
      Favorite.find({ owner: req.userId }).sort({ createdAt: -1 }),
    ]);

    res.json({
      user: user
        ? {
            id: user._id.toString(),
            name: user.name,
            email: user.email,
            badges: user.badges || [],
          }
        : null,
      missions,
      favorites,
    });
  } catch (err) {
    next(err);
  }
});

export default router;
