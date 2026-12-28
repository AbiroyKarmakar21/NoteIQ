# Quiz maker

## How it works
- app/page.js: the three screens (start, quiz, results). Scoring happens in the browser.
- app/api/quiz/route.js: the backend. It checks the input, sends your notes or PDF to Gemini with instructions, and gets questions back as JSON. Your API key stays here, on the server.
- app/globals.css: the look. app/layout.js: the page wrapper.

## Run it in VS Code
1. Install Node.js (LTS) and VS Code.
2. Unzip, then File > Open Folder > quiz-maker.
3. Get a free key at https://aistudio.google.com
4. Copy .env.example to a new file named .env.local and paste your key in it.
5. Terminal > New Terminal, then run: npm install
6. Run: npm run dev  and open http://localhost:3000

## Put it online with Vercel
1. Create a GitHub account. In VS Code, open Source Control and choose "Publish to GitHub". .env.local is ignored, so your key is not uploaded.
2. Sign in at https://vercel.com with GitHub, choose Add New > Project, and import quiz-maker.
3. Under Environment Variables add GEMINI_API_KEY (and GEMINI_MODEL if you want).
4. Click Deploy. Share the vercel.app link it gives you.

Later changes: commit and sync in VS Code, and Vercel redeploys.

## Good to know
- On the free tier Google may use what you send to improve its products. Don't upload private material.
- Everyone using your link shares your free limit.
- AI can make mistakes, so check doubtful answers against your notes.
