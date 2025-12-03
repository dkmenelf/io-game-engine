#  High-Performance Multiplayer IO Game Engine

A real-time, authoritative game server built with **Node.js** and **Socket.io**. This project implements a scalable **Agar.io-style** multiplayer engine, featuring custom physics, PvP mechanics, and spatial partitioning algorithms for performance optimization.

##  Key Features

* **Authoritative Server Architecture:** All game logic (movement, collision, scoring) is calculated on the server to prevent cheating (client-side prediction hacks).
* **Spatial Partitioning (QuadTree):** Implemented a custom **QuadTree** data structure to optimize collision detection.
    * *Performance Boost:* Reduced complexity from **O(N²)** to **O(N log N)**, allowing the server to handle 500+ concurrent entities without lag.
* **Real-Time Synchronization:** Uses **Socket.io** with 60 FPS server tick rate for smooth state propagation.
* **PvP Mechanics:** Mass-based consumption logic (bigger players eat smaller ones) and respawn system.
* **Live Leaderboard:** Real-time sorting and broadcasting of top players.

##  Tech Stack

* **Backend:** Node.js, Express
* **Communication:** Socket.io (WebSockets/Polling)
* **Frontend:** HTML5 Canvas (Rendering), Vanilla JS
* **Algorithms:** QuadTree, AABB Collision Detection

##  Architecture Overview

The system runs on a strict **Game Loop** (Heartbeat):
1.  **Input Handling:** Server receives input vectors from clients.
2.  **Physics Update:** Positions are updated based on velocity and mass.
3.  **Collision Check:** The QuadTree is rebuilt every frame to query nearby entities efficiently.
4.  **State Broadcast:** The compressed game state is emitted to all connected clients.

##  Installation & Setup

1.  **Clone the repository**
    ```bash
    git clone [https://github.com/KULLANICI_ADIN/io-game-engine.git](https://github.com/KULLANICI_ADIN/io-game-engine.git)
    cd io-game-engine
    ```

2.  **Install Dependencies**
    ```bash
    npm install
    ```

3.  **Run the Server**
    ```bash
    npm start
    ```
    *Open `http://localhost:3000` in multiple browser tabs to test multiplayer.*

## Optimization Detail: Why QuadTree?

Without optimization, checking collisions between 100 players and 1000 food items requires **100,000 checks per frame**.
With **QuadTree**, we only check entities within a specific range, reducing checks to ~2,000 per frame.