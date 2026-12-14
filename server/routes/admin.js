const router = require('express').Router();
const bcrypt = require('bcryptjs');
const User = require('../models/User');
const Complaint = require('../models/Complaint');
const { protect, authorize } = require('../middleware/auth');

router.use(protect, authorize('admin'));

router.post('/officials', async (req, res) => {
  try {
    const { name, email, password, ward } = req.body;
    if (await User.findOne({ email })) return res.status(400).json({ message: 'Email exists' });
    const u = await User.create({
      name, email, ward, role: 'official', password: await bcrypt.hash(password, 10)
    });
    res.status(201).json({ id: u._id, name: u.name, ward: u.ward });
  } catch (e) { res.status(400).json({ message: e.message }); }
});

router.get('/users', async (req, res) => res.json(await User.find().select('-password')));

router.get('/stats', async (req, res) => {
  const byStatus = await Complaint.aggregate([{ $group: { _id: '$status', count: { $sum: 1 } } }]);
  const byCategory = await Complaint.aggregate([{ $group: { _id: '$category', count: { $sum: 1 } } }]);
  const byWard = await Complaint.aggregate([
    { $group: { _id: '$ward', count: { $sum: 1 } } },
    { $sort: { count: -1 } }
  ]);
  res.json({ byStatus, byCategory, byWard });
});

module.exports = router;
