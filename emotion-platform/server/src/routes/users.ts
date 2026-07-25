import express from 'express';
import { User } from '../models/User';
import { protect, adminOnly, AuthRequest } from '../middleware/auth';

const router = express.Router();

// GET /api/users - Admin only
router.get('/', protect, adminOnly, async (req: express.Request, res: express.Response) => {
  try {
    const users = await User.find().select('-password').sort({ createdAt: -1 });
    res.json({ users, total: users.length });
  } catch (error: any) {
    res.status(500).json({ message: error.message });
  }
});

// GET /api/users/:id
router.get('/:id', protect, async (req: AuthRequest, res: express.Response) => {
  try {
    if (req.userId !== req.params.id && req.userRole !== 'admin') {
      return res.status(403).json({ message: 'Not authorized' });
    }
    const user = await User.findById(req.params.id).select('-password').populate('enrolledCourses');
    if (!user) return res.status(404).json({ message: 'User not found' });
    res.json(user);
  } catch (error: any) {
    res.status(500).json({ message: error.message });
  }
});

// PATCH /api/users/:id - Update profile
router.patch('/:id', protect, async (req: AuthRequest, res: express.Response) => {
  try {
    if (req.userId !== req.params.id && req.userRole !== 'admin') {
      return res.status(403).json({ message: 'Not authorized' });
    }
    const { name, avatar } = req.body;
    const user = await User.findByIdAndUpdate(
      req.params.id,
      { name, avatar },
      { new: true, runValidators: true }
    ).select('-password');
    res.json(user);
  } catch (error: any) {
    res.status(500).json({ message: error.message });
  }
});

// POST /api/users/enroll/:courseId
router.post('/enroll/:courseId', protect, async (req: AuthRequest, res: express.Response) => {
  try {
    const user = await User.findById(req.userId);
    if (!user) return res.status(404).json({ message: 'User not found' });

    const courseId = req.params.courseId as any;
    if (!user.enrolledCourses.includes(courseId)) {
      user.enrolledCourses.push(courseId);
      await user.save();
    }
    res.json({ message: 'Enrolled successfully', enrolledCourses: user.enrolledCourses });
  } catch (error: any) {
    res.status(500).json({ message: error.message });
  }
});

export default router;
