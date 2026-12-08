const express = require('express');
const router = express.Router();
const { protect } = require('../middleware/auth');
const { adminOnly } = require('../middleware/roles');
const {
  listUsers,
  getUser,
  createUser,
  updateUser,
  deleteUser,
  groupedByInterests,
} = require('../controllers/userController');

router.use(protect, adminOnly);

router.get('/grouped-by-interests', groupedByInterests);

router.route('/').get(listUsers).post(createUser);
router.route('/:id').get(getUser).put(updateUser).delete(deleteUser);

module.exports = router;
