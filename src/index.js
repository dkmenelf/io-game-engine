// src/index.js
const express = require('express');
const http = require('http');
const { Server } = require('socket.io');
const Game = require('./classes/Game');

const app = express();
const server = http.createServer(app);
const io = new Server(server);

// HTML dosyasını sunmak için public klasörünü aç
app.use(express.static('public'));

// Oyun motorunu başlat
const game = new Game();

io.on('connection', (socket) => {
    console.log(`Yeni Savaşçı Katıldı: ${socket.id}`);
    
    // 1. Oyuncuyu oyuna ekle
    game.addPlayer(socket.id);

    // 2. Oyuncudan gelen hareket komutlarını dinle
    socket.on('input', (input) => {
        game.handleInput(socket.id, input);
    });

    // 3. Oyuncu çıkarsa sil
    socket.on('disconnect', () => {
        console.log(`Savaşçı Ayrıldı: ${socket.id}`);
        game.removePlayer(socket.id);
    });
});

// BROADCAST LOOP (Yayın Döngüsü)
// Backend hesapladığı her şeyi saniyede 60 kez tüm oyunculara postalar.
setInterval(() => {
    io.emit('gameState', game.getState());
}, 1000 / 60);

const PORT = 3000;
server.listen(PORT, () => {
    console.log(`🎮 Oyun Sunucusu Hazır: http://localhost:${PORT}`);
});