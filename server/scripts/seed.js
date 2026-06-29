import 'dotenv/config';
import mongoose from 'mongoose';
import bcrypt from 'bcryptjs';

import connectDB from '../config/db.js';
import User from '../models/User.js';
import Post from '../models/Post.js';
import Like from '../models/Like.js';
import Comment from '../models/Comment.js';
import Follow from '../models/Follow.js';
import Notification from '../models/Notification.js';

if (process.env.NODE_ENV === 'production') {
  console.error('Refusing to seed in production. Unset NODE_ENV or change to development.');
  process.exit(1);
}

const SEED_PASSWORD = 'password123';

const SEED_USERS = [
  { username: 'lina_writes', email: 'lina@example.com', bio: 'Notes from a slow internet. Working on a novel I may never finish.' },
  { username: 'marcus_dev', email: 'marcus@example.com', bio: 'Building small tools, mostly broken. CRUD apologist.' },
  { username: 'sora_art', email: 'sora@example.com', bio: 'Sketchbook in public. Charcoal under the nails.' },
  { username: 'jonah_cooks', email: 'jonah@example.com', bio: 'Mostly soup. Sometimes triumphs.' },
  { username: 'priya_runs', email: 'priya@example.com', bio: 'Marathons and bad poetry. Coffee first.' },
  { username: 'theo_reads', email: 'theo@example.com', bio: 'If it’s old, I’m reading it. Currently: Middlemarch.' },
  { username: 'ana_makes', email: 'ana@example.com', bio: 'Ceramics, plants, occasional bread.' },
];

const SEED_POSTS = [
  { author: 'lina_writes', content: 'Spent the morning rewriting the same paragraph. Worth it.', daysAgo: 6 },
  { author: 'marcus_dev', content: 'Shipped a thing today. Two known bugs. Sleeping anyway.', daysAgo: 5 },
  { author: 'sora_art', content: 'Drew the same window six times before getting it right. The seventh was the one.', daysAgo: 5 },
  { author: 'jonah_cooks', content: 'Lentils are a forgiving food. Recommend.', daysAgo: 4 },
  { author: 'priya_runs', content: 'Long run = long thinking. 18km today. Brain quiet now.', daysAgo: 4 },
  { author: 'theo_reads', content: 'Started Middlemarch. Finally. Eliot is going to ruin me, I can feel it.', daysAgo: 3 },
  { author: 'ana_makes', content: 'Repotted everything. Soil under my fingernails for a week, easily.', daysAgo: 3 },
  { author: 'lina_writes', content: 'The trick is to not be precious about the first draft. The second is where you earn it.', daysAgo: 2 },
  { author: 'marcus_dev', content: 'Refactored my entire week into a single sentence. The sentence is "no".', daysAgo: 2 },
  { author: 'sora_art', content: 'Charcoal smudges on my forehead by 9am. Forgot a meeting was on video.', daysAgo: 2 },
  { author: 'jonah_cooks', content: 'Soup, but make it autumn. Squash, sage, a little maple. Worth the chopping.', daysAgo: 1 },
  { author: 'priya_runs', content: 'Tried writing a haiku at km 22. It was bad. Kept running.', daysAgo: 1 },
  { author: 'theo_reads', content: 'Three chapters in and I see what everyone meant.', daysAgo: 1 },
  { author: 'ana_makes', content: 'New mug. Lopsided. Keeping it.', daysAgo: 0 },
  { author: 'lina_writes', content: 'It’s strange how a single good sentence can carry an entire day.', daysAgo: 0 },
];

const SEED_COMMENTS = [
  { onPost: 0, by: 'theo_reads', content: 'Which paragraph? Asking for me.' },
  { onPost: 0, by: 'ana_makes', content: 'The morning is the right time for this.' },
  { onPost: 1, by: 'marcus_dev', content: 'Update: three bugs now.' },
  { onPost: 1, by: 'lina_writes', content: 'Sleep is shipping too.' },
  { onPost: 2, by: 'lina_writes', content: 'I want to see the seventh window.' },
  { onPost: 3, by: 'ana_makes', content: 'Add the smallest pinch of cinnamon. Trust me.' },
  { onPost: 4, by: 'theo_reads', content: 'What did the brain say at km 14?' },
  { onPost: 5, by: 'lina_writes', content: 'Casaubon will break your heart.' },
  { onPost: 7, by: 'sora_art', content: 'I needed to read this today.' },
  { onPost: 9, by: 'jonah_cooks', content: 'A meeting > a forehead.' },
  { onPost: 10, by: 'priya_runs', content: 'Maple is the secret. Always maple.' },
  { onPost: 12, by: 'marcus_dev', content: 'Always do.' },
  { onPost: 13, by: 'theo_reads', content: 'The lopsided ones are the only ones worth keeping.' },
  { onPost: 14, by: 'sora_art', content: 'Save it. Pin it somewhere.' },
];

// follower → followers it has
const SEED_FOLLOWS = [
  ['lina_writes', ['theo_reads', 'ana_makes', 'sora_art', 'jonah_cooks']],
  ['marcus_dev', ['lina_writes', 'priya_runs']],
  ['sora_art', ['lina_writes', 'theo_reads', 'ana_makes']],
  ['jonah_cooks', ['ana_makes', 'priya_runs', 'lina_writes']],
  ['priya_runs', ['theo_reads', 'marcus_dev']],
  ['theo_reads', ['lina_writes', 'sora_art', 'ana_makes', 'priya_runs']],
  ['ana_makes', ['lina_writes', 'jonah_cooks', 'sora_art']],
];

// post index → list of usernames who liked it
const SEED_LIKES = [
  [0, ['theo_reads', 'ana_makes', 'sora_art', 'priya_runs']],
  [1, ['lina_writes', 'priya_runs']],
  [2, ['lina_writes', 'theo_reads', 'ana_makes']],
  [3, ['ana_makes', 'lina_writes']],
  [4, ['theo_reads', 'lina_writes']],
  [5, ['lina_writes', 'ana_makes', 'sora_art']],
  [6, ['lina_writes', 'jonah_cooks']],
  [7, ['theo_reads', 'sora_art', 'ana_makes', 'priya_runs']],
  [8, ['lina_writes']],
  [9, ['jonah_cooks', 'lina_writes', 'theo_reads']],
  [10, ['priya_runs', 'ana_makes', 'lina_writes', 'theo_reads']],
  [11, ['theo_reads', 'lina_writes']],
  [12, ['lina_writes', 'sora_art']],
  [13, ['theo_reads', 'sora_art', 'lina_writes', 'jonah_cooks']],
  [14, ['theo_reads', 'sora_art', 'ana_makes', 'priya_runs']],
];

const dayAgo = (n) => new Date(Date.now() - n * 86400_000);

async function seed() {
  await connectDB();
  console.log('\nWiping existing data…');
  await Promise.all([
    User.deleteMany({}),
    Post.deleteMany({}),
    Like.deleteMany({}),
    Comment.deleteMany({}),
    Follow.deleteMany({}),
    Notification.deleteMany({}),
  ]);

  console.log('Creating users…');
  const passwordHash = await bcrypt.hash(SEED_PASSWORD, 10);
  const userDocs = await User.insertMany(
    SEED_USERS.map((u) => ({ ...u, passwordHash }))
  );
  const byName = new Map(userDocs.map((u) => [u.username, u]));

  console.log('Creating posts…');
  const postDocs = [];
  for (const p of SEED_POSTS) {
    const author = byName.get(p.author);
    const ts = dayAgo(p.daysAgo + Math.random() * 0.9);
    const doc = await Post.create({
      user: author._id,
      content: p.content,
      createdAt: ts,
      updatedAt: ts,
    });
    postDocs.push(doc);
  }

  console.log('Creating comments…');
  for (const c of SEED_COMMENTS) {
    const post = postDocs[c.onPost];
    const author = byName.get(c.by);
    if (!post || !author) continue;
    const ts = new Date(post.createdAt.getTime() + (1 + Math.random() * 6) * 3600_000);
    await Comment.create({
      post: post._id,
      user: author._id,
      content: c.content,
      createdAt: ts,
      updatedAt: ts,
    });
    if (!author._id.equals(post.user)) {
      await Notification.create({
        user: post.user,
        actor: author._id,
        type: 'comment',
        post: post._id,
        read: Math.random() < 0.5,
        createdAt: ts,
      });
    }
  }

  console.log('Creating likes…');
  for (const [postIndex, likers] of SEED_LIKES) {
    const post = postDocs[postIndex];
    if (!post) continue;
    for (const username of likers) {
      const liker = byName.get(username);
      if (!liker) continue;
      const ts = new Date(post.createdAt.getTime() + (0.5 + Math.random() * 8) * 3600_000);
      try {
        await Like.create({ user: liker._id, post: post._id, createdAt: ts });
      } catch (err) {
        if (err.code !== 11000) throw err;
        continue;
      }
      if (!liker._id.equals(post.user)) {
        await Notification.create({
          user: post.user,
          actor: liker._id,
          type: 'like',
          post: post._id,
          read: Math.random() < 0.6,
          createdAt: ts,
        });
      }
    }
  }

  console.log('Creating follow edges…');
  for (const [followerName, followingNames] of SEED_FOLLOWS) {
    const follower = byName.get(followerName);
    for (const name of followingNames) {
      const following = byName.get(name);
      if (!follower || !following || follower._id.equals(following._id)) continue;
      const ts = dayAgo(2 + Math.random() * 4);
      try {
        await Follow.create({ follower: follower._id, following: following._id, createdAt: ts });
      } catch (err) {
        if (err.code !== 11000) throw err;
        continue;
      }
      await Notification.create({
        user: following._id,
        actor: follower._id,
        type: 'follow',
        read: Math.random() < 0.7,
        createdAt: ts,
      });
    }
  }

  const counts = await Promise.all([
    User.countDocuments(),
    Post.countDocuments(),
    Comment.countDocuments(),
    Like.countDocuments(),
    Follow.countDocuments(),
    Notification.countDocuments(),
  ]);

  console.log('\n✓ Seed complete\n');
  console.log(`  Users         ${counts[0]}`);
  console.log(`  Posts         ${counts[1]}`);
  console.log(`  Comments      ${counts[2]}`);
  console.log(`  Likes         ${counts[3]}`);
  console.log(`  Follows       ${counts[4]}`);
  console.log(`  Notifications ${counts[5]}`);
  console.log('\nLog in with any of these accounts:');
  console.log(`  Password: ${SEED_PASSWORD}`);
  for (const u of SEED_USERS) console.log(`  · ${u.email}`);
  console.log('');

  await mongoose.disconnect();
}

seed().catch((err) => {
  console.error('Seed failed:', err);
  process.exit(1);
});
