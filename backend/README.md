# AI-Powered Support Assistant

A full-stack AI-powered support assistant built with React.js, Node.js, SQLite, and Groq LLM. Users can chat with an AI assistant that answers questions based on provided product documentation, maintains session-wise context, and stores all conversations in SQLite.

---

## Tech Stack
- **Frontend:** React.js
- **Backend:** Node.js + Express
- **Database:** SQLite (better-sqlite3)
- **LLM:** Groq API (llama-3.3-70b-versatile)

---

## Setup Steps

### Prerequisites
- Node.js installed
- Groq API key (get it free from console.groq.com)

### 1. Clone the Repository
```
git clone https://github.com/your-username/ai-powered-support-assistant.git
cd ai-powered-support-assistant
```

### 2. Backend Setup
```
cd backend
npm install
```

Create a `.env` file in the backend folder:
```
PORT=5000
GROQ_API_KEY=your_groq_api_key_here
```

Start the backend server:
```
node server.js
```

Backend will run on: http://localhost:5000

### 3. Frontend Setup
Open a new terminal:
```
cd frontend
npm install
npm start
```

Frontend will run on: http://localhost:3000

---

## API Docs

### A. Chat Endpoint
**POST** `/api/chat`

Request Body:
```
{
  "sessionId": "abc123",
  "message": "What is the refund policy?"
}
```

Response:
```
{
  "reply": "Refunds are allowed within 7 days of purchase. To request a refund, go to Account > Orders > Select Order > Request Refund.",
  "tokensUsed": 123
}
```

---

### B. Fetch Conversation
**GET** `/api/conversations/:sessionId`

Returns all messages for a session in chronological order.

Response:
```
[
  { "role": "user", "content": "What is the refund policy?", "created_at": "2024-01-01 10:00:00" },
  { "role": "assistant", "content": "Refunds are allowed within 7 days.", "created_at": "2024-01-01 10:00:01" }
]
```

---

### C. List Sessions
**GET** `/api/sessions`

Returns list of all sessions with timestamps.

Response:
```
[
  { "id": "abc123", "created_at": "2024-01-01 10:00:00", "updated_at": "2024-01-01 10:05:00" }
]
```

---

## Database Schema

### sessions table
| Column | Type | Description |
|--------|------|-------------|
| id | TEXT | Unique session ID (UUID) |
| created_at | DATETIME | When session was created |
| updated_at | DATETIME | When session was last active |

### messages table
| Column | Type | Description |
|--------|------|-------------|
| id | INTEGER | Auto increment primary key |
| session_id | TEXT | Foreign key to sessions table |
| role | TEXT | "user" or "assistant" |
| content | TEXT | The message text |
| created_at | DATETIME | When message was sent |

---

## Project Structure
```
ai-powered-support-assistant/
├── backend/
│   ├── routes/
│   │   └── chat.js        # API route handlers
│   ├── db.js              # SQLite database setup
│   ├── docs.json          # Product documentation (knowledge base)
│   ├── server.js          # Express server entry point
│   ├── .env               # Environment variables (not committed)
│   └── .env.example       # Example environment variables
├── frontend/
│   ├── src/
│   │   ├── App.js         # Main React component
│   │   └── App.css        # Styles
└── README.md
```

---

## How It Works
1. User opens the app and a unique sessionId is generated and stored in localStorage
2. User types a message and clicks Send
3. Frontend sends the message and sessionId to the backend
4. Backend fetches the last 10 messages from SQLite for context
5. Backend constructs a prompt with docs + chat history + user message
6. Groq LLM generates a response based only on the docs
7. Response is saved to SQLite and returned to the frontend
8. If the question is not in the docs, the assistant replies "Sorry, I don't have information about that."

---

## Assumptions
- Groq free tier is used for LLM (llama-3.3-70b-versatile model)
- The assistant strictly answers only from docs.json content
- Last 10 messages (5 pairs) are used as conversation context from SQLite
- Rate limiting is set to 30 requests per minute per IP
- Sessions are identified by UUID stored in browser localStorage
- New Chat button generates a new sessionId and clears the chat screen
- SQLite database file (support.db) is auto-created on first run

---

## Features Implemented
- Chat UI with message bubbles and timestamps
- Loading state while AI is generating response
- Session management with localStorage
- New Chat button to start fresh session
- Conversation history loaded on page refresh
- Document-based answering (no hallucination)
- Rate limiting per IP address
- Error handling for missing fields, LLM failures, and DB errors
- All conversations stored in SQLite database