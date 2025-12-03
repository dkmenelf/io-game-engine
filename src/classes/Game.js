const { QuadTree, Rectangle } = require('./QuadTree');

const Player = require('./Player');

class Game {
    constructor() {
        this.players = {};
        this.food = []; 
        this.CANVAS_WIDTH = 800;
        this.CANVAS_HEIGHT = 600;

        for (let i = 0; i < 50; i++) {
            this.spawnFood();
        }

        setInterval(() => {
            this.update();
        }, 1000 / 60);
    }

    spawnFood() {
        this.food.push({
            x: Math.floor(Math.random() * this.CANVAS_WIDTH),
            y: Math.floor(Math.random() * this.CANVAS_HEIGHT),
            id: Math.random().toString(36).substr(2, 9), 
            radius: 5 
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
        
        let boundary = new Rectangle(this.CANVAS_WIDTH / 2, this.CANVAS_HEIGHT / 2, this.CANVAS_WIDTH / 2, this.CANVAS_HEIGHT / 2);
        let qTree = new QuadTree(boundary, 4); 

        for (let f of this.food) {
            qTree.insert(f);
        }

        for (let playerId in this.players) {
            const player = this.players[playerId];

            
            let range = new Rectangle(player.x, player.y, player.radius * 2, player.radius * 2);
            
            let nearbyFood = qTree.query(range);

            for (let f of nearbyFood) {
               
                const dx = player.x - f.x;
                const dy = player.y - f.y;
                const distance = Math.sqrt(dx * dx + dy * dy);

                if (distance < player.radius + f.radius) {

                    const index = this.food.indexOf(f);
                    if (index > -1) {
                        this.food.splice(index, 1);
                        player.score += 1;
                        player.radius += 0.5;
                        this.spawnFood();
                    }

            for (let otherId in this.players) {
                if (playerId === otherId) continue; 

                const otherPlayer = this.players[otherId];
                
                const dx = player.x - otherPlayer.x;
                const dy = player.y - otherPlayer.y;
                const distance = Math.sqrt(dx * dx + dy * dy);

                
                if (distance < player.radius && player.radius > otherPlayer.radius * 1.2) {

                    player.score += Math.floor(otherPlayer.score / 2) + 10;
                    player.radius += otherPlayer.radius * 0.2;
                    otherPlayer.reset();
                }
            }
                }
            }
        }
    }
getLeaderboard() {

        const playerArray = Object.values(this.players);
        
        playerArray.sort((a, b) => b.score - a.score);

        return playerArray.slice(0, 5).map(p => ({ 
            id: p.id, 
            score: p.score 
        }));
    }
    getState() {
        return {
            players: this.players,
            food: this.food, 
            leaderboard: this.getLeaderboard(),
            timestamp: Date.now()
        };
    }
}

module.exports = Game;