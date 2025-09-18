const express = require('express');
const router = express.Router();
const prisma = require('../prismaClient');

// create poll with options
// body: { question, options: ["opt1","opt2"], creatorId }
router.post('/', async (req, res, next) => {
  try {
    const { question, options, creatorId, isPublished } = req.body;
    if (!question || !Array.isArray(options) || options.length === 0 || !creatorId) {
      return res.status(400).json({ error: 'question, options[], creatorId required' });
    }
    const poll = await prisma.poll.create({
      data: {
        question,
        isPublished: !!isPublished,
        creator: { connect: { id: creatorId }},
        options: { create: options.map(text => ({ text })) }
      },
      include: { options: true }
    });
    res.json(poll);
  } catch (err) {
    next(err);
  }
});

// get poll with options and vote counts
router.get('/:id', async (req, res, next) => {
  try {
    const pollId = req.params.id;
    const poll = await prisma.poll.findUnique({
      where: { id: pollId },
      include: { options: true }
    });
    if (!poll) return res.status(404).json({ error: 'poll not found' });

    // compute counts
    const counts = await Promise.all(poll.options.map(async (opt) => {
      const cnt = await prisma.vote.count({ where: { optionId: opt.id }});
      return { optionId: opt.id, text: opt.text, count: cnt };
    }));

    res.json({ ...poll, counts });
  } catch (err) {
    next(err);
  }
});

// vote: POST /api/polls/:id/vote with { userId, optionId }
router.post('/:id/vote', async (req, res, next) => {
  try {
    const pollId = req.params.id;
    const { userId, optionId } = req.body;
    if (!userId || !optionId) return res.status(400).json({ error: 'userId and optionId required' });

    // ensure option belongs to poll
    const option = await prisma.pollOption.findUnique({ where: { id: optionId }});
    if (!option || option.pollId !== pollId) return res.status(400).json({ error: 'option does not belong to poll' });

    // create vote (unique constraint prevents duplicate same user-option)
    const vote = await prisma.vote.create({
      data: { user: { connect: { id: userId }}, option: { connect: { id: optionId }}}
    });

    // compute updated counts for the poll
    const options = await prisma.pollOption.findMany({ where: { pollId }});
    const counts = await Promise.all(options.map(async (opt) => {
      const cnt = await prisma.vote.count({ where: { optionId: opt.id }});
      return { optionId: opt.id, text: opt.text, count: cnt };
    }));

    // broadcast via socket.io to room poll:<pollId>
    try {
      const io = req.app.locals.io;
      if (io) {
        io.to(`poll:${pollId}`).emit('vote:update', { pollId, counts });
      }
    } catch (e) {
      console.error('socket emit error', e);
    }

    res.json({ ok: true, voteId: vote.id, counts });
  } catch (err) {
    // handle unique constraint duplicate vote attempt
    if (err.code === 'P2002' || err.meta?.target?.includes('userId_optionId')) {
      return res.status(409).json({ error: 'duplicate vote' });
    }
    next(err);
  }
});

module.exports = router;
