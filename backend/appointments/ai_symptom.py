import re
from typing import Dict, Any, List

DISCLAIMER_TEXT = (
    "DISCLAIMER: This tool is an AI-powered symptom analyzer designed for informational triage only "
    "and does NOT constitute formal medical advice, diagnosis, or treatment. If you are experiencing "
    "severe chest pain, difficulty breathing, sudden weakness, or any life-threatening symptoms, "
    "please call emergency services (e.g., 911 / 112 / 999) or visit the nearest emergency room immediately."
)

SPECIALTY_KNOWLEDGE_BASE = {
    'Cardiology': {
        'keywords': [
            'chest pain', 'chest pressure', 'chest tightness', 'heart palpitation', 'palpitations',
            'racing heart', 'irregular heartbeat', 'shortness of breath', 'arm pain', 'jaw pain',
            'high blood pressure', 'hypertension', 'angina', 'swollen ankles'
        ],
        'emergency_triggers': ['chest pain', 'chest pressure', 'radiating pain', 'difficulty breathing'],
        'questions': [
            "Are there specific activities or stressors that trigger your symptoms?",
            "Do you have a family history of cardiovascular disease?",
            "Would you recommend an ECG or echocardiogram evaluation?"
        ]
    },
    'Dermatology': {
        'keywords': [
            'rash', 'skin itching', 'hives', 'eczema', 'psoriasis', 'mole', 'acne', 'blisters',
            'skin peeling', 'dry skin', 'warts', 'hair loss', 'scalp redness', 'fungal infection',
            'skin lesion', 'discoloration'
        ],
        'emergency_triggers': ['rapidly spreading purple rash', 'blistering mucous membranes'],
        'questions': [
            "How long has this skin reaction or lesion been present?",
            "Have you changed any soaps, cosmetics, or medications recently?",
            "Does the condition flare up in response to sun exposure or specific foods?"
        ]
    },
    'Neurology': {
        'keywords': [
            'headache', 'migraine', 'dizziness', 'vertigo', 'numbness', 'tingling', 'tremor',
            'seizure', 'memory loss', 'slurred speech', 'facial drooping', 'loss of balance',
            'nerve pain', 'sciatica', 'confusion'
        ],
        'emergency_triggers': ['sudden slurred speech', 'facial drooping', 'worst headache of life', 'seizure'],
        'questions': [
            "How frequently do these episodes or headaches occur?",
            "Are there sensory triggers such as bright lights, sounds, or certain movements?",
            "Is there any visual disturbance or aura preceding the symptoms?"
        ]
    },
    'Orthopedics': {
        'keywords': [
            'joint pain', 'knee pain', 'back pain', 'shoulder pain', 'hip pain', 'fracture',
            'sprain', 'bone pain', 'stiffness', 'arthritis', 'swollen joint', 'cartilage tear',
            'limited mobility', 'ligament'
        ],
        'emergency_triggers': ['bone deformity', 'inability to bear weight after fall', 'severe trauma'],
        'questions': [
            "Did the pain start after an acute trauma, injury, or gradual wear?",
            "Does physical movement aggravate or alleviate the stiffness?",
            "Would an X-ray or MRI help evaluate the extent of tissue damage?"
        ]
    },
    'Gastroenterology': {
        'keywords': [
            'stomach ache', 'abdominal pain', 'nausea', 'vomiting', 'acid reflux', 'heartburn',
            'bloating', 'diarrhea', 'constipation', 'indigestion', 'blood in stool', 'cramps',
            'loss of appetite', 'ibs', 'gastritis'
        ],
        'emergency_triggers': ['vomiting blood', 'black tarry stools', 'acute severe abdominal rigidity'],
        'questions': [
            "Is the abdominal discomfort correlated with specific meals or foods?",
            "Have you observed any unintended weight fluctuations?",
            "Would an endoscopy or ultrasound scan provide diagnostic clarity?"
        ]
    },
    'Pulmonology': {
        'keywords': [
            'cough', 'persistent cough', 'wheezing', 'asthma', 'breathing difficulty', 'phlegm',
            'mucus', 'bronchitis', 'sleep apnea', 'chest congestion', 'smokers cough', 'lung pain'
        ],
        'emergency_triggers': ['blue lips', 'severe air hunger', 'coughing up blood'],
        'questions': [
            "Is your cough dry, hacking, or productive with colored phlegm?",
            "Do symptoms worsen during exercise, sleep, or exposure to cold air?",
            "Would spirometry or a pulmonary function test be beneficial?"
        ]
    },
    'Psychiatry': {
        'keywords': [
            'anxiety', 'panic attack', 'depression', 'insomnia', 'trouble sleeping', 'mood swings',
            'overwhelmed', 'sadness', 'fatigue mental', 'loss of motivation', 'hallucinations', 'stress'
        ],
        'emergency_triggers': ['suicidal thoughts', 'intent to self harm'],
        'questions': [
            "How significantly have these feelings impaired your daily routine and sleep?",
            "Have you previously tried psychotherapy or psychiatric medication?",
            "Are there specific life stressors or triggers contributing to this distress?"
        ]
    },
    'ENT': {
        'keywords': [
            'ear pain', 'earache', 'hearing loss', 'ringing in ears', 'tinnitus', 'sore throat',
            'hoarseness', 'runny nose', 'sinus', 'nasal congestion', 'tonsils', 'difficulty swallowing'
        ],
        'emergency_triggers': ['stridor', 'inability to swallow saliva'],
        'questions': [
            "Are symptoms localized to one side or bilateral?",
            "Is there any discharge, fluid buildup, or fever accompanying the symptoms?",
            "How long has the voice change or throat discomfort persisted?"
        ]
    },
    'Ophthalmology': {
        'keywords': [
            'blurry vision', 'eye pain', 'red eyes', 'itchy eyes', 'flashes of light', 'floaters',
            'double vision', 'dry eyes', 'loss of vision', 'watery eyes', 'eye strain'
        ],
        'emergency_triggers': ['sudden vision loss', 'eye chemical splash', 'intense pain with halo'],
        'questions': [
            "Was the change in vision abrupt or gradual?",
            "Do you experience eye strain when reading or looking at computer screens?",
            "Do you wear corrective lenses or contact lenses regularly?"
        ]
    },
    'Pediatrics': {
        'keywords': [
            'baby fever', 'toddler', 'child cough', 'infant', 'child rash', 'growth', 'vaccines',
            'colic', 'bedwetting', 'teething'
        ],
        'emergency_triggers': ['high infant fever lethargy', 'infant breathing retraction'],
        'questions': [
            "How has your child's appetite, hydration, and alertness been?",
            "Are up-to-date developmental milestones and immunizations maintained?",
            "Has your child been exposed to other sick children at daycare or school?"
        ]
    },
    'General Medicine': {
        'keywords': [
            'fever', 'fatigue', 'body aches', 'weakness', 'chills', 'flu', 'cold', 'unexplained weight loss',
            'general checkup', 'blood test', 'annual wellness', 'malaise'
        ],
        'emergency_triggers': ['fever above 104', 'unresponsive'],
        'questions': [
            "When did the systemic symptoms first manifest?",
            "Have you monitored your temperature or blood pressure at home?",
            "Would routine bloodwork (CBC, metabolic panel) be recommended as a baseline?"
        ]
    }
}


def analyze_symptoms(text: str) -> Dict[str, Any]:
    """
    Analyzes patient symptom input text using clinical pattern extraction,
    urgency classification, and specialty recommendation.
    """
    cleaned_text = text.lower().strip()
    if not cleaned_text:
        return {
            'primary_specialty': 'General Medicine',
            'confidence': 50,
            'urgency_level': 'ROUTINE',
            'urgency_title': 'Routine Consultation',
            'urgency_description': 'Schedule a routine consultation with a general practitioner for an initial review.',
            'matched_symptoms': [],
            'alternative_specialties': ['General Medicine'],
            'suggested_questions': SPECIALTY_KNOWLEDGE_BASE['General Medicine']['questions'],
            'disclaimer': DISCLAIMER_TEXT,
        }

    scores = {}
    matched_by_spec = {}
    emergency_detected = False
    emergency_reason = ""

    for specialty, data in SPECIALTY_KNOWLEDGE_BASE.items():
        score = 0
        matches = []
        for kw in data['keywords']:
            # Search whole word / phrase
            if re.search(r'\b' + re.escape(kw) + r'\b', cleaned_text):
                score += len(kw.split()) * 10
                matches.append(kw)
        
        # Check emergency triggers
        for trigger in data.get('emergency_triggers', []):
            if trigger in cleaned_text:
                emergency_detected = True
                emergency_reason = f"Urgent indicator detected: '{trigger}'"
                score += 50
                matches.append(f"{trigger} (CRITICAL)")

        if score > 0:
            scores[specialty] = score
            matched_by_spec[specialty] = matches

    if not scores:
        # Default fallback to General Medicine
        return {
            'primary_specialty': 'General Medicine',
            'confidence': 60,
            'urgency_level': 'ROUTINE',
            'urgency_title': 'Routine Consultation',
            'urgency_description': 'We recommend consulting a General Physician who can conduct an initial diagnosis and refer you if specialized care is needed.',
            'matched_symptoms': ['General unwellness / Unspecified symptoms'],
            'alternative_specialties': ['General Medicine'],
            'suggested_questions': SPECIALTY_KNOWLEDGE_BASE['General Medicine']['questions'],
            'disclaimer': DISCLAIMER_TEXT,
        }

    # Sort specialties by score
    sorted_specs = sorted(scores.items(), key=lambda item: item[1], reverse=True)
    primary_spec = sorted_specs[0][0]
    primary_score = sorted_specs[0][1]
    total_score = sum(scores.values())
    confidence = min(98, max(65, int((primary_score / total_score) * 100) + 10))

    alternatives = [s[0] for s in sorted_specs[1:4]]
    if not alternatives and primary_spec != 'General Medicine':
        alternatives = ['General Medicine']

    # Urgency determination
    if emergency_detected:
        urgency_level = 'EMERGENCY'
        urgency_title = 'Emergency / Immediate Medical Attention'
        urgency_desc = f"{emergency_reason}. Please seek immediate emergency medical evaluation."
    elif primary_score >= 30:
        urgency_level = 'URGENT'
        urgency_title = 'Urgent Clinical Evaluation'
        urgency_desc = "Your symptoms warrant a clinical consultation within the next 24 to 48 hours."
    else:
        urgency_level = 'ROUTINE'
        urgency_title = 'Routine Consultation'
        urgency_desc = "Book an appointment at your earliest convenience for comprehensive evaluation."

    return {
        'primary_specialty': primary_spec,
        'confidence': confidence,
        'urgency_level': urgency_level,
        'urgency_title': urgency_title,
        'urgency_description': urgency_desc,
        'matched_symptoms': matched_by_spec.get(primary_spec, []),
        'alternative_specialties': alternatives,
        'suggested_questions': SPECIALTY_KNOWLEDGE_BASE[primary_spec]['questions'],
        'disclaimer': DISCLAIMER_TEXT,
    }
