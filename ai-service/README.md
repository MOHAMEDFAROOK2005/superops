# AI Service for Ticket Auto-Responder

This microservice provides AI-powered ticket classification and response generation.

## Models Used

1. **Classifier**: `facebook/bart-large-mnli` (zero-shot classification)
   - Categories: auto_resolvable, needs_user_input, critical

2. **Generator**: `google/flan-t5-small` (response generation)
   - Generates context-aware responses based on category

## Setup

```bash
# Install dependencies
pip install -r requirements.txt

# Run the service
python main.py
```

The service will start on `http://localhost:8000`

## API Endpoints

### POST /analyze
Analyze a ticket and generate response

```json
{
  "ticket_id": 1,
  "description": "How do I reset my password?"
}
```

Response:
```json
{
  "ticket_id": 1,
  "category": "auto_resolvable",
  "confidence": 0.95,
  "response": "To reset your password, please visit...",
  "model_info": {
    "classifier": "facebook/bart-large-mnli",
    "generator": "google/flan-t5-small"
  }
}
```

### GET /health
Check service health

## Testing Models

```bash
python models.py
```

This will run test cases for both classifier and generator.
