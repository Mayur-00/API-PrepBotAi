# PrepBotAI API
 
A Node.js REST API that turns a PDF into multiple choice questions using Google Gemini. Question sets are saved for each user, can be searched and attempted, and can be exported as PDF. Usage is limited by a subscription plan, with Razorpay for payments.
 
## Features
 
- Register, log in, log out and delete an account (JWT stored in cookies)
- Generate 10 MCQs from a text based PDF at easy, medium or hard level
- List, view, search and delete saved question sets
- Record attempts and view usage statistics
- Export a question set as PDF
- Free plan with monthly limits, and Razorpay order and payment verification
- Rate limiting, input validation, common error handling and logging
## Tech stack
 
Node.js, Express 5, MongoDB with Mongoose, Google Gemini, pdf-parse, markdown-pdf, Razorpay, Joi, Winston, Docker Compose.
 
## Run with Docker (recommended)
 
You need Docker with Docker Compose. MongoDB runs in its own container, so you do not install it yourself.
 
**1. Clone the repository**
 
```sh
git clone https://github.com/Mayur-00/API-PrepBotAi.git
cd API-PrepBotAi
```
 
**2. Create the `.env` file**
 
```sh
cp .env.sample .env
```
 
On Windows PowerShell or Command Prompt, use `copy .env.sample .env`.
 
Open `.env` and replace the placeholder values (see [Environment variables](#environment-variables)).
 
**3. Build and start**
 
```sh
docker compose up --build
```
 
**4. Check that it is running**
 
Open http://localhost:5000/api/v1/health/check
 
Compose sets `PORT` to `5000` and `DB_URI` to the MongoDB container, replacing the values in `.env`. The Free plan is added automatically by `mongo-init.js` when the database is created for the first time.
 
**Stop the application**
 
```sh
docker compose down
```
 
To also delete all stored data and start fresh:
 
```sh
docker compose down -v
```
 
## Run without Docker
 
You need Node.js 22, npm and a MongoDB server (local or Atlas).
 
1. Install the packages
```sh
npm install
```
 
2. Create `.env` as described above and set `DB_URI`, for example `mongodb://127.0.0.1:27017`. Do not add a database name or a trailing slash. The application uses the database `prepBotAi`.
3. Add the Free plan once (needs `mongosh`). Registration does not work without it.
```sh
mongosh "mongodb://127.0.0.1:27017" mongo-init.js
```
 
4. Start the server
```sh
npm run dev     # restarts on file changes
npm start       # normal start
```
 
The server listens on the `PORT` from `.env`, or `8080` if it is not set.
 
## Environment variables
 
Write each line as `NAME=value`.
 
| Variable | Meaning |
|---|---|
| `NODE_ENV` | Use `development` for local use over HTTP |
| `PORT` | Server port without Docker (Compose uses 5000) |
| `DB_URI` | MongoDB address without database name (set by Compose) |
| `CORS_ORIGIN` | Address of the front end allowed to call the API, for example `http://localhost:3000` |
| `ACCESS_KEY` | Long random secret for access tokens |
| `ACCESS_KEY_EXPIRY` | Access token lifetime, for example `2d` |
| `REFRESH_TOKEN_KEY` | A different long random secret for refresh tokens |
| `REFRESH_TOKEN_KEY_EXPIRY` | Refresh token lifetime, for example `10d` |
| `GEMINI_API_KEY` | API key from Google AI Studio |
| `MODEL_NAME` | Name of a Gemini model available to your key |
| `RAZORPAY_KEY_ID` | Razorpay test key id (must not be empty) |
| `RAZORPAY_KEY_SECRET` | Razorpay test key secret (must not be empty) |
 
Never commit your `.env` file.
 
## Using the API
 
Base URL with Docker: `http://localhost:5000/api/v1`
 
Log in first. The server sets the tokens as cookies, and Postman sends them with later requests automatically.
 
1. `POST /auth/register` with JSON `{"username": "student1", "email": "student1@example.com", "password": "password123"}`
2. `POST /auth/login` with JSON `{"email": "student1@example.com", "password": "password123"}`
3. `POST /mcq/generate` as form-data with `pdfFile` (file), `title`, `subject` and `difficulty`
Usernames are 3 to 10 letters or digits. Passwords need at least 8 characters.
 
## API endpoints
 
| Method | Path | Purpose | Login needed |
|---|---|---|---|
| POST | `/auth/register` | Register | No |
| POST | `/auth/login` | Log in | No |
| POST | `/auth/logoutUser` | Log out | Yes |
| GET | `/auth/renewAccess` | Renew tokens | Yes |
| DELETE | `/auth/deleteUser` | Delete the account | Yes |
| POST | `/mcq/generate` | Generate questions from a PDF | Yes |
| GET | `/mcq/getAll?page=1&limit=10` | List question sets | Yes |
| GET | `/mcq/get?id=` | View one set | Yes |
| GET | `/mcq/search?query=&difficulty=` | Search sets (send both) | Yes |
| PUT | `/mcq/submit` | Save an attempt (`mcqId`, `score`, `timeInMs`) | Yes |
| GET | `/mcq/export?id=` | Download a set as PDF | Yes |
| DELETE | `/mcq/delete/:id` | Delete a set | Yes |
| GET | `/subscription/get-plans` | List plans | No |
| POST | `/subscription/subscribe` | Create a payment order (`planId`) | Yes |
| POST | `/subscription/verify-payment` | Verify a payment (`razorpay_order_id`, `razorpay_payment_id`, `razorpay_signature`) | Yes |
| GET | `/analytic/user` | User statistics | Yes |
| GET | `/health/check` | Health check | No |
 
## Project structure
 
```
src/
  controllers/   request handlers
  models/        Mongoose schemas
  routes/        Express routes
  services/      AI, PDF and payment logic
  middlewares/   authentication, subscription and error handling
  utils/         helpers and validators
  logger/        logging setup
```
 
## Limitations
 
- Only PDFs with selectable text are supported (no scanned pages)
- Questions are written by an AI model and should be checked before use
- Paid plans are not seeded; only the Free plan is created automatically
- Monthly usage limits are not yet reset by a scheduled job
 