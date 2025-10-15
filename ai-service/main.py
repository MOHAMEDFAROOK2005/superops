"""
AI Microservice for Ticket Classification and Response Generation
Uses DistilBERT for classification and Flan-T5-small for response generation
"""

from fastapi import FastAPI, HTTPException
from pydantic import BaseModel
from typing import Optional
import uvicorn
import logging

# Import AI models
from models import TicketClassifier, ResponseGenerator

# Configure logging
logging.basicConfig(level=logging.INFO)
logger = logging.getLogger(__name__)

app = FastAPI(
    title="Ticket AI Service",
    description="AI-powered ticket classification and response generation",
    version="1.0.0"
)

# Initialize models (lazy loading)
classifier = None
generator = None

class TicketRequest(BaseModel):
    ticket_id: int
    description: str

class AnalysisResponse(BaseModel):
    ticket_id: int
    category: str
    confidence: float
    response: str
    model_info: dict

@app.on_event("startup")
async def startup_event():
    """Load AI models on startup"""
    global classifier, generator
    
    logger.info("🤖 Loading AI models...")
    try:
        classifier = TicketClassifier()
        generator = ResponseGenerator()
        logger.info("✅ AI models loaded successfully")
    except Exception as e:
        logger.error(f"❌ Error loading models: {e}")
        logger.warning("⚠️  Service will start but AI features may not work")

@app.get("/")
async def root():
    """Health check endpoint"""
    return {
        "status": "ok",
        "service": "Ticket AI Service",
        "models_loaded": classifier is not None and generator is not None
    }

@app.get("/health")
async def health_check():
    """Detailed health check"""
    return {
        "status": "healthy",
        "classifier_ready": classifier is not None,
        "generator_ready": generator is not None
    }

@app.post("/analyze", response_model=AnalysisResponse)
async def analyze_ticket(request: TicketRequest):
    """
    Analyze a ticket and generate response
    
    Steps:
    1. Classify ticket into category (auto_resolvable, needs_user_input, critical)
    2. Generate appropriate response based on category
    """
    try:
        if classifier is None or generator is None:
            raise HTTPException(
                status_code=503,
                detail="AI models not loaded. Please check service logs."
            )
        
        logger.info(f"Analyzing ticket #{request.ticket_id}")
        
        # Step 1: Classify the ticket
        classification_result = classifier.classify(request.description)
        category = classification_result['category']
        confidence = classification_result['confidence']
        
        logger.info(f"Ticket #{request.ticket_id} classified as: {category} (confidence: {confidence:.2f})")
        
        # Step 2: Generate response based on category
        response_text = generator.generate_response(
            description=request.description,
            category=category
        )
        
        logger.info(f"Generated response for ticket #{request.ticket_id}")
        
        return AnalysisResponse(
            ticket_id=request.ticket_id,
            category=category,
            confidence=confidence,
            response=response_text,
            model_info={
                "classifier": "distilbert-base-uncased",
                "generator": "google/flan-t5-small"
            }
        )
        
    except Exception as e:
        logger.error(f"Error analyzing ticket #{request.ticket_id}: {e}")
        raise HTTPException(status_code=500, detail=str(e))

@app.post("/classify")
async def classify_only(request: TicketRequest):
    """Classify ticket without generating response"""
    try:
        if classifier is None:
            raise HTTPException(status_code=503, detail="Classifier not loaded")
        
        result = classifier.classify(request.description)
        return {
            "ticket_id": request.ticket_id,
            "category": result['category'],
            "confidence": result['confidence'],
            "all_scores": result['scores']
        }
        
    except Exception as e:
        logger.error(f"Error classifying ticket: {e}")
        raise HTTPException(status_code=500, detail=str(e))

@app.post("/generate")
async def generate_only(description: str, category: str):
    """Generate response without classification"""
    try:
        if generator is None:
            raise HTTPException(status_code=503, detail="Generator not loaded")
        
        response = generator.generate_response(description, category)
        return {
            "response": response,
            "category": category
        }
        
    except Exception as e:
        logger.error(f"Error generating response: {e}")
        raise HTTPException(status_code=500, detail=str(e))

if __name__ == "__main__":
    uvicorn.run(
        "main:app",
        host="0.0.0.0",
        port=8000,
        reload=True,
        log_level="info"
    )
