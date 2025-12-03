class Player {
    constructor(id, x, y) {
        this.id = id;
        this.x = x;
        this.y = y;
        this.color = '#' + Math.floor(Math.random()*16777215).toString(16);
        this.score = 0;
        this.speed = 5;
        this.radius = 10; // Başlangıç boyutu
    }

    move(input) {
        // Hız, boyut arttıkça hafifçe düşmeli (Büyük olan hantallaşır)
        const currentSpeed = Math.max(2, this.speed - (this.radius * 0.05));
        
        if (input.left) this.x -= currentSpeed;
        if (input.right) this.x += currentSpeed;
        if (input.up) this.y -= currentSpeed;
        if (input.down) this.y += currentSpeed;

        // Harita sınırlarından çıkmayı engelle (Map boyutu 800x600 varsaydık)
        this.x = Math.max(this.radius, Math.min(800 - this.radius, this.x));
        this.y = Math.max(this.radius, Math.min(600 - this.radius, this.y));
    }
    reset() {
        this.x = Math.floor(Math.random() * 800);
        this.y = Math.floor(Math.random() * 600);
        this.score = 0;
        this.radius = 10;
        this.color = '#' + Math.floor(Math.random()*16777215).toString(16);
    }
}


module.exports = Player;