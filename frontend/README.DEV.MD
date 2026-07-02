# Frontend Development Guide

This document explains how to turn this project into a split setup:

- Laravel stays as the backend API.
- React runs separately in this `frontend/` folder.
- The frontend talks to Laravel through HTTP requests.

If you want a clean separation between backend and frontend, follow the steps below in order.

## 0. What You Need First

Install these on your machine before starting:

- PHP 8.3 for the Laravel backend
- Composer 2.x
- Node.js 20+ for the frontend
- A package manager for JavaScript: `npm`, `pnpm`, or `yarn`
- Git

Check versions:

```bash
php -v
composer -V
node -v
npm -v
```

If you are using WSL, run the same commands inside WSL. That is the environment that should run the backend and frontend during development.

## 1. Understand the Current Structure

Right now the Laravel app is serving React through Inertia. That means the files in `resources/js/` are not a separate frontend yet.

Current backend files that matter:

- `routes/web.php` for web pages
- `routes/settings.php` for settings pages
- `app/Http/Controllers/` for backend logic
- `config/` for auth, session, database, and CORS configuration

Current frontend files that are still tied to Laravel:

- `resources/js/app.tsx`
- `resources/js/pages/`
- `resources/js/components/`
- `vite.config.ts`

The goal is to stop using Laravel to render the frontend UI and let React run from this `frontend/` folder instead.

## 2. Create the React Frontend App

If the `frontend/` folder is empty, initialize a new React + TypeScript app there.

From the root of the repository:

```bash
cd frontend
npm create vite@latest . -- --template react-ts
```

If you prefer `pnpm`:

```bash
cd frontend
pnpm create vite . --template react-ts
```

If the folder already exists and you want to keep the README, do not overwrite it manually. Only install the app files that Vite creates.

After scaffolding, install the dependencies:

```bash
npm install
```

or:

```bash
pnpm install
```

## 3. Add the Frontend Dependencies You Need

For a separated React frontend that talks to Laravel, install the packages you will actually use.

Typical starting set:

```bash
npm install axios react-router-dom @tanstack/react-query
```

If you want forms and validation later, you can also add:

```bash
npm install react-hook-form zod @hookform/resolvers
```

What each package is for:

- `axios` for API calls to Laravel
- `react-router-dom` for frontend routing
- `@tanstack/react-query` for server state, caching, and API loading states
- `react-hook-form` and `zod` for form handling and validation

## 4. Set Up the Frontend Project Structure

Organize the frontend folder so it is easy to scale.

Recommended structure:

```text
frontend/
	src/
		api/
		assets/
		components/
		hooks/
		layouts/
		pages/
		routes/
		styles/
		types/
		main.tsx
```

What to move or recreate from the Laravel app:

- Move reusable UI pieces from `resources/js/components/` into `frontend/src/components/`
- Recreate page screens from `resources/js/pages/` as React routes in `frontend/src/pages/`
- Recreate shared layout logic from `resources/js/layouts/` in `frontend/src/layouts/`

Do not copy Inertia-specific code into the new app. The new frontend should use normal React routing.

## 5. Configure the Backend as an API

Laravel should stop acting like the page renderer and start acting like the API server.

Create an API route file if it does not already exist:

```bash
touch routes/api.php
```

Then register endpoints there for the frontend to call.

Example:

```php
<?php

use Illuminate\Support\Facades\Route;

Route::get('/health', function () {
		return ['status' => 'ok'];
});
```

If your app has controllers, move screen data and actions into API controllers instead of returning Inertia pages.

Examples of what changes:

- `Route::inertia(...)` becomes API endpoints or controller methods returning JSON
- Laravel pages become JSON responses consumed by React
- Form submit handlers should send API requests instead of server-side redirects

## 6. Enable CORS on Laravel

Because the frontend and backend run on different ports, Laravel must allow cross-origin requests.

If `config/cors.php` is missing, publish or create it. Then allow the frontend URL.

Example configuration:

```php
return [
		'paths' => ['api/*', 'sanctum/csrf-cookie'],
		'allowed_methods' => ['*'],
		'allowed_origins' => [env('FRONTEND_URL', 'http://localhost:5173')],
		'allowed_origins_patterns' => [],
		'allowed_headers' => ['*'],
		'exposed_headers' => [],
		'max_age' => 0,
		'supports_credentials' => true,
];
```

Also add the frontend URL to `.env`:

```env
FRONTEND_URL=http://localhost:5173
```

## 7. Set Up Authentication the Right Way

If your frontend needs login/logout/session auth, use Laravel Sanctum.

Install Sanctum in the backend if it is not already configured:

```bash
composer require laravel/sanctum
php artisan sanctum:install
```

Then make sure the backend uses the correct cookie and session settings in `.env`.

Example values for local development:

```env
SESSION_DRIVER=cookie
SESSION_DOMAIN=localhost
SANCTUM_STATEFUL_DOMAINS=localhost:5173
```

If you use subdomains or a custom domain later, update those values accordingly.

If you do not need session auth, you can use token-based authentication instead. In that case, the frontend stores and sends a bearer token with each request.

## 8. Connect the Frontend to the API

Create one shared API client in the frontend so every request uses the same base URL and credentials.

Example `frontend/src/api/client.ts`:

```ts
import axios from 'axios';

export const api = axios.create({
	baseURL: import.meta.env.VITE_API_URL ?? 'http://localhost:8000',
	withCredentials: true,
});
```

Then add an environment file in the frontend:

```env
VITE_API_URL=http://localhost:8000
```

Use this client everywhere instead of calling `fetch` with hard-coded URLs in every component.

Example usage:

```ts
import { api } from '@/api/client';

const response = await api.get('/api/health');
```

## 9. Replace Inertia Pages With React Routes

Your current app uses page files in `resources/js/pages/` and Inertia navigation.

In the new frontend:

- Create React routes in `frontend/src/routes/`
- Create page components in `frontend/src/pages/`
- Replace `createInertiaApp(...)` with a normal React entry file

Example `frontend/src/main.tsx`:

```tsx
import React from 'react';
import ReactDOM from 'react-dom/client';
import { BrowserRouter } from 'react-router-dom';
import App from './App';

ReactDOM.createRoot(document.getElementById('root')!).render(
	<React.StrictMode>
		<BrowserRouter>
			<App />
		</BrowserRouter>
	</React.StrictMode>,
);
```

Then define routes in `App.tsx` with React Router instead of Inertia.

What to remove from the old frontend approach:

- `createInertiaApp` from `resources/js/app.tsx`
- Inertia layouts and page resolution logic
- `Route::inertia(...)` routes in Laravel

What to keep conceptually:

- Your UI components
- Your Tailwind styling
- Shared layout patterns
- Any form logic that can be reused

## 10. Run Both Apps in Development

You will typically run Laravel and React at the same time.

Backend:

```bash
cd /path/to/backend
php artisan serve
```

Frontend:

```bash
cd frontend
npm run dev
```

You should now have:

- Laravel backend on `http://localhost:8000`
- React frontend on `http://localhost:5173`

If you are using `pnpm`:

```bash
pnpm dev
```

## 11. Suggested Migration Order

Move the app in this order so you do not break everything at once:

1. Scaffold the new React app.
2. Add API routes to Laravel.
3. Configure CORS.
4. Add auth with Sanctum if needed.
5. Build the shared API client.
6. Move one static page first.
7. Move login and authenticated pages next.
8. Replace Inertia navigation with React Router.
9. Remove old Inertia-only code once the new frontend is stable.
10. Update deployment so backend and frontend are deployed separately.

## 12. What To Change In This Repository

If you want a true split, these are the first files and folders to revisit in the Laravel app:

- `routes/web.php` should stop serving the frontend UI
- `resources/js/app.tsx` should no longer be the main app entry for production UI
- `resources/js/pages/` should be migrated to the new frontend folder
- `vite.config.ts` should be updated or replaced depending on whether the backend still builds assets
- `config/cors.php` should allow the frontend origin
- `.env` should include `FRONTEND_URL` and `SANCTUM_STATEFUL_DOMAINS` if using cookie auth

## 13. Recommended Commands Summary

Frontend setup:

```bash
cd frontend
npm create vite@latest . -- --template react-ts
npm install
npm install axios react-router-dom @tanstack/react-query
```

Backend API setup:

```bash
composer require laravel/sanctum
php artisan sanctum:install
```

Run both apps:

```bash
php artisan serve
npm run dev
```

## 14. Final Check Before You Start Building Features

Before you begin writing pages, confirm these are true:

- The React app starts independently from Laravel.
- The Laravel backend responds on `/api/*` routes.
- CORS allows the frontend origin.
- Auth works from the frontend if you need authentication.
- Pages are routed with React Router, not Inertia.

If all of those are true, the frontend/backend split is complete enough to build features safely.
