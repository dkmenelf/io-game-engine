// src/classes/QuadTree.js

class Rectangle {
    constructor(x, y, w, h) {
        this.x = x; // Merkez X
        this.y = y; // Merkez Y
        this.w = w; // Genişlik (merkezden kenara)
        this.h = h; // Yükseklik (merkezden kenara)
    }

    // Bir nokta bu dikdörtgenin içinde mi?
    contains(point) {
        return (point.x >= this.x - this.w &&
                point.x <= this.x + this.w &&
                point.y >= this.y - this.h &&
                point.y <= this.y + this.h);
    }

    // İki dikdörtgen kesişiyor mu? (Arama alanı için)
    intersects(range) {
        return !(range.x - range.w > this.x + this.w ||
                 range.x + range.w < this.x - this.w ||
                 range.y - range.h > this.y + this.h ||
                 range.y + range.h < this.y - this.h);
    }
}

class QuadTree {
    constructor(boundary, capacity) {
        this.boundary = boundary; // Sınırlar (Rectangle)
        this.capacity = capacity; // Bir kare kaç nokta tutabilir? (Dolarsa bölünür)
        this.points = [];         // İçindeki yemler
        this.divided = false;     // Bölündü mü?
    }

    // Ağaca yeni bir nokta (yem) ekle
    insert(point) {
        if (!this.boundary.contains(point)) {
            return false;
        }

        // Kapasite dolmadıysa ekle
        if (this.points.length < this.capacity) {
            this.points.push(point);
            return true;
        }

        // Kapasite dolduysa, 4'e böl (eğer bölünmediyse)
        if (!this.divided) {
            this.subdivide();
        }

        // Alt parçalara eklemeyi dene
        return (this.northeast.insert(point) ||
                this.northwest.insert(point) ||
                this.southeast.insert(point) ||
                this.southwest.insert(point));
    }

    subdivide() {
        let x = this.boundary.x;
        let y = this.boundary.y;
        let w = this.boundary.w / 2;
        let h = this.boundary.h / 2;

        let ne = new Rectangle(x + w, y - h, w, h);
        this.northeast = new QuadTree(ne, this.capacity);

        let nw = new Rectangle(x - w, y - h, w, h);
        this.northwest = new QuadTree(nw, this.capacity);

        let se = new Rectangle(x + w, y + h, w, h);
        this.southeast = new QuadTree(se, this.capacity);

        let sw = new Rectangle(x - w, y + h, w, h);
        this.southwest = new QuadTree(sw, this.capacity);

        this.divided = true;
    }

    // Belirli bir alandaki noktaları getir
    query(range, found) {
        if (!found) {
            found = [];
        }

        // Alan bu parçayla kesişmiyorsa hiç bakma
        if (!this.boundary.intersects(range)) {
            return found;
        }

        // Bu parçadaki noktaları kontrol et
        for (let p of this.points) {
            if (range.contains(p)) {
                found.push(p);
            }
        }

        // Eğer bölündüyse çocuklarına da sor
        if (this.divided) {
            this.northwest.query(range, found);
            this.northeast.query(range, found);
            this.southwest.query(range, found);
            this.southeast.query(range, found);
        }

        return found;
    }
}

module.exports = { QuadTree, Rectangle };