const express = require('express');
const cors = require('cors');
const dotenv = require('dotenv');
dotenv.config();
const usersRouter = require('./routes/users');
const pollsRouter = require('./routes/polls');

const app = express();
app.use(cors());
app.use(express.json());

app.get('/', (req, res) => res.json({ ok: true, message: 'Realtime Poll Backend' }));

app.use('/api/users', usersRouter);
app.use('/api/polls', pollsRouter);

// error handler
app.use((err, req, res, next) => {
  console.error(err);
  res.status(500).json({ error: err.message || 'Internal error' });
});

module.exports = app;
