Neo Universe Signal (unofficial, non-commercial fan site)

Run on a computer
1. Install Node.js 18 or newer.
2. Get an API key from Google AI Studio (free tier; do not turn on billing). Free-tier chats may be used by Google to improve its products.
3. Mac/Linux:  GEMINI_API_KEY=yourkey npm start
   Windows PowerShell:  $env:GEMINI_API_KEY="yourkey"; npm start
4. Open http://localhost:3000

Put it online
Upload this folder to a host that runs Node.js. Start command: npm start.
Add GEMINI_API_KEY in the host's secret or environment settings.
Never put the key in index.html or in a public code repository.

DAILY_LIMIT in server.js caps replies per day (resets if the server restarts).
Free-tier limits also apply.
