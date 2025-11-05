# Medical Appointment Scheduling Agent

## Overview
A **conversational AI agent** that helps patients book medical appointments.  
- Uses **mock Calendly API** (`/api/calendly/availability`, `/api/calendly/book`)  
- Natural language flow  
- Smart slot selection  
- FAQ handling  
- Auto-restart after booking  
- **No external LLM** – pure React + FastAPI

---

## Tech Stack
- **Backend**: FastAPI (Python 3.10+)  
- **Frontend**: React + Vite + Tailwind  
- **APIs**: 2 mock endpoints only  
- **State**: React hooks (`useState`, `useRef`)  
- **Parsing**: Regex + date-fns

---

## Project Structure



---

## Setup Instructions

### 1. Backend
```bash
cd backend
uvicorn main:app --reload --port 8000

cd frontend
npm install axios date-fns
npm run dev

## Conversation Flow

You: I need an appointment
Bot: What type?
You: General
Bot: When?
You: 2024-01-17
→ Shows available slots
→ Click 10:00
Bot: Send name, email, phone
You: John john@gmail.com 5551234567
Bot: Confirmed!
Bot: Is there anything else?
You: Yes → NEW BOOKING
You: Hours? → "Mon–Fri 9AM–5PM"