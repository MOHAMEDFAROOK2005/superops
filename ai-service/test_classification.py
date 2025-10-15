"""
Quick test script to verify classification improvements
Run this to test without starting the full server
"""

from models import TicketClassifier, ResponseGenerator

def test_classification():
    print("=" * 60)
    print("Testing Improved Classification & Response Generation")
    print("=" * 60)
    
    # Initialize models
    print("\n🔄 Loading models...")
    classifier = TicketClassifier()
    generator = ResponseGenerator()
    print("✅ Models loaded!\n")
    
    # Test cases
    test_tickets = [
        "I need to change my password but I don't know how to do it",
        "How do I reset my password?",
        "The entire system is down!",
        "I'm having an issue",
        "Where can I find the user manual?",
    ]
    
    for i, ticket in enumerate(test_tickets, 1):
        print(f"\n{'=' * 60}")
        print(f"Test {i}: {ticket}")
        print("-" * 60)
        
        # Classify
        result = classifier.classify(ticket)
        category = result['category']
        confidence = result['confidence']
        
        print(f"📊 Category: {category.upper()}")
        print(f"📈 Confidence: {confidence:.2%}")
        
        # Generate response
        response = generator.generate_response(ticket, category)
        
        print(f"\n🤖 AI Response:")
        print("-" * 60)
        print(response)
        print("=" * 60)

if __name__ == "__main__":
    test_classification()
