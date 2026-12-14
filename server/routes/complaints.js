const router = require('express').Router();
const Complaint = require('../models/Complaint');
const { protect, authorize } = require('../middleware/auth');

router.use(protect);

// Citizen: create
router.post('/', authorize('citizen'), async (req, res) => {
  try {
    const { title, description, category, ward, address } = req.body;
    const c = await Complaint.create({
      title, description, category, ward, address, createdBy: req.user._id
    });
    res.status(201).json(c);
  } catch (e) { res.status(400).json({ message: e.message }); }
});

// All roles: list (filtered by role)
router.get('/', async (req, res) => {
  let filter = {};
  if (req.user.role === 'citizen') filter = { createdBy: req.user._id };
  if (req.user.role === 'official') filter = { ward: req.user.ward };
  const list = await Complaint.find(filter).populate('createdBy', 'name email').sort('-createdAt');
  res.json(list);
});

// Official/Admin: update status + remark
router.patch('/:id/status', authorize('official', 'admin'), async (req, res) => {
  const c = await Complaint.findById(req.params.id);
  if (!c) return res.status(404).json({ message: 'Not found' });
  if (req.user.role === 'official' && c.ward !== req.user.ward)
    return res.status(403).json({ message: 'Not your ward' });
  if (req.body.status) c.status = req.body.status;
  if (req.body.remark) c.remarks.push({ text: req.body.remark, by: req.user.name });
  await c.save();
  res.json(c);
});

// Citizen: delete own pending complaint
router.delete('/:id', authorize('citizen'), async (req, res) => {
  const c = await Complaint.findOne({ _id: req.params.id, createdBy: req.user._id, status: 'Pending' });
  if (!c) return res.status(404).json({ message: 'Not found or already being processed' });
  await c.deleteOne();
  res.json({ message: 'Deleted' });
});

module.exports = router;
