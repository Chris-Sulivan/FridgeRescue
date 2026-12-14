# Deploying FridgeRescue to Render

One Render **Web Service** runs everything: Express serves the API under `/api` and the built React app for every other URL.

## Settings on Render
| Field | Value |
|---|---|
| Repository | Chris-Sulivan/FridgeRescue |
| Branch | `main` (the branch you deploy from) |
| Root Directory | *(leave empty)* |
| Runtime | Node |
| Build Command | `npm run build` |
| Start Command | `npm start` |
| Instance Type | Free |

## Environment variables (Render → Environment)
| Key | Value |
|---|---|
| `MONGO_URI` | the Atlas connection string (same as `server/.env`) |
| `JWT_SECRET` | the same secret as `server/.env` |
| `NODE_VERSION` | `22` |

Never commit `.env`. Render sets `PORT` by itself; the server already reads `process.env.PORT`.

## MongoDB Atlas
Atlas → Network Access → add `0.0.0.0/0` (Render's free tier has no fixed IP), otherwise the server cannot connect.

## Check it works
1. Open the Render URL → the landing page loads.
2. Register, log in, add / edit / delete a food item.
3. Open `<url>/banana` → the 404 page (React), and `<url>/api/banana` → `{"message":"Not found"}`.

## CI/CD demo (Part B 2f)
1. Screenshot the live site.
2. `git checkout -b feature/cicd-demo`, change some visible text (e.g. the landing page tagline), commit, push.
3. Open a PR into `main` and merge it. Render auto-deploys on every push to `main` (Auto-Deploy: Yes).
4. Wait for the deploy to finish, refresh the live URL, screenshot again (before / after).

## Locally, the same way Render runs it
```
npm run build     # from the repo root
npm start         # http://localhost:5000
```
