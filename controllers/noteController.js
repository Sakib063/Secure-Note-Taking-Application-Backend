const Note = require('../models/Note');

exports.listNotes = async (req, res) => {
  try {
    const page  = parseInt(req.query.page)  || 1;
    const limit = parseInt(req.query.limit) || 10;
    const skip  = (page - 1) * limit;

    const filter = req.user.role === 'admin' ? {} : { userId: req.user._id };

    const [notes, total] = await Promise.all([
      Note.find(filter).populate('userId', 'name email').sort({ createdAt: -1 }).skip(skip).limit(limit),
      Note.countDocuments(filter),
    ]);
    res.json({ total, page, limit, notes });
  } catch (err) {
    console.error(`[NOTES] listNotes failed — user: ${req.user?._id} — ${err.stack || err.message}`);
    res.status(500).json({ message: err.message });
  }
};

exports.getNote = async (req, res) => {
  try {
    const note = await Note.findById(req.params.id);
    if (!note) return res.status(404).json({ message: 'Note not found' });
    if (req.user.role !== 'admin' && note.userId.toString() !== req.user._id.toString()) {
      return res.status(403).json({ message: 'Forbidden' });
    }
    res.json(note);
  } catch (err) {
    console.error(`[NOTES] getNote failed — id: ${req.params.id} — ${err.stack || err.message}`);
    res.status(500).json({ message: err.message });
  }
};

exports.createNote = async (req, res) => {
  try {
    const note = await Note.create({ ...req.body, userId: req.user._id });
    res.status(201).json(note);
  } catch (err) {
    console.error(`[NOTES] createNote failed — user: ${req.user?._id} — ${err.message}`);
    res.status(400).json({ message: err.message });
  }
};

exports.updateNote = async (req, res) => {
  try {
    const note = await Note.findById(req.params.id);
    if (!note) return res.status(404).json({ message: 'Note not found' });
    if (note.userId.toString() !== req.user._id.toString()) {
      return res.status(403).json({ message: 'Forbidden' });
    }
    Object.assign(note, req.body);
    await note.save();
    res.json(note);
  } catch (err) {
    console.error(`[NOTES] updateNote failed — id: ${req.params.id} — ${err.message}`);
    res.status(400).json({ message: err.message });
  }
};

exports.deleteNote = async (req, res) => {
  try {
    const note = await Note.findById(req.params.id);
    if (!note) return res.status(404).json({ message: 'Note not found' });
    if (note.userId.toString() !== req.user._id.toString()) {
      return res.status(403).json({ message: 'Forbidden' });
    }
    await note.deleteOne();
    res.json({ message: 'Note deleted' });
  } catch (err) {
    console.error(`[NOTES] deleteNote failed — id: ${req.params.id} — ${err.stack || err.message}`);
    res.status(500).json({ message: err.message });
  }
};
