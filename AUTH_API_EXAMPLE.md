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


API connections between game Module matches ´- frontend - backend 

So the flow is:

match ends in the game server
game server creates result object
game client receives it
game client does window.parent.postMessage(...)
React frontend receives that browser message
2. How the frontend receives the last match
The frontend listens for that posted message in LastMatch.js.

That file does 2 things:

listens for "match-result" messages coming from the game iframe
normalizes/saves the last match in runtime storage
So the match flow becomes:

game sends raw result
frontend receives it in LastMatch.js
frontend converts it into the format you want using normalizeMatchResult.js
frontend saves that result into browser storage
3. Where that “localStorage” is
This is very important:

localStorage is not a file in your project
It is browser storage, attached to the site origin.

So it is not saved in:

LastMatch.json
MatchHistory.json
Those JSON files are just static files inside your source code.

The real runtime storage is in the browser
The keys you are using now are stored in the browser under:

last-match-result
match-history
That storage is managed in matchStorage.js.

Where to see it
Open browser devtools and go to:

Application
Local Storage
select your frontend origin
Then you should see keys like:

last-match-result
match-history
You can also inspect it in the console:


4. Why LastMatch.json stays empty
Because a normal browser frontend cannot rewrite source files at runtime.

So this file:

LastMatch.json
is loaded at build/runtime as a static asset/seed, but the browser cannot say:

“now I finished a match, go edit that JSON file on disk”

That would require:

backend file writing, or
a dev script outside the browser, or
a Node server writing to disk
So the correct runtime place is localStorage, not a JSON file in src.

5. How the last match is sent to the backend
Once the frontend receives the match result, PlayPage.jsx calls SendMatch.js.

That file:

normalizes the raw match result
saves it locally as the last match
sends it with POST /api/match-history
refreshes the match history from the backend afterward
So the flow is:

game ends
frontend gets match result
frontend stores last-match-result
frontend POSTs the match to backend
backend should save it
frontend requests /api/match-history again
6. How match history is loaded on Profile
The Profile page loads history in ProfilePage.jsx.

That page calls MatchHistory.js.

What MatchHistory.js does
It tries to fetch from backend:

GET /api/match-history
Then it accepts several possible response shapes:

raw array
{ matches: [...] }
{ data: [...] }
{ matchHistory: [...] }
{ match_history: [...] }
If backend returns valid matches:

it stores them in browser localStorage under match-history
it returns them to the Profile page
If backend fails:

it tries cached local history
if no cached history exists, it falls back to FakeMatches.js
7. How the Profile page renders the history
The UI renderer is MatchHistory.jsx.

That component reads fields like:

date
mode
map
duration
result
and renders the table.

So the final display flow is:

ProfilePage.jsx gets matches
passes them into MatchHistory.jsx
table shows all matches
8. Current end-to-end flow, step by step
Here is the full chain in order:

*** Match end flow***
user plays a match inside iframe
game server creates result in ServerSimulation.ts
result is sent to player in MatchManager.ts
game client forwards result to parent with postMessage(...) in MatchResultBridge.ts
frontend receives it in LastMatch.js
frontend normalizes it using normalizeMatchResult.js
frontend stores it in browser localStorage through matchStorage.js
frontend sends it to backend with SendMatch.js
backend should save it
frontend re-fetches /api/match-history
new history is cached locally
ProfilePage.jsx renders it through MatchHistory.jsx
*** Match end flow complete ***

9. Why it may still not work
If it is still failing, the problem is usually in one of these 3 places:

Case 1: last match stays empty
Then the issue is before backend.

That means likely:

game is not posting the "match-result" message, or
frontend origin check is rejecting it in LastMatch.js
Case 2: last match exists, but backend history stays empty
Then the issue is:

the POST in SendMatch.js is failing, or
backend accepts the request but does not save it, or
backend saves it but returns history in an unexpected structure
Case 3: backend payload has matches, but UI table is empty
Then the issue is in:

response parsing in MatchHistory.js, or
field names not matching what MatchHistory.jsx expects
10. What the debug panel is showing you
On the Profile page, the debug panel now helps you identify where the chain breaks:

Last match (runtime)
Shows what is currently stored in localStorage as:

last-match-result
If this is empty:

the game → frontend bridge failed
Cached history (runtime)
Shows what frontend currently has stored as:

match-history
If this is empty:

frontend did not refresh/store history correctly
Backend history payload
Shows raw response from:

GET /api/match-history
If this is empty or wrong:

the backend is the problem
11. The practical difference between JSON files and localStorage
Static JSON files in your repo
Examples:

LastMatch.json
MatchHistory.json
These are:

versioned source files
loaded when app builds/runs
not writable from browser runtime
localStorage
This is:

browser-side persistent key/value storage
writable at runtime
per browser + per origin
survives page refreshes
So for live app data:

use backend and localStorage
not files in src



12. If you want the exact “API map”
Game module → Frontend
message bridge via browser postMessage
game sender: MatchResultBridge.ts
frontend receiver: LastMatch.js
Frontend → Backend
profile fetch: ProfilePage.jsx
history fetch: MatchHistory.js
match save: SendMatch.js
Frontend local runtime storage
storage helpers: matchStorage.js





***TO DO !***

Correct architecture
The browser is the bridge.

So the real architecture is:

game module creates match result
frontend receives it
frontend stores it temporarily in localStorage
frontend sends it to backend API
backend stores it permanently in DB
So localStorage is only a temporary client-side cache, not the real source of truth.

How backend should work
1. Expose a POST endpoint
Example idea:

POST /api/match-history
The frontend sends the last match JSON there.

The request body would contain fields like:

matchId
start
endedAt
mode
map
duration
result
players
self
gameResult
2. Backend validates the payload
Backend should check things like:

user is authenticated
payload is JSON
required fields exist
players is an array
result is one of win/loss/draw
match belongs to the authenticated user
types are correct
This is where the backend protects itself from bad or fake data.

3. Backend stores the match in database
Usually you would save it into tables like:

matches
match_players
For example:

matches
id
match_id
user_id or owner_id
mode
map
started_at
ended_at
duration_ms
result
raw_payload_json
match_players
id
match_id
user_id
username
hero
kills
deaths
team
won
is_self
The backend can either:

store just the normalized fields
or also store the full raw JSON payload for debugging/history
Best practice is often:

structured columns for querying
raw JSON column for audit/debug
4. Backend returns success
After saving, backend responds with something like:


Then the frontend knows the save worked.

5. Backend exposes a GET endpoint
Example:

GET /api/match-history
This endpoint should:

identify the logged-in user
query their matches from DB
return them in a frontend-friendly format
Example response:


What role localStorage should have
localStorage should be only:

a temporary cache
a fallback if backend save fails
a debugging aid
maybe a quick offline history
But the permanent history should live in the backend database.

So the hierarchy should be:

database = real source of truth
backend API = access to source of truth
frontend state/localStorage = temporary cache
If you want backend to “use localStorage data”
The only valid way is:

frontend reads:

frontend parses it
frontend sends it in fetch(...)
backend receives it
So the backend does not pull from localStorage.
The frontend pushes localStorage data to the backend.

In your current app flow
It should conceptually be:

game ends
frontend receives match result
frontend saves it in localStorage
frontend immediately sends same JSON to backend
backend saves it in DB
frontend fetches /api/match-history
backend returns all saved matches
frontend renders them
If save to backend fails
Then frontend can still keep the match in localStorage.

Later you could implement:

retry pending match uploads
queue unsent matches
sync when user revisits profile/play page
That is a good use of localStorage.

For example:

last-match-result = latest match
pending-match-results = unsent matches queue
match-history = cached history from backend
Important design decision
If you trust the game server more than the browser, the strongest design is:

game server sends match result directly to backend/database
frontend only reads history from backend
That is cleaner and safer because:

backend doesn’t rely on browser to report results
users can’t easily tamper with match payload before saving
history exists even if frontend closes
But with your current setup, the simpler approach is:

frontend relays the match result to backend
Short answer
So, step by step:

backend cannot directly read localStorage
frontend must send the stored match JSON to backend through an API
backend validates and stores it in DB
frontend later reads match history back from backend