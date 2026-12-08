const mongoose = require('mongoose');
const bcrypt = require('bcryptjs');
require('dotenv').config();

const User = require('./models/User');
const Note = require('./models/Note');
const Post = require('./models/Post');

const interests = ['chess', 'reading', 'coding', 'music', 'travel', 'photography', 'gaming', 'cooking', 'fitness', 'art'];

const users = [
  { name: 'Alice Rahman',   email: 'alice@example.com',   interests: ['chess', 'reading', 'coding'] },
  { name: 'Bob Hasan',      email: 'bob@example.com',     interests: ['music', 'travel'] },
  { name: 'Carol Akter',    email: 'carol@example.com',   interests: ['photography', 'art'] },
  { name: 'David Islam',    email: 'david@example.com',   interests: ['gaming', 'coding'] },
  { name: 'Eva Sultana',    email: 'eva@example.com',     interests: ['cooking', 'travel', 'fitness'] },
  { name: 'Farhan Ahmed',   email: 'farhan@example.com',  interests: ['chess', 'gaming'] },
  { name: 'Gita Begum',     email: 'gita@example.com',    interests: ['reading', 'art', 'music'] },
  { name: 'Hasan Ali',      email: 'hasan@example.com',   interests: ['coding', 'fitness'] },
  { name: 'Ira Chowdhury',  email: 'ira@example.com',     interests: ['photography', 'travel'] },
  { name: 'Jalal Uddin',    email: 'jalal@example.com',   interests: ['cooking', 'chess', 'reading'] },
];

const noteTitles = [
  'Meeting notes', 'Project ideas', 'Shopping list', 'Book summary',
  'Daily journal', 'Recipe collection', 'Travel plans', 'Study notes',
  'Workout log', 'Goal tracker',
];

const postTitles = [
  'My first chess tournament', 'Top 5 books of the year', 'Learning to code in 2024',
  'Best travel destinations', 'Photography tips for beginners', 'My gaming setup',
  'Easy recipes for busy people', 'Fitness journey update',
  'Art exhibition review', 'Music playlist recommendations',
];

async function seed() {
  await mongoose.connect(process.env.MONGO_URI);
  console.log('[SEED] Connected to MongoDB');

  await User.deleteMany({});
  await Note.deleteMany({});
  await Post.deleteMany({});
  console.log('[SEED] Cleared existing data');

  const hashedPassword = await bcrypt.hash('password123', 10);

  const createdUsers = await User.insertMany(
    users.map((u) => ({ ...u, password: hashedPassword, role: 'user' }))
  );
  console.log(`[SEED] Inserted ${createdUsers.length} users`);

  const notes = createdUsers.map((user, i) => ({
    title: noteTitles[i],
    content: `This is the content of the note titled "${noteTitles[i]}" written by ${user.name}.`,
    userId: user._id,
  }));
  await Note.insertMany(notes);
  console.log(`[SEED] Inserted ${notes.length} notes`);

  const posts = createdUsers.map((user, i) => ({
    title: postTitles[i],
    content: `This is a public post about "${postTitles[i]}" written by ${user.name}.`,
    userId: user._id,
  }));
  await Post.insertMany(posts);
  console.log(`[SEED] Inserted ${posts.length} posts`);

  console.log('[SEED] Done. All passwords are: password123');
  process.exit(0);
}

seed().catch((err) => {
  console.error('[SEED] Failed:', err.message);
  process.exit(1);
});
