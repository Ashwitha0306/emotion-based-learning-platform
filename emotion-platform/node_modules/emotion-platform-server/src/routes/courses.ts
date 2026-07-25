import express from 'express';
import { Course } from '../models/Course';
import '../models/Lesson';
import { protect, adminOnly, AuthRequest } from '../middleware/auth';

const router = express.Router();

// GET /api/courses
router.get('/', protect, async (req: express.Request, res: express.Response) => {
  try {
    const { category, level, search } = req.query;
    const filter: any = {};
    if (category) filter.category = category;
    if (level) filter.level = level;
    if (search) filter.title = { $regex: search, $options: 'i' };

    const courses = await Course.find(filter).sort({ enrolledCount: -1 });
    res.json({ courses, total: courses.length });
  } catch (error: any) {
    res.status(500).json({ message: error.message });
  }
});

// GET /api/courses/:id
router.get('/:id', protect, async (req: express.Request, res: express.Response) => {
  try {
    const course = await Course.findById(req.params.id).populate('lessons');
    if (!course) return res.status(404).json({ message: 'Course not found' });
    res.json(course);
  } catch (error: any) {
    res.status(500).json({ message: error.message });
  }
});

// POST /api/courses - Admin only
router.post('/', protect, adminOnly, async (req: express.Request, res: express.Response) => {
  try {
    const course = await Course.create(req.body);
    res.status(201).json(course);
  } catch (error: any) {
    res.status(400).json({ message: error.message });
  }
});

// PATCH /api/courses/:id - Admin only
router.patch('/:id', protect, adminOnly, async (req: express.Request, res: express.Response) => {
  try {
    const course = await Course.findByIdAndUpdate(req.params.id, req.body, { new: true });
    if (!course) return res.status(404).json({ message: 'Course not found' });
    res.json(course);
  } catch (error: any) {
    res.status(400).json({ message: error.message });
  }
});

// DELETE /api/courses/:id - Admin only
router.delete('/:id', protect, adminOnly, async (req: express.Request, res: express.Response) => {
  try {
    await Course.findByIdAndDelete(req.params.id);
    res.json({ message: 'Course deleted' });
  } catch (error: any) {
    res.status(500).json({ message: error.message });
  }
});

export default router;
