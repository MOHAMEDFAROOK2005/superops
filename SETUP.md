# 🚀 Setup Guide - Ticket Auto-Responder

Step-by-step guide to get the system running for your hackathon demo.

## ⏱️ Quick Setup (5 minutes)

### Step 1: Install Backend
```bash
cd backend
npm install
```

### Step 2: Install AI Service
```bash
cd ai-service
pip install -r requirements.txt
```
⚠️ **Note**: First run will download AI models (~500MB). This may take 5-10 minutes.

### Step 3: Install Frontend
```bash
cd frontend
npm install
```

### Step 4: Start Services

Open **3 separate terminals**:

**Terminal 1 - AI Service** (Start this first!)
```bash
cd ai-service
python main.py
```
Wait for: `✅ AI models loaded successfully`

**Terminal 2 - Backend**
```bash
cd backend
npm start
```
Wait for: `🚀 Server running on http://localhost:5000`

**Terminal 3 - Frontend**
```bash
cd frontend
npm start
```
Browser will open automatically at `http://localhost:3000`

## ✅ Verify Setup

1. **Check AI Service**: Visit http://localhost:8000/health
   - Should see: `{"status": "healthy", "classifier_ready": true, "generator_ready": true}`

2. **Check Backend**: Visit http://localhost:5000/health
   - Should see: `{"status": "ok", "message": "Ticket Auto-Responder API is running"}`

3. **Check Frontend**: Visit http://localhost:3000
   - Should see the ticket submission form

## 🧪 Test the System

### Test 1: Submit a Simple Ticket
1. Go to http://localhost:3000
2. Fill in:
   - Name: "John Doe"
   - Email: "john@test.com"
   - Description: "How do I reset my password?"
3. Click Submit
4. Should see: ✅ Category: AUTO_RESOLVABLE with AI response

### Test 2: View Admin Dashboard
1. Click "Admin Dashboard" in navigation
2. Should see your ticket with AI analysis
3. Try clicking "Edit Response" and "Approve"

### Test 3: Critical Ticket
1. Go back to "Submit Ticket"
2. Submit: "The entire system is down! No one can log in!"
3. Should see: 🚨 Category: CRITICAL

## 🎯 Demo Preparation

### Before Your Demo

1. **Clear old data** (optional):
```bash
cd backend
rm tickets.db
```

2. **Prepare sample tickets**:
   - Auto-resolvable: "How do I change my email address?"
   - Needs input: "I'm having trouble with something"
   - Critical: "Security breach detected in user database!"

3. **Test all features**:
   - ✅ Submit ticket
   - ✅ View in admin dashboard
   - ✅ Edit AI response
   - ✅ Approve ticket
   - ✅ Escalate ticket
   - ✅ Re-analyze ticket

### During Demo

1. **Start with architecture** (2 min)
   - Show 3-tier system
   - Explain AI models

2. **Live ticket submission** (3 min)
   - Submit ticket in real-time
   - Show instant AI classification
   - Display generated response

3. **Admin workflow** (3 min)
   - Open admin dashboard
   - Show statistics
   - Edit a response
   - Approve/escalate tickets

4. **Highlight AI** (2 min)
   - Show different categories
   - Explain classification logic
   - Demo re-analysis feature

## 🐛 Common Issues

### Issue: AI Service fails to start
**Solution**: 
```bash
pip install --upgrade transformers torch
```

### Issue: "AI service unavailable"
**Cause**: AI service not running or still loading models
**Solution**: 
- Wait for models to load (check Terminal 1)
- Ensure port 8000 is not in use

### Issue: Frontend can't connect to backend
**Solution**:
```bash
# Check backend is running
curl http://localhost:5000/health

# If not, restart backend
cd backend
npm start
```

### Issue: Database errors
**Solution**:
```bash
cd backend
rm tickets.db
npm start
```
Database will be recreated automatically.

### Issue: Port already in use
**Solution**:
```bash
# Windows
netstat -ano | findstr :5000
taskkill /PID <PID> /F

# Change port in .env files if needed
```

## 🔧 Advanced Configuration

### Use GPU for AI (if available)
Models will automatically use GPU if CUDA is available.

### Change Ports
Edit `.env` files in each directory:
- Backend: `PORT=5000`
- AI Service: `PORT=8000`
- Frontend: `REACT_APP_API_URL=http://localhost:5000/api`

### Use PostgreSQL instead of SQLite
1. Install `pg` package in backend
2. Update `database.js` to use PostgreSQL
3. Set `DATABASE_URL` in `.env`

## 📊 Performance Tips

### Speed up AI inference
- Use smaller batch sizes
- Enable GPU if available
- Cache common responses

### Optimize for demo
- Pre-load AI models before demo
- Have sample tickets ready
- Test internet connection (for model downloads)

## 🎬 Demo Script

```
1. "Welcome to our AI-Powered Ticket Auto-Responder"
2. [Show architecture diagram]
3. "Let me submit a ticket..." [Live demo]
4. "Watch as AI classifies it in real-time..."
5. [Show AI response]
6. "Now let's see the admin view..."
7. [Open dashboard, show stats]
8. "Admins can review, edit, and approve responses"
9. [Demo edit and approve]
10. "This reduces support team workload by 60%"
```

## ✨ Pro Tips

1. **Keep terminals visible** during demo to show real-time logs
2. **Prepare backup tickets** in case of network issues
3. **Have screenshots** ready as fallback
4. **Test everything** 30 minutes before demo
5. **Clear browser cache** before demo

## 🎓 Learning Resources

- [Hugging Face Transformers](https://huggingface.co/docs/transformers)
- [FastAPI Documentation](https://fastapi.tiangolo.com/)
- [React Documentation](https://react.dev/)
- [TailwindCSS](https://tailwindcss.com/)

---

**You're all set! Good luck with your hackathon! 🚀**
