const { QuadTree, Rectangle } = require('./QuadTree');

const Player = require('./Player');

class Game {
    constructor() {
        this.players = {};
        this.food = []; // Yemleri tutacak dizi
        this.CANVAS_WIDTH = 800;
        this.CANVAS_HEIGHT = 600;

        // Başlangıçta 50 tane yem oluştur
        for (let i = 0; i < 50; i++) {
            this.spawnFood();
        }

        setInterval(() => {
            this.update();
        }, 1000 / 60);
    }

    // Rastgele konuma yem atar
    spawnFood() {
        this.food.push({
            x: Math.floor(Math.random() * this.CANVAS_WIDTH),
            y: Math.floor(Math.random() * this.CANVAS_HEIGHT),
            id: Math.random().toString(36).substr(2, 9), // Rastgele ID
            radius: 5 // Yem boyutu
        });
    }

    addPlayer(id) {
        const x = Math.floor(Math.random() * this.CANVAS_WIDTH);
        const y = Math.floor(Math.random() * this.CANVAS_HEIGHT);
        this.players[id] = new Player(id, x, y);
    }

    removePlayer(id) {
        delete this.players[id];
    }

    handleInput(id, input) {
        if (this.players[id]) {
            this.players[id].move(input);
        }
    }

update() {
        // 1. QUADTREE OLUŞTUR
        // Harita boyutunda (800x600) bir alan tanımla.
        // Rectangle(MerkezX, MerkezY, Genişlik/2, Yükseklik/2) alır.
        let boundary = new Rectangle(this.CANVAS_WIDTH / 2, this.CANVAS_HEIGHT / 2, this.CANVAS_WIDTH / 2, this.CANVAS_HEIGHT / 2);
        let qTree = new QuadTree(boundary, 4); // Her kare max 4 yem tutsun, yoksa bölünsün

        // 2. TÜM YEMLERİ AĞACA EKLE
        for (let f of this.food) {
            qTree.insert(f);
        }

        // 3. OYUNCULAR İÇİN KONTROL ET
        for (let playerId in this.players) {
            const player = this.players[playerId];

            // Oyuncunun etrafındaki arama alanı (Kendi yarıçapının 2 katı kadar bir kare)
            let range = new Rectangle(player.x, player.y, player.radius * 2, player.radius * 2);
            
            // Sadece bu alandaki yemleri getir! (Performans sırrı burada)
            let nearbyFood = qTree.query(range);

            for (let f of nearbyFood) {
                // Klasik mesafe kontrolü (Sadece yakındakiler için yapılır)
                const dx = player.x - f.x;
                const dy = player.y - f.y;
                const distance = Math.sqrt(dx * dx + dy * dy);

                if (distance < player.radius + f.radius) {
                    // Yemi bul ve ana diziden sil
                    // Not: QuadTree'den gelen 'f' referans olduğu için, 
                    // ana dizideki (this.food) indeksini bulup silmeliyiz.
                    const index = this.food.indexOf(f);
                    if (index > -1) {
                        this.food.splice(index, 1);
                        player.score += 1;
                        player.radius += 0.5;
                        this.spawnFood();
                    }
                    // ... (Yem kontrol kodları yukarıda kaldı) ...

            // 4. PVP KONTROLÜ (OYUNCU OYUNCUYU YER)
            // Not: Bunu QuadTree ile de yapabiliriz ama şimdilik döngü ile yapalım
            // çünkü oyuncu sayısı yem sayısı kadar çok değil.
            
            for (let otherId in this.players) {
                if (playerId === otherId) continue; // Kendini yeme :)

                const otherPlayer = this.players[otherId];
                
                const dx = player.x - otherPlayer.x;
                const dy = player.y - otherPlayer.y;
                const distance = Math.sqrt(dx * dx + dy * dy);

                // Kural: Mesafe < Büyük yarıçap VE Biri diğerinden %20 büyükse
                if (distance < player.radius && player.radius > otherPlayer.radius * 1.2) {
                    // PLAYER, OTHER_PLAYER'I YEDİ!
                    
                    // Büyüme (Rakibin kütlesinin yarısını al)
                    player.score += Math.floor(otherPlayer.score / 2) + 10;
                    player.radius += otherPlayer.radius * 0.2;

                    // Rakibi sıfırla (Respawn)
                    otherPlayer.reset();
                }
            }
                }
            }
        }
    }
getLeaderboard() {
        // 1. Oyuncuları diziye çevir
        const playerArray = Object.values(this.players);
        
        // 2. Puana göre tersten sırala (Çoktan aza)
        playerArray.sort((a, b) => b.score - a.score);

        // 3. İlk 5'i al ve sadece gerekli veriyi döndür (Hafifletilmiş veri)
        return playerArray.slice(0, 5).map(p => ({ 
            id: p.id, 
            score: p.score 
        }));
    }
    getState() {
        return {
            players: this.players,
            food: this.food, 
            leaderboard: this.getLeaderboard(),// Frontend artık yemleri de bilmeli
            timestamp: Date.now()
        };
    }
}

module.exports = Game;