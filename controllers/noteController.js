const Note = require('../models/Note');

exports.listNotes = async (req, res) => {
  try {
    const page  = parseInt(req.query.page)  || 1;
    const limit = parseInt(req.query.limit) || 10;
    const skip  = (page - 1) * limit;

    const filter = req.user.role === 'admin' ? {} : { userId: req.user._id };

    const [notes, total] = await Promise.all([
      Note.find(filter).skip(skip).limit(limit),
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
    if (!note) {
      console.warn(`[NOTES] getNote — not found, id: ${req.params.id}`);
      return res.status(404).json({ message: 'Note not found' });
    }
    if (req.user.role !== 'admin' && note.userId.toString() !== req.user._id.toString()) {
      console.warn(`[NOTES] getNote — forbidden, user: ${req.user._id}, note: ${req.params.id}`);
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
    console.log(`[NOTES] Created note — id: ${note._id}, user: ${req.user._id}`);
    res.status(201).json(note);
  } catch (err) {
    console.error(`[NOTES] createNote failed — user: ${req.user?._id} — ${err.message}`);
    res.status(400).json({ message: err.message });
  }
};

exports.updateNote = async (req, res) => {
  try {
    const note = await Note.findById(req.params.id);
    if (!note) {
      console.warn(`[NOTES] updateNote — not found, id: ${req.params.id}`);
      return res.status(404).json({ message: 'Note not found' });
    }
    if (note.userId.toString() !== req.user._id.toString()) {
      console.warn(`[NOTES] updateNote — forbidden, user: ${req.user._id}, note: ${req.params.id}`);
      return res.status(403).json({ message: 'Forbidden' });
    }
    Object.assign(note, req.body);
    await note.save();
    console.log(`[NOTES] Updated note — id: ${req.params.id}, user: ${req.user._id}`);
    res.json(note);
  } catch (err) {
    console.error(`[NOTES] updateNote failed — id: ${req.params.id} — ${err.message}`);
    res.status(400).json({ message: err.message });
  }
};

exports.deleteNote = async (req, res) => {
  try {
    const note = await Note.findById(req.params.id);
    if (!note) {
      console.warn(`[NOTES] deleteNote — not found, id: ${req.params.id}`);
      return res.status(404).json({ message: 'Note not found' });
    }
    if (note.userId.toString() !== req.user._id.toString()) {
      console.warn(`[NOTES] deleteNote — forbidden, user: ${req.user._id}, note: ${req.params.id}`);
      return res.status(403).json({ message: 'Forbidden' });
    }
    await note.deleteOne();
    console.log(`[NOTES] Deleted note — id: ${req.params.id}, user: ${req.user._id}`);
    res.json({ message: 'Note deleted' });
  } catch (err) {
    console.error(`[NOTES] deleteNote failed — id: ${req.params.id} — ${err.stack || err.message}`);
    res.status(500).json({ message: err.message });
  }
};
