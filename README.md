# 🎫 AI-Powered Ticket Auto-Responder System

A hackathon prototype that uses AI to automatically classify and respond to support tickets.

## 🎯 Features

- **AI-Powered Classification**: Automatically categorizes tickets into:
  - ✅ Auto-resolvable
  - ❓ Needs user input
  - 🚨 Critical

- **Smart Response Generation**: Uses Flan-T5 to generate contextual responses
- **Admin Dashboard**: Review, edit, approve, or escalate AI responses
- **Real-time Analysis**: Instant ticket processing with AI
- **Beautiful UI**: Modern React dashboard with TailwindCSS

## 🏗️ Architecture

```
┌─────────────────┐
│  React Frontend │ (Port 3000)
│  TailwindCSS    │
└────────┬────────┘
         │
         │ HTTP/REST
         │
┌────────▼────────┐
│  Node.js API    │ (Port 5000)
│  Express        │
│  SQLite DB      │
└────────┬────────┘
         │
         │ HTTP
         │
┌────────▼────────┐
│  Python AI      │ (Port 8000)
│  FastAPI        │
│  DistilBERT     │
│  Flan-T5-small  │
└─────────────────┘
```

## 🚀 Quick Start

### Prerequisites

- Node.js (v16+)
- Python (3.8+)
- npm or yarn

### 1. Install Backend Dependencies

```bash
cd backend
npm install
```

### 2. Install AI Service Dependencies

```bash
cd ai-service
pip install -r requirements.txt
```

### 3. Install Frontend Dependencies

```bash
cd frontend
npm install
```

### 4. Start All Services

**Terminal 1 - AI Service:**
```bash
cd ai-service
python main.py
```

**Terminal 2 - Backend API:**
```bash
cd backend
npm start
```

**Terminal 3 - Frontend:**
```bash
cd frontend
npm start
```

## 📊 Access Points

- **Frontend**: http://localhost:3000
- **Backend API**: http://localhost:5000
- **AI Service**: http://localhost:8000
- **API Docs**: http://localhost:8000/docs

## 🎮 Usage

### Submit a Ticket (User View)

1. Navigate to http://localhost:3000
2. Fill in name, email, and issue description
3. Click "Submit Ticket"
4. AI will instantly analyze and respond

### Admin Dashboard

1. Navigate to http://localhost:3000/admin
2. View all tickets with AI classifications
3. Edit AI responses
4. Approve, escalate, or close tickets
5. Re-analyze tickets if needed

## 🧪 Test Tickets

Try these examples to see different AI classifications:

**Auto-resolvable:**
```
How do I reset my password?
```

**Needs User Input:**
```
I'm having an issue but I'm not sure what's wrong
```

**Critical:**
```
The entire system is down and no one can log in!
```

## 📁 Project Structure

```
superops/
├── backend/              # Node.js Express API
│   ├── server.js        # Main server
│   ├── database.js      # SQLite operations
│   ├── package.json
│   └── .env
│
├── ai-service/          # Python AI microservice
│   ├── main.py          # FastAPI server
│   ├── models.py        # AI models (DistilBERT + Flan-T5)
│   ├── requirements.txt
│   └── .env
│
└── frontend/            # React + TailwindCSS
    ├── src/
    │   ├── App.js
    │   ├── components/
    │   │   ├── UserForm.js
    │   │   └── AdminDashboard.js
    │   └── index.js
    ├── package.json
    └── .env
```

## 🔌 API Endpoints

### Backend API (Port 5000)

- `POST /api/submit_ticket` - Submit new ticket
- `GET /api/get_tickets` - Get all tickets
- `GET /api/tickets/:id` - Get specific ticket
- `POST /api/analyze_ticket/:id` - Re-analyze ticket
- `PUT /api/update_ticket/:id` - Update ticket (admin)
- `GET /api/stats` - Get dashboard statistics

### AI Service (Port 8000)

- `POST /analyze` - Classify and generate response
- `POST /classify` - Classification only
- `POST /generate` - Response generation only
- `GET /health` - Health check

## 🤖 AI Models

### Classification
- **Model**: facebook/bart-large-mnli
- **Task**: Zero-shot classification
- **Categories**: auto_resolvable, needs_user_input, critical

### Response Generation
- **Model**: google/flan-t5-small
- **Task**: Text generation
- **Context**: Category-aware prompts

## 🗄️ Database Schema

```sql
CREATE TABLE tickets (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  name TEXT NOT NULL,
  email TEXT NOT NULL,
  description TEXT NOT NULL,
  category TEXT,
  ai_response TEXT,
  status TEXT DEFAULT 'pending',
  admin_notes TEXT,
  created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
  updated_at DATETIME DEFAULT CURRENT_TIMESTAMP
);
```

## 🎨 UI Features

- Modern gradient navigation
- Real-time loading states
- Color-coded categories and statuses
- Responsive design
- Interactive admin controls
- Statistics dashboard

## 🔧 Configuration

### Backend (.env)
```
PORT=5000
AI_SERVICE_URL=http://localhost:8000
DATABASE_PATH=./tickets.db
```

### AI Service (.env)
```
PORT=8000
LOG_LEVEL=info
```

### Frontend (.env)
```
REACT_APP_API_URL=http://localhost:5000/api
```

## 🚀 Deployment Options

### Local Demo
- Follow Quick Start guide above

### Cloud Deployment
- **Frontend**: Netlify, Vercel
- **Backend**: Heroku, Railway, Render
- **AI Service**: Hugging Face Spaces, Railway
- **Database**: PostgreSQL (replace SQLite)

## 🎯 Hackathon Demo Tips

1. **Prepare Test Data**: Have 3-5 sample tickets ready
2. **Show AI in Action**: Submit tickets live to show real-time analysis
3. **Highlight Admin Features**: Demonstrate editing and approval workflow
4. **Explain Architecture**: Use the architecture diagram
5. **Show Statistics**: Display the dashboard stats

## 🔮 Future Enhancements

- [ ] Feedback loop for model retraining
- [ ] Email notifications
- [ ] Multi-language support
- [ ] Sentiment analysis
- [ ] Ticket priority scoring
- [ ] Integration with existing ticketing systems
- [ ] Advanced analytics dashboard
- [ ] User authentication

## 🐛 Troubleshooting

### AI Service Won't Start
- Check Python version (3.8+)
- Install dependencies: `pip install -r requirements.txt`
- Models will download on first run (may take time)

### Backend Connection Error
- Ensure AI service is running on port 8000
- Check `.env` configuration
- Verify SQLite database permissions

### Frontend Not Loading
- Clear browser cache
- Check console for errors
- Verify backend is running on port 5000

## 📝 License

MIT License - Built for Hackathon 2024

## 👥 Team

Built with ❤️ using React, Node.js, Python, and AI

---

**Happy Hacking! 🚀**
