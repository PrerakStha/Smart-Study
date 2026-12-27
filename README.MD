# Smart Study

Upload PDF or TXT notes and get a summary, quiz and flashcards. Track your scores and weak topics.

## Built with
- Frontend: React, Vite, Tailwind CSS
- Backend: Node.js, Express, MongoDB
- AI: Google Gemini

## Setup

Create `api/.env`:

    MONGO_URI=your_mongodb_link
    JWT_SECRET=any_long_random_text
    GEMINI_API_KEY=your_gemini_key

Start the backend:

    cd api
    npm install
    npm run dev

Start the frontend in a second terminal:

    cd client
    npm install
    npm run dev

Open http://localhost:5173

## Tests
Run `npm test` inside `api` or `client`.
