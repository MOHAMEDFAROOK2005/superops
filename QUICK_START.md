# ⚡ Quick Start Guide

Get the system running in 5 minutes!

## 🚀 One-Command Start (Windows)

```bash
start-all.bat
```

This will open 3 terminal windows and start all services automatically.

## 📋 Manual Start

### Step 1: Install Dependencies (First Time Only)

```bash
# Backend
cd backend
npm install

# AI Service
cd ../ai-service
pip install -r requirements.txt

# Frontend
cd ../frontend
npm install
```

### Step 2: Start Services

**Terminal 1 - AI Service:**
```bash
cd ai-service
python main.py
```
Wait for: `✅ AI models loaded successfully`

**Terminal 2 - Backend:**
```bash
cd backend
npm start
```
Wait for: `🚀 Server running on http://localhost:5000`

**Terminal 3 - Frontend:**
```bash
cd frontend
npm start
```
Browser opens automatically at `http://localhost:3000`

## ✅ Verify It's Working

1. Visit http://localhost:3000
2. Submit a test ticket:
   - Name: "Test User"
   - Email: "test@example.com"
   - Description: "How do I reset my password?"
3. You should see an AI response within 3 seconds!

## 🎯 Quick Test

### Test Ticket Examples

**Auto-resolvable:**
```
How do I change my email address?
Where can I find the user manual?
How do I reset my password?
```

**Needs User Input:**
```
I'm having an issue with something
My account isn't working properly
I need help but I'm not sure what's wrong
```

**Critical:**
```
The entire system is down!
Security breach detected!
All users are locked out!
```

## 🔧 Troubleshooting

### AI Service won't start?
```bash
pip install --upgrade transformers torch
```

### Backend connection error?
Check if AI service is running on port 8000:
```bash
curl http://localhost:8000/health
```

### Frontend not loading?
Clear browser cache and restart:
```bash
cd frontend
npm start
```

### Port already in use?
Change ports in `.env` files:
- `backend/.env` → PORT=5001
- `ai-service/.env` → PORT=8001
- `frontend/.env` → REACT_APP_API_URL=http://localhost:5001/api

## 📊 Access Points

| Service | URL | Description |
|---------|-----|-------------|
| Frontend | http://localhost:3000 | User interface |
| Admin Dashboard | http://localhost:3000/admin | Admin panel |
| Backend API | http://localhost:5000 | REST API |
| AI Service | http://localhost:8000 | AI microservice |
| API Docs | http://localhost:8000/docs | Interactive API docs |

## 🎮 Quick Actions

### Submit a Ticket
1. Go to http://localhost:3000
2. Fill in the form
3. Click "Submit Ticket"

### View All Tickets
1. Click "Admin Dashboard"
2. See all tickets with AI analysis

### Edit AI Response
1. In Admin Dashboard
2. Click "Edit Response" on any ticket
3. Modify the text
4. Click "Save Changes"

### Approve a Ticket
1. In Admin Dashboard
2. Click "Approve" button
3. Status changes to "Approved"

### Test API Directly
```bash
cd backend
node test-api.js
```

## 📦 Project Structure

```
superops/
├── backend/          # Node.js API (Port 5000)
├── ai-service/       # Python AI (Port 8000)
├── frontend/         # React UI (Port 3000)
├── README.md         # Full documentation
├── SETUP.md          # Detailed setup guide
├── DEMO.md           # Hackathon demo script
└── start-all.bat     # Windows startup script
```

## 🎯 Next Steps

1. ✅ Get it running (you're here!)
2. 📖 Read [SETUP.md](SETUP.md) for detailed setup
3. 🎬 Read [DEMO.md](DEMO.md) for demo preparation
4. 🏗️ Read [ARCHITECTURE.md](ARCHITECTURE.md) for technical details
5. 🚀 Start building!

## 💡 Pro Tips

- Keep all 3 terminal windows visible during demo
- Test everything 30 minutes before presenting
- Have sample tickets ready to copy-paste
- Clear the database before demo for clean slate:
  ```bash
  cd backend
  rm tickets.db
  ```

## 🆘 Need Help?

Check the full documentation:
- [README.md](README.md) - Complete overview
- [SETUP.md](SETUP.md) - Detailed setup instructions
- [DEMO.md](DEMO.md) - Demo preparation guide
- [ARCHITECTURE.md](ARCHITECTURE.md) - Technical architecture

---

**Happy Hacking! 🚀**
