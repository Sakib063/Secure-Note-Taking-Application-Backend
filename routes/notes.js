const express = require('express');
const router = express.Router();
const { protect } = require('../middleware/auth');
const { listNotes, getNote, createNote, updateNote, deleteNote } = require('../controllers/noteController');

router.use(protect);

router.route('/').get(listNotes).post(createNote);
router.route('/:id').get(getNote).put(updateNote).delete(deleteNote);

module.exports = router;
