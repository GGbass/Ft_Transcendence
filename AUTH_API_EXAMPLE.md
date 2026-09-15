# Auth API Example

This file shows the exact API shape the current frontend expects for register and login.

## Frontend Contract

The React app calls these endpoints against the backend origin from [frontend/.env](frontend/.env):

- `POST /api/register`
- `POST /api/login`
- `POST /api/logout`
- `GET /api/profile`

Current frontend base URL:

```env
VITE_BACKEND_ORIGIN=http://localhost:8000
```

That means the browser sends requests like:

- `http://localhost:8000/api/register`
- `http://localhost:8000/api/login`

## Request Payloads

### Register

Sent by [frontend/src/pages/Register/RegisterPage.jsx](frontend/src/pages/Register/RegisterPage.jsx):

```json
{
  "username": "gonzo",
  "email": "gonzo@example.com",
  "password": "secret123"
}
```

### Login

Sent by [frontend/src/api/auth.js](frontend/src/api/auth.js) and also directly by [frontend/src/pages/Login/LoginPage.jsx](frontend/src/pages/Login/LoginPage.jsx):

```json
{
  "email": "gonzo@example.com",
  "password": "secret123"
}
```

## Response Shape

The frontend does not require a large response body for login or register.
What matters is:

- success must return an HTTP `2xx` status
- failure should return a non-`2xx` status with a JSON body like `{ "message": "..." }`
- `GET /api/profile` must return the authenticated user as JSON

Recommended profile response:

```json
{
  "id": 1,
  "username": "gonzo",
  "email": "gonzo@example.com"
}
```

## Important Note About Auth

The shared auth client in [frontend/src/api/auth.js](frontend/src/api/auth.js) uses `credentials: "include"`.
That means the cleanest backend setup is cookie-based auth:

- backend logs the user in
- backend sets the session cookie
- browser sends that cookie again on `GET /api/profile`

If your teammate uses Laravel, this is the simplest match for the current frontend.

If the backend is on a different origin than the frontend, they also need CORS configured to allow:

- origin `http://localhost:5173`
- credentials/cookies
- methods `GET`, `POST`, `OPTIONS`
- header `Content-Type`

## Laravel Example

Example file your teammate can copy into a Laravel project.

### routes/api.php

```php
<?php

use App\Http\Controllers\Api\AuthController;
use Illuminate\Support\Facades\Route;

Route::post('/register', [AuthController::class, 'register']);
Route::post('/login', [AuthController::class, 'login']);
Route::post('/logout', [AuthController::class, 'logout']);
Route::get('/profile', [AuthController::class, 'profile']);
```

### app/Http/Controllers/Api/AuthController.php

```php
<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use App\Models\User;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Auth;
use Illuminate\Support\Facades\Hash;
use Illuminate\Validation\ValidationException;

class AuthController extends Controller
{
    public function register(Request $request): JsonResponse
    {
        $data = $request->validate([
            'username' => ['required', 'string', 'max:255', 'unique:users,username'],
            'email' => ['required', 'email', 'max:255', 'unique:users,email'],
            'password' => ['required', 'string', 'min:8'],
        ]);

        $user = User::create([
            'name' => $data['username'],
            'username' => $data['username'],
            'email' => $data['email'],
            'password' => Hash::make($data['password']),
        ]);

        Auth::login($user);
        $request->session()->regenerate();

        return response()->json([
            'message' => 'Registered successfully',
            'user' => [
                'id' => $user->id,
                'username' => $user->username,
                'email' => $user->email,
            ],
        ], 201);
    }

    public function login(Request $request): JsonResponse
    {
        $credentials = $request->validate([
            'email' => ['required', 'email'],
            'password' => ['required', 'string'],
        ]);

        if (!Auth::attempt($credentials)) {
            throw ValidationException::withMessages([
                'email' => ['Invalid credentials.'],
            ]);
        }

        $request->session()->regenerate();

        return response()->json([
            'message' => 'Logged in successfully',
        ]);
    }

    public function logout(Request $request): JsonResponse
    {
        Auth::logout();
        $request->session()->invalidate();
        $request->session()->regenerateToken();

        return response()->json([
            'message' => 'Logged out successfully',
        ]);
    }

    public function profile(Request $request): JsonResponse
    {
        $user = $request->user();

        if (!$user) {
            return response()->json([
                'message' => 'Unauthenticated',
            ], 401);
        }

        return response()->json([
            'id' => $user->id,
            'username' => $user->username ?? $user->name,
            'email' => $user->email,
        ]);
    }
}
```

## What Your Teammate Should Do

1. Create the four routes exactly as listed above.
2. Accept JSON bodies with the same field names the frontend already sends.
3. Return JSON on both success and failure.
4. Use cookie/session auth if possible, because the shared frontend auth flow already expects it.
5. Enable CORS with credentials for `http://localhost:5173`.
6. Make sure `GET /api/profile` returns the logged-in user, because the frontend uses that to confirm login state.

## Quick Test With curl

```bash
curl -i -X POST http://localhost:8000/api/register \
  -H 'Content-Type: application/json' \
  -d '{"username":"gonzo","email":"gonzo@example.com","password":"secret123"}'
```

```bash
curl -i -X POST http://localhost:8000/api/login \
  -H 'Content-Type: application/json' \
  -d '{"email":"gonzo@example.com","password":"secret123"}'
```

If you want, the next step is to make the frontend use one shared auth client everywhere so login, register, logout, and profile all follow the same cookie behavior.
