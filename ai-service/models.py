"""
AI Models for Ticket Classification and Response Generation
- TicketClassifier: Uses DistilBERT for zero-shot classification
- ResponseGenerator: Uses Flan-T5-small for response generation
"""

from transformers import pipeline, AutoTokenizer, AutoModelForSeq2SeqLM
import torch
import logging

logger = logging.getLogger(__name__)

class TicketClassifier:
    """
    Classifies tickets into categories using DistilBERT
    Categories: auto_resolvable, needs_user_input, critical
    """
    
    def __init__(self):
        logger.info("Loading DistilBERT classifier...")
        
        # Use zero-shot classification pipeline
        self.classifier = pipeline(
            "zero-shot-classification",
            model="facebook/bart-large-mnli",  # Better for zero-shot than distilbert
            device=0 if torch.cuda.is_available() else -1
        )
        
        # Define categories and their descriptions
        self.categories = [
            "auto_resolvable",
            "needs_user_input", 
            "critical"
        ]
        
        # Category descriptions for better classification
        # These help the model understand what each category means
        self.category_descriptions = {
            "auto_resolvable": "simple question, password reset, password change, how-to guide, account settings, common issue, FAQ, documentation request, basic troubleshooting",
            "needs_user_input": "vague description, missing information, unclear request, requires clarification, needs more details, incomplete information",
            "critical": "system completely down, total service outage, security breach, data loss, all users affected, emergency, cannot access system at all"
        }
        
        logger.info("✅ Classifier loaded")
    
    def _pre_classify(self, description: str) -> str:
        """
        Apply rule-based pre-filtering for obvious cases
        Returns category name if matched, None otherwise
        """
        desc_lower = description.lower()
        
        # Critical indicators (highest priority - check first)
        critical_patterns = [
            'system down', 'system is down', 'completely down', 'totally down',
            'service outage', 'total outage', 'complete outage',
            'security breach', 'data breach', 'hacked', 'hack',
            'all users', 'everyone', 'nobody can', 'no one can',
            'cannot access', "can't access", 'unable to access',
            'emergency', 'urgent', 'critical issue',
            'data loss', 'lost data', 'deleted data',
            'server crash', 'database down', 'database crash'
        ]
        
        # Check for critical patterns
        for pattern in critical_patterns:
            if pattern in desc_lower:
                # But exclude if it's just asking how to do something
                if not any(phrase in desc_lower for phrase in ['how do i', 'how to', 'how can i']):
                    return 'critical'
        
        # Auto-resolvable indicators (common simple requests)
        auto_patterns = [
            'how do i', 'how to', 'how can i', 'how do you',
            'password reset', 'reset password', 'reset my password',
            'change password', 'change my password', 'update password',
            'forgot password', 'forgotten password',
            'where can i find', 'where is', 'where do i',
            'what is the', 'what are the',
            'enable two-factor', 'setup 2fa', 'two factor authentication',
            'change email', 'update email', 'change my email',
            'account settings', 'profile settings',
            'user manual', 'documentation', 'guide',
            'system requirements', 'requirements'
        ]
        
        # Check for auto-resolvable patterns
        for pattern in auto_patterns:
            if pattern in desc_lower:
                return 'auto_resolvable'
        
        # Needs user input indicators (very vague requests)
        vague_patterns = [
            'having an issue', 'having a problem', 'having trouble',
            'something wrong', 'something not working', "something isn't working",
            'not working', "isn't working", "doesn't work",
            'need help', 'help me', 'help with'
        ]
        
        # Only classify as needs_user_input if VERY vague (short + vague)
        if len(desc_lower.split()) < 10:  # Short description
            for pattern in vague_patterns:
                if pattern in desc_lower:
                    # But not if they mention a specific thing
                    if not any(specific in desc_lower for specific in 
                              ['password', 'email', 'account', 'login', 'system', 'file', 'data']):
                        return 'needs_user_input'
        
        # No clear match - let AI decide
        return None
    
    def classify(self, description: str) -> dict:
        """
        Classify a ticket description
        
        Returns:
            dict with category, confidence, and all scores
        """
        try:
            # Apply rule-based pre-filtering for obvious cases
            pre_category = self._pre_classify(description)
            if pre_category:
                logger.info(f"Pre-classified as: {pre_category} (rule-based)")
                return {
                    'category': pre_category,
                    'confidence': 0.95,  # High confidence for rule-based
                    'scores': {pre_category: 0.95}
                }
            
            # Use enhanced labels with descriptions for better accuracy
            enhanced_labels = [
                f"{cat}: {self.category_descriptions[cat]}" 
                for cat in self.categories
            ]
            
            # Run classification with enhanced labels
            result = self.classifier(
                description,
                candidate_labels=enhanced_labels,
                multi_label=False
            )
            
            # Extract results and clean category name
            top_label = result['labels'][0]
            category = top_label.split(':')[0]  # Extract category name before ':'
            confidence = result['scores'][0]
            
            # Create scores dict with clean category names
            scores = {
                label.split(':')[0]: score 
                for label, score in zip(result['labels'], result['scores'])
            }
            
            return {
                'category': category,
                'confidence': float(confidence),
                'scores': scores
            }
            
        except Exception as e:
            logger.error(f"Classification error: {e}")
            # Fallback to needs_user_input
            return {
                'category': 'needs_user_input',
                'confidence': 0.5,
                'scores': {}
            }


class ResponseGenerator:
    """
    Generates responses using Flan-T5-small
    """
    
    def __init__(self):
        logger.info("Loading Flan-T5 response generator...")
        
        model_name = "google/flan-t5-small"
        self.tokenizer = AutoTokenizer.from_pretrained(model_name)
        self.model = AutoModelForSeq2SeqLM.from_pretrained(model_name)
        
        # Move to GPU if available
        self.device = "cuda" if torch.cuda.is_available() else "cpu"
        self.model.to(self.device)
        
        logger.info(f"✅ Generator loaded on {self.device}")
    
    def _get_template_response(self, description: str, category: str) -> str:
        """
        Get template response for common issues
        Returns None if no template matches
        """
        desc_lower = description.lower()
        
        # CRITICAL TICKETS - Always use template (AI struggles with these)
        if category == 'critical':
            return """🚨 URGENT: Critical Issue Detected

Thank you for reporting this critical issue. We understand the severity and urgency of this situation.

**Immediate Actions Taken:**
✓ Your ticket has been escalated to our senior engineering team
✓ Priority status: HIGHEST
✓ Incident response team has been notified
✓ Real-time monitoring activated

**What Happens Next:**
1. A senior engineer will contact you within 15 minutes
2. We are investigating the root cause immediately
3. You will receive status updates every 30 minutes until resolved
4. Our team is working on an emergency fix

**Need Immediate Assistance?**
If this is affecting critical operations, please also:
• Call our emergency hotline: [Emergency Number]
• Email: emergency@support.com
• We have engineers standing by 24/7

**Current Status:** Under active investigation

We apologize for any inconvenience and are committed to resolving this as quickly as possible. Our entire team is focused on this issue.

Thank you for your patience and for bringing this to our immediate attention."""
        
        # NEEDS USER INPUT - Always use template
        if category == 'needs_user_input':
            return """Thank you for reaching out to support!

To help you as quickly and effectively as possible, I need a bit more information about your issue.

**Please provide the following details:**

1. **What specific issue are you experiencing?**
   (e.g., "Can't log in", "Error message appearing", "Feature not working")

2. **When did this problem start?**
   (e.g., "Today", "Last week", "After an update")

3. **What steps have you already tried?**
   (This helps us avoid suggesting things you've already done)

4. **Are you seeing any error messages?**
   If yes, please copy and paste the exact error message

5. **What device/browser are you using?**
   (e.g., "Chrome on Windows", "Safari on iPhone")

**Optional but helpful:**
• Screenshots of the issue (if applicable)
• What you were trying to do when the problem occurred
• Does this happen every time or just sometimes?

Once I have these details, I'll be able to provide you with a specific solution right away!

Please reply to this ticket with the information above, and I'll get back to you promptly.

Thank you for your cooperation! 😊"""
        
        # AUTO-RESOLVABLE TICKETS - Use specific templates
        
        # Password reset/change templates
        if any(phrase in desc_lower for phrase in ['password', 'reset password', 'change password', 'forgot password']):
            return """Thank you for contacting support! Here's how to reset/change your password:

**To Reset Your Password:**
1. Go to the login page
2. Click "Forgot Password" below the login button
3. Enter your registered email address
4. Check your email for a password reset link (check spam folder if needed)
5. Click the link in the email
6. Create a new password (minimum 8 characters, include a number and special character)
7. Click "Save" or "Update Password"
8. You can now log in with your new password

**To Change Your Password (if already logged in):**
1. Click on your profile icon in the top right corner
2. Select "Account Settings" or "Profile"
3. Navigate to the "Security" or "Password" section
4. Enter your current password
5. Enter your new password twice
6. Click "Save Changes"

**Tips:**
• Use a strong, unique password
• Don't reuse passwords from other sites
• Consider using a password manager

If you don't receive the reset email within 5 minutes, or if you encounter any issues, please reply to this ticket and I'll help you further!"""

        # Email change templates
        if any(phrase in desc_lower for phrase in ['change email', 'update email', 'email address']):
            return """Thank you for contacting support! Here's how to change your email address:

**Steps to Update Your Email:**
1. Log in to your account
2. Click on your profile icon (top right)
3. Select "Account Settings"
4. Click on "Email" or "Contact Information"
5. Click "Edit" or "Change Email"
6. Enter your new email address
7. You may need to enter your password for verification
8. Click "Save Changes"
9. Check your NEW email for a verification link
10. Click the verification link to confirm the change

**Important Notes:**
• You'll receive a confirmation email at both your old and new email addresses
• Your old email will remain active until you verify the new one
• Make sure you have access to the new email address

If you need any assistance or don't receive the verification email, please let me know!"""

        # Account settings
        if any(phrase in desc_lower for phrase in ['account settings', 'profile settings', 'settings']):
            return """Thank you for contacting support! Here's how to access and modify your account settings:

**Accessing Account Settings:**
1. Log in to your account
2. Click on your profile picture/icon in the top right corner
3. Select "Account Settings" or "Settings" from the dropdown menu

**Common Settings You Can Change:**
• **Profile Information:** Name, bio, profile picture
• **Email & Notifications:** Email address, notification preferences
• **Security:** Password, two-factor authentication, login history
• **Privacy:** Who can see your information
• **Preferences:** Language, timezone, display options

**To Change Specific Settings:**
1. Navigate to the relevant section (e.g., "Security" for password)
2. Click "Edit" next to the setting you want to change
3. Make your changes
4. Click "Save" or "Update"

Is there a specific setting you'd like to change? Let me know and I can provide more detailed instructions!"""

        # Generic auto-resolvable fallback
        if category == 'auto_resolvable':
            return """Thank you for contacting support!

I'd be happy to help you with your request. Here are some general steps that might help:

**Common Solutions:**

1. **Check our Help Center:** Visit our documentation at [help.example.com]
2. **Search for your issue:** Use the search bar to find relevant guides
3. **Follow step-by-step instructions:** Most common issues have detailed walkthroughs

**Quick Links:**
• Account Settings: [link]
• Password & Security: [link]
• Troubleshooting Guide: [link]
• FAQ: [link]

**Still need help?**
If you need more specific assistance, please reply to this ticket with:
• What you're trying to accomplish
• Any error messages you're seeing
• What you've already tried

I'm here to help and will provide detailed instructions once I understand your specific needs!"""

        # No template match - let AI try
        return None
    
    def generate_response(self, description: str, category: str) -> str:
        """
        Generate a response based on ticket description and category
        
        Args:
            description: Ticket description
            category: Classification category
            
        Returns:
            Generated response text
        """
        try:
            # Check for common patterns and use templates for better responses
            template_response = self._get_template_response(description, category)
            if template_response:
                return template_response
            
            # Create prompt based on category
            prompt = self._create_prompt(description, category)
            
            # Tokenize
            inputs = self.tokenizer(
                prompt,
                return_tensors="pt",
                max_length=512,
                truncation=True
            ).to(self.device)
            
            # Generate
            outputs = self.model.generate(
                **inputs,
                max_length=150,
                min_length=20,
                num_beams=4,
                temperature=0.7,
                do_sample=True,
                top_p=0.9,
                no_repeat_ngram_size=3
            )
            
            # Decode
            response = self.tokenizer.decode(outputs[0], skip_special_tokens=True)
            
            # Post-process response
            response = self._post_process_response(response, category)
            
            return response
            
        except Exception as e:
            logger.error(f"Generation error: {e}")
            return self._get_fallback_response(category)
    
    def _create_prompt(self, description: str, category: str) -> str:
        """Create appropriate prompt based on category"""
        
        if category == "auto_resolvable":
            prompt = f"""You are a helpful IT support assistant. Provide a step-by-step solution to this user's issue:

User's Issue: {description}

Instructions:
1. Greet the user professionally
2. Provide clear, numbered steps to solve their problem
3. Include specific actions they need to take
4. End with an offer to help if they need more assistance

Write a complete, actionable response with step-by-step instructions."""

        elif category == "needs_user_input":
            prompt = f"""You are a helpful IT support assistant. The user's request is unclear. Ask for clarification:

User's Request: {description}

Instructions:
1. Acknowledge their request
2. Explain what information is missing
3. Ask specific questions to understand their issue better
4. Be polite and helpful

Write a professional response asking for the needed details."""

        elif category == "critical":
            prompt = f"""You are a senior IT support manager handling a critical issue. Respond urgently:

Critical Issue: {description}

Instructions:
1. Acknowledge the severity immediately
2. Assure them the issue is being escalated to senior engineers
3. Provide immediate workaround if possible
4. Give a timeline for follow-up
5. Show urgency and professionalism

Write an urgent, professional response."""

        else:
            prompt = f"""You are a helpful IT support assistant. Respond professionally to this ticket:

User's Request: {description}

Provide a helpful, professional response with clear guidance."""
        
        return prompt
    
    def _post_process_response(self, response: str, category: str) -> str:
        """Clean up and enhance the generated response"""
        
        # Remove any incomplete sentences at the end
        response = response.strip()
        
        # Add category-specific closing if missing
        if category == "critical" and "escalat" not in response.lower():
            response += " This issue has been escalated to our senior support team."
        
        # Ensure professional tone
        if not response.endswith(('.', '!', '?')):
            response += '.'
        
        return response
    
    def _get_fallback_response(self, category: str) -> str:
        """Provide fallback responses if generation fails"""
        
        fallbacks = {
            "auto_resolvable": """Thank you for contacting support! Here's how to resolve your issue:

1. Visit our Help Center at [help.example.com]
2. Search for your specific issue in the FAQ section
3. Follow the step-by-step guide provided
4. If you need further assistance, reply to this ticket with more details

Common solutions:
• Password Reset: Click "Forgot Password" on the login page
• Account Settings: Go to Profile > Settings
• Documentation: Visit our Knowledge Base

We're here to help if you need more guidance!""",
            
            "needs_user_input": """Thank you for reaching out! To better assist you, I need a bit more information:

1. What specific issue are you experiencing?
2. When did this problem start?
3. What steps have you already tried?
4. Are you seeing any error messages? (If yes, please share them)

Please reply with these details so we can provide the best solution for you. We're here to help!""",
            
            "critical": """🚨 URGENT: We've received your critical issue report.

Immediate Actions Taken:
✓ Senior engineering team has been notified
✓ Issue escalated to highest priority
✓ Incident response team is investigating

Next Steps:
1. A senior engineer will contact you within 15 minutes
2. We're analyzing the issue and preparing a fix
3. You'll receive updates every 30 minutes until resolved

If you need immediate assistance, call our emergency hotline: [Emergency Number]

We understand the urgency and are working to resolve this ASAP."""
        }
        
        return fallbacks.get(category, "Thank you for contacting support. We're reviewing your request and will respond soon.")


# Test function for development
if __name__ == "__main__":
    print("Testing AI Models...")
    
    # Test classifier
    print("\n1. Testing Classifier...")
    classifier = TicketClassifier()
    
    test_tickets = [
        "How do I reset my password?",
        "The entire system is down and users can't login!",
        "I need help but I'm not sure what the problem is"
    ]
    
    for ticket in test_tickets:
        result = classifier.classify(ticket)
        print(f"\nTicket: {ticket}")
        print(f"Category: {result['category']} (confidence: {result['confidence']:.2f})")
    
    # Test generator
    print("\n\n2. Testing Response Generator...")
    generator = ResponseGenerator()
    
    for ticket in test_tickets:
        category = classifier.classify(ticket)['category']
        response = generator.generate_response(ticket, category)
        print(f"\nTicket: {ticket}")
        print(f"Category: {category}")
        print(f"Response: {response}")
    
    print("\n✅ Testing complete!")
