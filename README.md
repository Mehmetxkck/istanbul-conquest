
<div align="center">

# ⚔️ ISTANBUL CONQUEST — 1453 LIVE

### Real-Time Interactive TikTok LIVE Strategy Game

An interactive siege simulation where viewers become
soldiers, command armies, and conquer Constantinople
through real-time TikTok LIVE interactions.

![Version](https://img.shields.io/badge/version-1.0.0-gold)
![JavaScript](https://img.shields.io/badge/JavaScript-F7DF1E?logo=javascript&logoColor=black)
![Phaser](https://img.shields.io/badge/Phaser-3-blue)
![Python](https://img.shields.io/badge/Python-3776AB?logo=python&logoColor=white)
![FastAPI](https://img.shields.io/badge/FastAPI-009688?logo=fastapi&logoColor=white)
![SQLite](https://img.shields.io/badge/SQLite-003B57?logo=sqlite&logoColor=white)
![WebSocket](https://img.shields.io/badge/WebSocket-Real--Time-orange)
![Status](https://img.shields.io/badge/status-MVP-success)

<img src="docs/screenshots/battle.png" width="340" alt="Battle gameplay">

</div>

---

## 📖 Overview

**Istanbul Conquest — 1453 LIVE** is a real-time,
audience-driven strategy game inspired by the historical
conquest of Constantinople in 1453.

Unlike traditional strategy games, the audience controls
the battlefield through TikTok LIVE comments, likes,
and virtual gifts.

Every viewer can join the Ottoman army, recruit soldiers,
support the siege, and compete for the title of
**Fatih Sultan Mehmet**.

The project combines game development, backend engineering,
real-time communication, database management, and
interactive live-streaming technologies.

---

## 🎮 Gameplay Screenshots

<div align="center">

<table>
  <tr>
    <td align="center">
      <img src="docs/screenshots/battle.png" width="280">
      <br>
      <b>Real-Time Battlefield</b>
    </td>
    <td align="center">
      <img src="docs/screenshots/sultan.png" width="280">
      <br>
      <b>Sultan Coronation System</b>
    </td>
  </tr>
  <tr>
    <td align="center">
      <img src="docs/screenshots/victory.png" width="280">
      <br>
      <b>Victory & Round Management</b>
    </td>
    <td align="center">
      <img src="docs/screenshots/live.png" width="280">
      <br>
      <b>Live Broadcast Interface</b>
    </td>
  </tr>
</table>

</div>

---

## ✨ Key Features

### Interactive Gameplay

- Real-time TikTok LIVE integration
- Comment-based army recruitment
- Like-based archer recruitment
- Gift-triggered military actions
- Personalized soldier usernames
- Dynamic army formations
- Automatic soldier replacement
- Configurable visual unit limits

### Siege & Combat

- Animated infantry and cavalry
- Ranged and melee combat
- Cannon projectiles
- Progressive fortress destruction
- Dynamic difficulty scaling
- Particle effects
- Automatic victory detection
- Continuous conquest rounds

### Sultan & Leadership

- Real-time supporter leaderboard
- Dynamic Sultan selection
- Golden armor and animated crown
- Coronation animations
- Leader change announcements
- Victory statistics
- Persistent supporter rankings

### Backend & Streaming

- FastAPI REST API
- WebSocket communication
- Automatic WebSocket reconnection
- Event processing queue
- SQLite database integration
- Persistent event statistics
- Procedural sound effects
- OBS-compatible vertical broadcast mode

---

## 🎁 Audience Interactions

| Interaction | In-Game Action |
|:---|:---|
| Comment `KATIL` or `JOIN` | Recruit 1 Janissary |
| 10 Likes | Recruit 1 Archer |
| Rose | Recruit 5 Janissaries |
| Perfume | Recruit 5 Cavalry Units |
| Donut | Cannon Attack |
| Lion | Heavy Cannon Attack |
| TikTok Universe | Powerful Cannon Attack |
| Highest Coin Contribution | Become Fatih Sultan Mehmet |

Gift mappings are configurable and may be adjusted
to match supported TikTok LIVE gifts.

---

## 🏗️ System Architecture

```mermaid
flowchart TD

    A[TikTok LIVE Audience] --> B[TikTokLive Client]

    B --> C[FastAPI Backend]

    C --> D[(SQLite Database)]

    C --> E[WebSocket Server]

    E --> F[Event Processing Queue]

    F --> G[Phaser Game Engine]

    G --> H[Army System]
    G --> I[Combat System]
    G --> J[Leadership System]
    G --> K[Siege System]

    H --> L[Battlefield]
    I --> L
    J --> L
    K --> L

    L --> M[OBS Studio]

    M --> N[TikTok LIVE Broadcast]

    G -->|Conquest Results| E
```

The backend receives and stores incoming audience events,
then broadcasts them to the Phaser game through WebSocket.

The game processes these events in real time and converts
them into battlefield actions.

---

## 🛠️ Technology Stack

| Technology | Purpose |
|:---|:---|
| JavaScript | Game logic |
| Phaser 3 | 2D game engine |
| Vite | Frontend development and build |
| Python | Backend development |
| FastAPI | REST API and WebSocket server |
| Uvicorn | ASGI server |
| SQLite | Persistent data storage |
| TikTokLive | LIVE event integration |
| HTTPX | Asynchronous HTTP communication |
| Web Audio API | Procedural sound effects |
| OBS Studio | Live broadcasting |
| Git & GitHub | Version control |

---

## 📂 Project Structure

```text
istanbul-conquest/
│
├── backend/
│   ├── main.py
│   ├── database.py
│   ├── tiktok_client.py
│   └── requirements.txt
│
├── src/
│   ├── assets/
│   ├── config/
│   │   ├── GameConfig.js
│   │   └── GiftConfig.js
│   │
│   ├── entities/
│   │   ├── Soldier.js
│   │   ├── Sultan.js
│   │   ├── Cannon.js
│   │   └── BattleFlag.js
│   │
│   ├── scenes/
│   │   └── BattleScene.js
│   │
│   ├── systems/
│   │   ├── ArmySystem.js
│   │   ├── CombatSystem.js
│   │   ├── EffectsSystem.js
│   │   ├── GiftSystem.js
│   │   ├── LikeSystem.js
│   │   ├── Leaderboard.js
│   │   ├── Isometric.js
│   │   ├── SiegeSystem.js
│   │   ├── RoundSystem.js
│   │   ├── LiveConnection.js
│   │   ├── SoundSystem.js
│   │   └── BroadcastMode.js
│   │
│   ├── world/
│   │   ├── Fortress.js
│   │   └── Terrain.js
│   │
│   ├── main.js
│   └── style.css
│
├── docs/
│   └── screenshots/
│
├── index.html
├── package.json
├── .gitignore
└── README.md
```

---

## 🚀 Getting Started

### Prerequisites

- Node.js
- npm
- Python 3.10+
- Git
- OBS Studio (optional)

### 1. Clone the Repository

```bash
git clone https://github.com/Mehmetxkck/istanbul-conquest.git

cd istanbul-conquest
```

### 2. Install Frontend Dependencies

```bash
npm install
```

### 3. Set Up the Backend

```bash
cd backend

python3 -m venv venv

source venv/bin/activate

pip install -r requirements.txt
```

### 4. Start the Backend

```bash
uvicorn main:app --host 127.0.0.1 --port 8000
```

### 5. Start the Game

Open a new terminal:

```bash
npm run dev
```

Open the game in your browser:

```text
http://localhost:5173
```

### 6. Connect TikTok LIVE

Open another terminal:

```bash
cd backend

source venv/bin/activate

TIKTOK_USERNAME="your_username" python tiktok_client.py
```

The specified TikTok account must be broadcasting LIVE.

---

## 📡 API Reference

| Method | Endpoint | Description |
|:---|:---|:---|
| GET | `/health` | Backend health status |
| GET | `/stats` | Persistent statistics |
| GET | `/leaderboard` | All-time supporter rankings |
| POST | `/event` | Submit a game event |
| WS | `/ws` | Real-time game communication |

Interactive API documentation:

```text
http://localhost:8000/docs
```

### Example: Recruit a Soldier

```bash
curl -X POST http://127.0.0.1:8000/event \
-H "Content-Type: application/json" \
-d '{"type":"join","username":"Player1453"}'
```

### Example: Send a Gift

```bash
curl -X POST http://127.0.0.1:8000/event \
-H "Content-Type: application/json" \
-d '{"type":"gift","username":"Player1453","gift_id":"rose","count":5}'
```

### Example: Send Likes

```bash
curl -X POST http://127.0.0.1:8000/event \
-H "Content-Type: application/json" \
-d '{"type":"like","username":"Player1453","count":100}'
```

---

## 📺 Live Broadcast Mode

The game includes a dedicated vertical interface
designed for TikTok LIVE streaming.

```text
http://localhost:5173/?live=1
```

### Recommended OBS Settings

| Setting | Value |
|:---|:---|
| Aspect Ratio | 9:16 |
| Canvas Resolution | 1080 × 1920 |
| Output Resolution | 720 × 1280 |
| Frame Rate | 30 FPS |
| Video Bitrate | 3500 Kbps |
| Audio Bitrate | 128 Kbps |

Add the broadcast URL as a Browser Source in OBS.

TikTok streaming access depends on account eligibility.

---

## ⚙️ Performance Design

The game separates logical army size from rendered units
to reduce unnecessary rendering overhead.

| Unit | Maximum Visible Models |
|:---|---:|
| Janissary | 60 |
| Archer | 36 |
| Cavalry | 12 |
| Total | 108 |

Additional soldiers are represented through grouped units
and dynamic model replacement.

Other performance-oriented features include:

- Batched event processing
- Particle count limits
- Audio playback throttling
- Bounded conquest history
- WebSocket reconnection
- Modular game systems

---

## 🗄️ Database

SQLite stores persistent information about:

- Player usernames
- Audience events
- Gift contributions
- Total likes
- Conquest results
- Fastest conquest
- All-time supporter statistics

The database is automatically initialized
when the backend starts.

---

## 🧪 Development & Testing

The development interface includes manual controls
for testing game events without a TikTok LIVE broadcast.

Available browser console commands:

```javascript
siegeTest.join("Player1453");

siegeTest.gift("rose", "Player1453");

siegeTest.likes(100, "Player1453");

siegeTest.damage(10000);

siegeTest.stats();
```

Create a production build:

```bash
npm run build
```

---

## 🗺️ Development Roadmap

### Version 1.0 — MVP

- [x] Core game engine
- [x] Interactive army recruitment
- [x] Combat and siege mechanics
- [x] Fortress destruction
- [x] Sultan leadership system
- [x] Automatic conquest rounds
- [x] FastAPI backend
- [x] WebSocket communication
- [x] TikTok LIVE integration
- [x] SQLite persistence
- [x] Sound effects
- [x] Live broadcast interface

### Version 2.0 — Visual & Technical Improvements

- [ ] High-quality historical character sprites
- [ ] Enhanced fortress graphics
- [ ] Cinematic battle effects
- [ ] Advanced siege weapons
- [ ] Additional military units
- [ ] Persistent event replay
- [ ] Reliable event acknowledgements
- [ ] Duplicate conquest prevention
- [ ] Automated integration tests
- [ ] Docker deployment
- [ ] Advanced analytics dashboard

---

## ⚠️ Project Limitations

This project uses an unofficial TikTok LIVE client.
Its functionality may be affected by changes to
TikTok services.

The current MVP is intended for local execution.

Gift mappings are configurable and may not reflect
current TikTok gift prices.

Persistent event replay and exactly-once delivery
are not yet implemented.

---

## 👨‍💻 Developer

**Mehmet Koçak**

Software Engineering Student

Interested in Backend Engineering, Real-Time Systems,
Game Development, and Cloud Security.

[![GitHub](https://img.shields.io/badge/GitHub-Mehmetxkck-181717?logo=github)](https://github.com/Mehmetxkck)

---

<div align="center">

### ⚔️ Every Viewer. One Army. One Conquest.

**ISTANBUL CONQUEST — 1453 LIVE**

Built with JavaScript, Phaser, Python and FastAPI.

⭐ Star this repository if you find the project interesting!

</div>
