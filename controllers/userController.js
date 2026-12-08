const User = require('../models/User');

exports.listUsers = async (req, res) => {
  try {
    const page  = parseInt(req.query.page)  || 1;
    const limit = parseInt(req.query.limit) || 10;
    const skip  = (page - 1) * limit;

    const [users, total] = await Promise.all([
      User.find().skip(skip).limit(limit),
      User.countDocuments(),
    ]);
    res.json({ total, page, limit, users });
  } catch (err) {
    console.error(`[USERS] listUsers failed — ${err.stack || err.message}`);
    res.status(500).json({ message: err.message });
  }
};

exports.getUser = async (req, res) => {
  try {
    const user = await User.findById(req.params.id);
    if (!user) {
      console.warn(`[USERS] getUser — not found, id: ${req.params.id}`);
      return res.status(404).json({ message: 'User not found' });
    }
    res.json(user);
  } catch (err) {
    console.error(`[USERS] getUser failed — id: ${req.params.id} — ${err.stack || err.message}`);
    res.status(500).json({ message: err.message });
  }
};

exports.createUser = async (req, res) => {
  try {
    const user = await User.create(req.body);
    console.log(`[USERS] Created user — email: ${user.email}, id: ${user._id}`);
    res.status(201).json(user);
  } catch (err) {
    console.error(`[USERS] createUser failed — email: ${req.body?.email} — ${err.message}`);
    res.status(400).json({ message: err.message });
  }
};

exports.updateUser = async (req, res) => {
  try {
    delete req.body.password;
    const user = await User.findByIdAndUpdate(req.params.id, req.body, {
      new: true,
      runValidators: true,
    });
    if (!user) {
      console.warn(`[USERS] updateUser — not found, id: ${req.params.id}`);
      return res.status(404).json({ message: 'User not found' });
    }
    console.log(`[USERS] Updated user — id: ${req.params.id}`);
    res.json(user);
  } catch (err) {
    console.error(`[USERS] updateUser failed — id: ${req.params.id} — ${err.message}`);
    res.status(400).json({ message: err.message });
  }
};

exports.deleteUser = async (req, res) => {
  try {
    const user = await User.findByIdAndDelete(req.params.id);
    if (!user) {
      console.warn(`[USERS] deleteUser — not found, id: ${req.params.id}`);
      return res.status(404).json({ message: 'User not found' });
    }
    console.log(`[USERS] Deleted user — id: ${req.params.id}`);
    res.json({ message: 'User deleted' });
  } catch (err) {
    console.error(`[USERS] deleteUser failed — id: ${req.params.id} — ${err.stack || err.message}`);
    res.status(500).json({ message: err.message });
  }
};

exports.groupedByInterests = async (req, res) => {
  try {
    const result = await User.aggregate([
      { $unwind: '$interests' },
      {
        $group: {
          _id: '$interests',
          users: { $push: { id: '$_id', name: '$name', email: '$email' } },
          count: { $sum: 1 },
        },
      },
      { $sort: { count: -1 } },
    ]);
    res.json(result);
  } catch (err) {
    console.error(`[USERS] groupedByInterests aggregation failed — ${err.stack || err.message}`);
    res.status(500).json({ message: err.message });
  }
};
