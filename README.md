# AI-Powered Smart Study Hub

This is a full-stack web application that allows users to upload PDFs and interact with them using various AI-powered tools, including a chatbot, summarizer, quiz generator, and flashcard generator.

## Features

- **Google Authentication:** Securely sign in with your Google account.
- **PDF Chatbot:** Ask questions about your uploaded PDF and get answers from the content.
- **PDF Summarizer:** Generate concise summaries of your PDF documents.
- **Quiz Generator:** Create multiple-choice quizzes based on the PDF content.
- **Flashcard Generator:** Automatically create flashcards from key points in the PDF.

## Technology Stack

- **Frontend:** HTML, CSS, JavaScript
- **Backend:** Python (Flask)
- **AI Integration:** Groq API (for LLM-powered features)

## Run locally

Use Python 3.10+ and a Groq API key. From the repository root in PowerShell, run

```powershell
cd backend
python -m venv .venv
.\.venv\Scripts\python.exe -m pip install -r requirements.txt
Copy-Item .env.example .env
```

Set GROQ_API_KEY in backend/.env. Keep this file private. The default model is openai/gpt-oss-20b. Choose an available chat model with GROQ_MODEL if needed.

Choose one sign-in method.

- For a local trial, set LOCAL_DEMO=1 and select **Try local demo**. Anyone with access to the local browser can use the configured API quota. Keep this off on hosted servers and behind proxies.
- For Google sign-in, leave LOCAL_DEMO=0. Create a web OAuth client with the exact redirect URI http://localhost:5000/auth/google/callback and set GOOGLE_CLIENT_ID and GOOGLE_CLIENT_SECRET. Set FLASK_SECRET_KEY to a private random value for a stable key across restarts.

Start the backend from the same terminal.

```powershell
.\.venv\Scripts\python.exe app.py
```

In a second terminal at the repository root, start the frontend.

```powershell
python -m http.server 3000 --bind 127.0.0.1 --directory frontend
```

Open http://localhost:3000 and sign in. Select PDF Chatbot, choose a text PDF, click Upload, then enter a question and click Ask. To check the answer, try a PDF containing a unique code and ask for that code. Sign out to clear the session.

Chat sends the question and the first 12,000 characters of extracted text to Groq. Use non-sensitive test documents. Scanned PDFs require OCR first. The active backend uses direct text prompts. The separate experimental pdf_processor.py is unused and its optional dependencies are excluded.
