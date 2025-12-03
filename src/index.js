
const express = require('express');
const http = require('http');
const { Server } = require('socket.io');
const Game = require('./classes/Game');

const app = express();
const server = http.createServer(app);
const io = new Server(server);

app.use(express.static('public'));


const game = new Game();

io.on('connection', (socket) => {
    console.log(`Yeni Savaşçı Katıldı: ${socket.id}`);
    
    game.addPlayer(socket.id);
    socket.on('input', (input) => {
        game.handleInput(socket.id, input);
    });

    socket.on('disconnect', () => {
        console.log(`Savaşçı Ayrıldı: ${socket.id}`);
        game.removePlayer(socket.id);
    });
});


setInterval(() => {
    io.emit('gameState', game.getState());
}, 1000 / 60);

const PORT = 3000;
server.listen(PORT, () => {
    console.log(`🎮 Oyun Sunucusu Hazır: http://localhost:${PORT}`);
});