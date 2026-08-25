# Ft_Transcendence

## Technical Stack

### Backend

- **Language:** PHP 8.3
- **Framework:** Laravel 13.18
- **Authentication:** Laravel built-in authentication
- **Testing:** PHPUnit
- **Database:** MySQL 8+
- **ORM:** Eloquent ORM
- **Dependency Manager:** Composer
- **Local server:** PHP Artisan Serve

### Frontend

- **Language:** TypeScript
- **Framework/Library:** React 19
- **Build Tool:** Vite
- **Styling:** Tailwind 4 CSS
- **Frontend Bridge:** Inertia.js

### Game Development

- **Game Framework:** Phaser
- **Rendering:** HTML5 Canvas / WebGL
- **Integration:** Phaser will be mounted inside React components.

### Database

- **Database Engine:** MySQL
- **Local Docker Port:** `3305`
- **Internal MySQL Port:** `3306`
- **Database Name:** `transcendence`

### Development Tools

- **Docker:** Used for MySQL container
- **HeidiSQL:** Used to inspect and manage the MySQL database
- **Git:** Version control
- **GitHub:** Repository hosting
- **Composer:** PHP package manager
- **NPM:** JavaScript package manager
- **Vite:** Frontend development server and asset bundler

## Restore After Deleting node_modules

If you cleaned or deleted `node_modules`, use these steps to run the current project parts.

### 0) Stop old servers before restarting

If a command says a port is already in use, an old dev server is still running. Stop those terminals first, or find the process with:

```bash
ss -ltnp | grep -E ':(5173|8080|8081|3000)\b'
```

### 1) Frontend app (React + Vite)

```bash
cd frontend
npm ci
npm run dev
```

- This is the app shown on `http://localhost:5173`.

### 2) Game module client (Phaser + Vite)

```bash
cd game_module
npm ci
npm run dev
```

- This starts the game client used by the Play page.
- It tries to run on `http://localhost:8080`.
- If `8080` is already in use, Vite may move to `8081` automatically.

### 3) Match frontend game port

If the game client prints a different port than `8080`, update `frontend/.env`:

```bash
VITE_GAME_PORT=8081
```

Use the exact port shown by the game client, then restart the frontend server.

### 4) Game module server (online match server)

```bash
cd game_module
npm run server
```

- Needed for the regular (online) game mode.
- Keep this running in a separate terminal from `npm run dev` in `game_module`.

### Current Local Environment

```txt
PHP: 8.3
Laravel: 13.18
Database: MySQL
Frontend: React + TypeScript
CSS: Tailwind CSS
Testing: PHPUnit
Game engine: Phaser
```

### Usefull Commands

If you want to check if the ports are already in use, you can run the following command:

```bash
ss -ltnp | grep -E ':(5173|8080|8081|3000)\b' || true
```

If you want to close those port or kill the process, you can run the following command:

```bash
kill -9 $(ss -ltnp | grep -E ':(5173|8080|8081|3000)\b' | awk '{print $7}' | cut -d, -f2) || true
```	
