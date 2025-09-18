const http = require('http');
const app = require('./app');
const server = http.createServer(app);
const { Server } = require('socket.io');
const io = new Server(server, { cors: { origin: '*' }});

// attach io to app locals so routes can access it
app.locals.io = io;

io.on('connection', (socket) => {
  console.log('socket connected', socket.id);
  socket.on('joinPoll', (pollId) => {
    const room = `poll:${pollId}`;
    socket.join(room);
    console.log(socket.id, 'joined', room);
  });
  socket.on('leavePoll', (pollId) => {
    const room = `poll:${pollId}`;
    socket.leave(room);
    console.log(socket.id, 'left', room);
  });
  socket.on('disconnect', () => {
    // handle disconnect
  });
});

const PORT = process.env.PORT || 4000;
server.listen(PORT, () => {
  console.log(`Server listening on port ${PORT}`);
});
