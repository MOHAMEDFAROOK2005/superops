# 🏗️ System Architecture

## Overview

The Ticket Auto-Responder System follows a **microservices architecture** with three main components:

```
┌─────────────────────────────────────────────────────────────┐
│                        USER INTERFACE                        │
│                                                              │
│  ┌────────────────────────────────────────────────────┐    │
│  │         React Frontend (Port 3000)                  │    │
│  │  - User Form (Submit Tickets)                       │    │
│  │  - Admin Dashboard (Manage Tickets)                 │    │
│  │  - TailwindCSS Styling                              │    │
│  │  - React Router for Navigation                      │    │
│  └───────────────────┬────────────────────────────────┘    │
│                      │ HTTP/REST API                        │
└──────────────────────┼──────────────────────────────────────┘
                       │
                       ▼
┌─────────────────────────────────────────────────────────────┐
│                     APPLICATION LAYER                        │
│                                                              │
│  ┌────────────────────────────────────────────────────┐    │
│  │      Node.js Backend (Port 5000)                    │    │
│  │  - Express.js REST API                              │    │
│  │  - Request Validation                               │    │
│  │  - Business Logic                                   │    │
│  │  - Database Operations                              │    │
│  └───────────┬──────────────────┬─────────────────────┘    │
│              │                  │                            │
│              │ HTTP             │ SQLite                     │
│              ▼                  ▼                            │
│  ┌──────────────────┐  ┌──────────────────┐               │
│  │  AI Microservice │  │  SQLite Database │               │
│  │   (Port 8000)    │  │   tickets.db     │               │
│  └──────────────────┘  └──────────────────┘               │
└─────────────────────────────────────────────────────────────┘
                       │
                       ▼
┌─────────────────────────────────────────────────────────────┐
│                        AI LAYER                              │
│                                                              │
│  ┌────────────────────────────────────────────────────┐    │
│  │         Python FastAPI (Port 8000)                  │    │
│  │                                                      │    │
│  │  ┌──────────────────────────────────────────────┐  │    │
│  │  │  Classifier (DistilBERT/BART)                │  │    │
│  │  │  - Zero-shot classification                   │  │    │
│  │  │  - Categories: auto_resolvable,               │  │    │
│  │  │    needs_user_input, critical                 │  │    │
│  │  └──────────────────────────────────────────────┘  │    │
│  │                                                      │    │
│  │  ┌──────────────────────────────────────────────┐  │    │
│  │  │  Generator (Flan-T5-small)                   │  │    │
│  │  │  - Context-aware response generation          │  │    │
│  │  │  - Category-specific prompts                  │  │    │
│  │  └──────────────────────────────────────────────┘  │    │
│  └────────────────────────────────────────────────────┘    │
└─────────────────────────────────────────────────────────────┘
```

## Component Details

### 1. Frontend (React + TailwindCSS)

**Technology Stack:**
- React 18.2
- React Router 6.20
- TailwindCSS 3.3
- Axios for HTTP requests

**Components:**
- `App.js` - Main application with routing
- `UserForm.js` - Ticket submission interface
- `AdminDashboard.js` - Ticket management interface

**Features:**
- Real-time form validation
- Loading states and animations
- Color-coded categories and statuses
- Responsive design
- Error handling

**API Integration:**
```javascript
const API_URL = 'http://localhost:5000/api';
- POST /submit_ticket
- GET /get_tickets
- PUT /update_ticket/:id
- POST /analyze_ticket/:id
- GET /stats
```

### 2. Backend (Node.js + Express)

**Technology Stack:**
- Node.js
- Express.js 4.18
- SQLite3 5.1
- Axios for AI service communication
- CORS enabled

**Modules:**
- `server.js` - Main Express server
- `database.js` - SQLite operations wrapper

**API Endpoints:**

| Method | Endpoint | Description |
|--------|----------|-------------|
| GET | `/health` | Health check |
| POST | `/api/submit_ticket` | Submit new ticket |
| GET | `/api/get_tickets` | Get all tickets |
| GET | `/api/tickets/:id` | Get specific ticket |
| POST | `/api/analyze_ticket/:id` | Re-analyze ticket |
| PUT | `/api/update_ticket/:id` | Update ticket (admin) |
| GET | `/api/stats` | Get statistics |

**Request Flow:**
1. Receive ticket from frontend
2. Validate and store in database
3. Call AI service for analysis
4. Update ticket with AI results
5. Return response to frontend

### 3. AI Microservice (Python + FastAPI)

**Technology Stack:**
- Python 3.8+
- FastAPI 0.104
- Transformers 4.35
- PyTorch 2.1
- Uvicorn (ASGI server)

**Models:**

**Classifier:**
- Model: `facebook/bart-large-mnli`
- Task: Zero-shot classification
- Input: Ticket description
- Output: Category + confidence score

**Generator:**
- Model: `google/flan-t5-small`
- Task: Text generation
- Input: Description + category
- Output: Professional response

**API Endpoints:**

| Method | Endpoint | Description |
|--------|----------|-------------|
| GET | `/` | Service info |
| GET | `/health` | Health check |
| POST | `/analyze` | Full analysis (classify + generate) |
| POST | `/classify` | Classification only |
| POST | `/generate` | Generation only |

**Processing Pipeline:**
```
Input: Ticket description
    ↓
[1] Tokenization
    ↓
[2] Classification (BART)
    ↓
[3] Category determination
    ↓
[4] Prompt creation
    ↓
[5] Response generation (Flan-T5)
    ↓
[6] Post-processing
    ↓
Output: Category + Response + Confidence
```

### 4. Database (SQLite)

**Schema:**
```sql
CREATE TABLE tickets (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  name TEXT NOT NULL,
  email TEXT NOT NULL,
  description TEXT NOT NULL,
  category TEXT,                    -- AI classification
  ai_response TEXT,                 -- AI generated response
  status TEXT DEFAULT 'pending',    -- Workflow status
  admin_notes TEXT,                 -- Admin comments
  created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
  updated_at DATETIME DEFAULT CURRENT_TIMESTAMP
);
```

**Status Values:**
- `pending` - Awaiting AI analysis
- `auto_resolved` - AI resolved automatically
- `needs_review` - Requires human review
- `approved` - Admin approved
- `escalated` - Escalated to senior support
- `closed` - Ticket closed

**Category Values:**
- `auto_resolvable` - Simple, can be auto-resolved
- `needs_user_input` - Requires more information
- `critical` - Urgent, needs immediate attention

## Data Flow

### Ticket Submission Flow

```
User submits ticket
    ↓
Frontend validates input
    ↓
POST /api/submit_ticket
    ↓
Backend creates ticket in DB (status: pending)
    ↓
Backend calls AI service POST /analyze
    ↓
AI classifies ticket
    ↓
AI generates response
    ↓
AI returns {category, response, confidence}
    ↓
Backend updates ticket in DB
    ↓
Backend returns complete ticket to frontend
    ↓
Frontend displays result to user
```

### Admin Update Flow

```
Admin edits ticket
    ↓
Frontend sends PUT /api/update_ticket/:id
    ↓
Backend validates update
    ↓
Backend updates ticket in DB
    ↓
Backend returns updated ticket
    ↓
Frontend refreshes dashboard
```

## Security Considerations

### Current Implementation (Prototype)
- CORS enabled for local development
- No authentication (demo purposes)
- Local database (SQLite)

### Production Recommendations
- Add JWT authentication
- Implement role-based access control (RBAC)
- Use HTTPS/TLS
- Rate limiting on API endpoints
- Input sanitization and validation
- SQL injection prevention (parameterized queries)
- Environment variable protection
- Database encryption
- API key for AI service
- Logging and monitoring

## Scalability

### Current Limitations
- SQLite (single-file database)
- Single-instance deployment
- No caching layer
- Synchronous AI processing

### Scaling Strategies

**Horizontal Scaling:**
- Load balancer for backend instances
- Separate AI service instances
- Message queue for async processing

**Database Scaling:**
- Migrate to PostgreSQL
- Read replicas
- Connection pooling

**AI Optimization:**
- Model quantization
- GPU acceleration
- Response caching
- Batch processing

**Architecture Evolution:**
```
Current:
Frontend → Backend → AI Service → Database

Scaled:
                    ┌→ Backend 1 ─┐
Frontend → LB ──────┼→ Backend 2 ─┼→ PostgreSQL (Primary)
                    └→ Backend 3 ─┘       ↓
                                    Read Replicas
                    ┌→ AI Service 1
Message Queue ──────┼→ AI Service 2
                    └→ AI Service 3
                           ↓
                      Redis Cache
```

## Performance Metrics

**Target Performance:**
- API Response Time: < 100ms (without AI)
- AI Analysis Time: < 3 seconds
- Frontend Load Time: < 2 seconds
- Database Query Time: < 50ms
- Concurrent Users: 100+ (current setup)

**Bottlenecks:**
1. AI model inference (2-5 seconds)
2. Model loading on startup (30-60 seconds)
3. SQLite write concurrency

**Optimizations:**
- Pre-load models on service start
- Cache common responses
- Async AI processing
- Database indexing

## Monitoring & Logging

**Current Logging:**
- Console logs in all services
- Request/response logging
- Error tracking

**Production Monitoring:**
- Application Performance Monitoring (APM)
- Error tracking (Sentry)
- Log aggregation (ELK stack)
- Metrics (Prometheus + Grafana)
- Uptime monitoring
- AI model performance tracking

## Deployment

### Local Development
```bash
# Terminal 1
cd ai-service && python main.py

# Terminal 2
cd backend && npm start

# Terminal 3
cd frontend && npm start
```

### Docker Deployment
```yaml
version: '3.8'
services:
  frontend:
    build: ./frontend
    ports: ["3000:3000"]
  
  backend:
    build: ./backend
    ports: ["5000:5000"]
    depends_on: [ai-service, db]
  
  ai-service:
    build: ./ai-service
    ports: ["8000:8000"]
  
  db:
    image: postgres:15
    volumes: [db-data:/var/lib/postgresql/data]
```

### Cloud Deployment Options

**Frontend:**
- Netlify
- Vercel
- AWS S3 + CloudFront

**Backend:**
- Heroku
- Railway
- AWS ECS
- Google Cloud Run

**AI Service:**
- Hugging Face Spaces
- AWS SageMaker
- Google Cloud AI Platform
- Railway (with GPU)

**Database:**
- AWS RDS (PostgreSQL)
- Google Cloud SQL
- Supabase

## Technology Choices

### Why React?
- Component-based architecture
- Large ecosystem
- Fast development
- Great developer experience

### Why Node.js?
- JavaScript full-stack
- Fast I/O operations
- Large package ecosystem
- Easy deployment

### Why Python for AI?
- Best ML/AI library support
- Hugging Face Transformers
- Easy model integration
- Strong typing with Pydantic

### Why FastAPI?
- Automatic API documentation
- Fast performance
- Type validation
- Async support

### Why SQLite?
- Zero configuration
- Perfect for prototypes
- Easy to migrate to PostgreSQL
- File-based (portable)

### Why These AI Models?

**BART-large-mnli:**
- Pre-trained on NLI tasks
- Excellent zero-shot classification
- No training data needed
- High accuracy

**Flan-T5-small:**
- Instruction-tuned
- Good balance of size/performance
- Fast inference
- Quality responses

## Future Enhancements

### Short-term
- [ ] Add authentication
- [ ] Email notifications
- [ ] Export tickets to CSV
- [ ] Advanced filtering

### Medium-term
- [ ] Feedback loop for model improvement
- [ ] Multi-language support
- [ ] Sentiment analysis
- [ ] Priority scoring

### Long-term
- [ ] Custom model training
- [ ] Integration with Zendesk/Jira
- [ ] Advanced analytics
- [ ] Mobile app

---

**This architecture is designed to be:**
- ✅ Modular and maintainable
- ✅ Scalable and performant
- ✅ Easy to understand and extend
- ✅ Production-ready with modifications
