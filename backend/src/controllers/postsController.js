const store = require('../data/store');

const find = (id) => store.posts.find((p) => p.id === Number(id));

exports.getAll = (req, res) => res.status(200).json(store.posts);

exports.getOne = (req, res) => {
  const post = find(req.params.id);
  if (!post) return res.status(404).json({ error: 'Post not found' });
  res.status(200).json(post);
};

exports.create = (req, res) => {
  const { title, body, author } = req.body;
  if (!title || !body) {
    return res.status(400).json({ error: 'title and body are required' });
  }
  const post = { id: store.nextPostId++, title, body, author: author || 'anonymous' };
  store.posts.push(post);
  res.status(201).json(post);
};

exports.update = (req, res) => {
  const post = find(req.params.id);
  if (!post) return res.status(404).json({ error: 'Post not found' });
  const { title, body, author } = req.body;
  if (!title || !body) {
    return res.status(400).json({ error: 'title and body are required' });
  }
  Object.assign(post, { title, body, author: author || post.author });
  res.status(200).json(post);
};

exports.remove = (req, res) => {
  const index = store.posts.findIndex((p) => p.id === Number(req.params.id));
  if (index === -1) return res.status(404).json({ error: 'Post not found' });
  const [deleted] = store.posts.splice(index, 1);
  res.status(200).json(deleted);
};