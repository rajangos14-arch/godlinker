const express = require('express');
const path = require('path');
const { v4: uuidv4 } = require('uuid');

const app = express();
app.use(express.json());
app.use(express.static(__dirname));

const links = {}; // id -> { clicked, token }

app.post('/api/generate-link', (req, res) => {
  const id = uuidv4().slice(0, 8);
  const token = uuidv4().slice(0, 6).toUpperCase();
  links[id] = { clicked: false, token };
  const url = `${req.protocol}://${req.get('host')}/go/${id}`;
  res.json({ url, id });
});

app.get('/go/:id', (req, res) => {
  const link = links[req.params.id];
  if (link) link.clicked = true;
  res.send('Спасибо! Можете вернуться на сайт.');
});

app.post('/api/link-status', (req, res) => {
  const link = links[req.body.id];
  if (!link) return res.json({ clicked: false });
  res.json({ clicked: link.clicked, token: link.token });
});

app.get('*', (req, res) => res.sendFile(path.join(__dirname, 'index.html')));

const PORT = process.env.PORT || 3000;
app.listen(PORT, () => console.log('Сервер запущен на порту ' + PORT));