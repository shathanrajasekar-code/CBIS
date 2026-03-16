from flask import Flask, jsonify, request
from flask_cors import CORS
import random
import time
import hashlib

app = Flask(__name__)
CORS(app)

# ─────────────────────────────────────────────
# Mock Criminal Cases Database
# ─────────────────────────────────────────────
CRIMINAL_DATABASE = [
    {
        "id": "CRM-001",
        "name": "Rajesh Kumar",
        "age": 34,
        "gender": "Male",
        "location": "Chennai, Tamil Nadu",
        "status": "Under Surveillance",
        "category": "Violent",
        "photo_placeholder": "RK",
        "criminal_history": ["Assault (2019)", "Threatening behavior (2021)", "Battery (2023)"],
        "known_associates": 3,
        "last_incident": "2025-11-15",
        "risk_base": 72,
        "psych_base": {"Aggression": 82, "Narcissism": 45, "Emotional Stability": 28, "Dominance": 70, "Impulsivity": 78},
        "primary_type": "Violent",
        "description": "Subject has a documented history of escalating violent behavior with impulse control issues.",
    },
    {
        "id": "CRM-002",
        "name": "Suresh Menon",
        "age": 41,
        "gender": "Male",
        "location": "Kochi, Kerala",
        "status": "Incarcerated",
        "category": "Financial",
        "photo_placeholder": "SM",
        "criminal_history": ["Fraud (2018)", "Embezzlement (2020)", "Money Laundering (2022)"],
        "known_associates": 8,
        "last_incident": "2024-06-20",
        "risk_base": 55,
        "psych_base": {"Aggression": 25, "Narcissism": 78, "Emotional Stability": 65, "Dominance": 72, "Impulsivity": 30},
        "primary_type": "Financial",
        "description": "Highly organized financial criminal with extensive network of accomplices.",
    },
    {
        "id": "CRM-003",
        "name": "Priya Sharma",
        "age": 29,
        "gender": "Female",
        "location": "Mumbai, Maharashtra",
        "status": "On Parole",
        "category": "Substance",
        "photo_placeholder": "PS",
        "criminal_history": ["Drug possession (2020)", "Distribution (2022)"],
        "known_associates": 5,
        "last_incident": "2025-03-10",
        "risk_base": 48,
        "psych_base": {"Aggression": 35, "Narcissism": 40, "Emotional Stability": 42, "Dominance": 30, "Impulsivity": 65},
        "primary_type": "Substance",
        "description": "Involved in substance distribution network with moderate risk of recidivism.",
    },
    {
        "id": "CRM-004",
        "name": "Vikram Singh",
        "age": 38,
        "gender": "Male",
        "location": "New Delhi",
        "status": "Under Surveillance",
        "category": "Organized",
        "photo_placeholder": "VS",
        "criminal_history": ["Extortion (2017)", "Organized crime (2019)", "Arms trafficking (2021)", "Conspiracy (2023)"],
        "known_associates": 15,
        "last_incident": "2025-08-05",
        "risk_base": 88,
        "psych_base": {"Aggression": 75, "Narcissism": 85, "Emotional Stability": 60, "Dominance": 92, "Impulsivity": 35},
        "primary_type": "Organized",
        "description": "Leader of organized crime syndicate with high dominance and strategic planning capability.",
    },
    {
        "id": "CRM-005",
        "name": "Anita Desai",
        "age": 32,
        "gender": "Female",
        "location": "Bangalore, Karnataka",
        "status": "Released",
        "category": "Financial",
        "photo_placeholder": "AD",
        "criminal_history": ["Identity theft (2021)", "Cyber fraud (2023)"],
        "known_associates": 2,
        "last_incident": "2025-01-18",
        "risk_base": 35,
        "psych_base": {"Aggression": 20, "Narcissism": 55, "Emotional Stability": 72, "Dominance": 45, "Impulsivity": 40},
        "primary_type": "Financial",
        "description": "Cyber criminal with technical expertise in identity theft and digital fraud.",
    },
    {
        "id": "CRM-006",
        "name": "Mohammed Farooq",
        "age": 45,
        "gender": "Male",
        "location": "Hyderabad, Telangana",
        "status": "Incarcerated",
        "category": "Violent",
        "photo_placeholder": "MF",
        "criminal_history": ["Assault (2016)", "Attempted murder (2018)", "Aggravated assault (2020)", "Murder (2022)"],
        "known_associates": 4,
        "last_incident": "2024-02-14",
        "risk_base": 92,
        "psych_base": {"Aggression": 95, "Narcissism": 60, "Emotional Stability": 15, "Dominance": 80, "Impulsivity": 90},
        "primary_type": "Violent",
        "description": "Extremely high-risk violent offender with pattern of escalating aggression and minimal impulse control.",
    },
    {
        "id": "CRM-007",
        "name": "Lakshmi Narayanan",
        "age": 50,
        "gender": "Male",
        "location": "Coimbatore, Tamil Nadu",
        "status": "Under Investigation",
        "category": "Financial",
        "photo_placeholder": "LN",
        "criminal_history": ["Tax evasion (2019)", "Ponzi scheme (2021)", "Securities fraud (2024)"],
        "known_associates": 12,
        "last_incident": "2025-09-01",
        "risk_base": 60,
        "psych_base": {"Aggression": 18, "Narcissism": 82, "Emotional Stability": 70, "Dominance": 68, "Impulsivity": 22},
        "primary_type": "Financial",
        "description": "White-collar criminal running large-scale financial fraud operations with calculated approach.",
    },
    {
        "id": "CRM-008",
        "name": "Deepak Reddy",
        "age": 27,
        "gender": "Male",
        "location": "Visakhapatnam, Andhra Pradesh",
        "status": "On Parole",
        "category": "Substance",
        "photo_placeholder": "DR",
        "criminal_history": ["Drug possession (2022)", "DUI (2023)", "Drug trafficking (2024)"],
        "known_associates": 6,
        "last_incident": "2025-05-22",
        "risk_base": 58,
        "psych_base": {"Aggression": 45, "Narcissism": 35, "Emotional Stability": 30, "Dominance": 40, "Impulsivity": 75},
        "primary_type": "Substance",
        "description": "Young offender with substance dependency issues driving criminal behavior. High impulsivity.",
    },
    {
        "id": "CRM-009",
        "name": "Kavitha Rajan",
        "age": 36,
        "gender": "Female",
        "location": "Madurai, Tamil Nadu",
        "status": "Released",
        "category": "Organized",
        "photo_placeholder": "KR",
        "criminal_history": ["Forgery (2020)", "Smuggling (2022)"],
        "known_associates": 9,
        "last_incident": "2024-12-08",
        "risk_base": 42,
        "psych_base": {"Aggression": 30, "Narcissism": 55, "Emotional Stability": 68, "Dominance": 60, "Impulsivity": 28},
        "primary_type": "Organized",
        "description": "Part of organized smuggling operation with moderate risk profile and evidence of de-escalation.",
    },
    {
        "id": "CRM-010",
        "name": "Arjun Patel",
        "age": 31,
        "gender": "Male",
        "location": "Ahmedabad, Gujarat",
        "status": "Under Surveillance",
        "category": "Violent",
        "photo_placeholder": "AP",
        "criminal_history": ["Domestic violence (2021)", "Assault (2023)", "Stalking (2024)"],
        "known_associates": 1,
        "last_incident": "2025-07-30",
        "risk_base": 68,
        "psych_base": {"Aggression": 72, "Narcissism": 65, "Emotional Stability": 32, "Dominance": 58, "Impulsivity": 70},
        "primary_type": "Violent",
        "description": "Pattern of interpersonal violence with narcissistic traits and poor emotional regulation.",
    },
]


# ─────────────────────────────────────────────
# Helper: Generates full analysis for a criminal
# ─────────────────────────────────────────────
def generate_case_analysis(criminal):
    """Generate full behavioral analysis for a specific criminal."""
    base_risk = criminal["risk_base"]
    risk_score = max(10, min(100, base_risk + random.randint(-5, 5)))

    # Risk explanation based on their profile
    risk_explanation = f"Risk assessment for {criminal['name']} (ID: {criminal['id']}). "
    if risk_score > 75:
        risk_explanation += "HIGH RISK — Subject demonstrates dangerous behavioral escalation patterns. Immediate monitoring protocols recommended. "
    elif risk_score > 50:
        risk_explanation += "MODERATE RISK — Subject shows concerning behavioral indicators requiring continued monitoring. "
    else:
        risk_explanation += "LOW-MODERATE RISK — Subject shows signs of behavioral stabilization but continued assessment is warranted. "
    risk_explanation += f"Based on {len(criminal['criminal_history'])} documented incidents and psychological profile analysis."

    # Psych profile with slight variance
    psych = {k: max(0, min(100, v + random.randint(-5, 5))) for k, v in criminal["psych_base"].items()}

    # Recidivism based on risk
    base_prob = risk_score * 0.15
    recidivism = [
        {"month": "1mo", "probability": int(max(2, min(95, base_prob + random.randint(-3, 3))))},
        {"month": "3mo", "probability": int(max(5, min(95, base_prob * 1.3 + random.randint(-5, 5))))},
        {"month": "6mo", "probability": int(max(10, min(95, base_prob * 1.8 + random.randint(-5, 10))))},
        {"month": "9mo", "probability": int(max(15, min(95, base_prob * 2.2 + random.randint(-5, 10))))},
        {"month": "12mo", "probability": int(max(20, min(95, base_prob * 2.8 + random.randint(-5, 15))))},
    ]

    # Classification weighted by primary type
    type_weights = {"Violent": 0, "Financial": 0, "Organized": 0, "Substance": 0}
    type_weights[criminal["primary_type"]] = random.randint(50, 80)
    for t in type_weights:
        if type_weights[t] == 0:
            type_weights[t] = random.randint(5, 25)
    classification = [{"type": t, "value": v} for t, v in type_weights.items()]

    # Feature importance based on profile
    features = []
    if psych.get("Aggression", 0) > 60:
        features.append({"feature": "History of Violence", "impact": round(0.25 + random.random() * 0.15, 2)})
    else:
        features.append({"feature": "History of Violence", "impact": round(0.05 + random.random() * 0.1, 2)})

    features.append({"feature": "Impulse Control", "impact": round((psych.get("Impulsivity", 50) / 100) * 0.3, 2)})
    features.append({"feature": "Social Network", "impact": round(-0.05 - random.random() * 0.15, 2)})
    features.append({"feature": "Employment", "impact": round(-0.05 - random.random() * 0.1, 2)})

    if criminal["primary_type"] == "Substance":
        features.append({"feature": "Substance Abuse", "impact": round(0.2 + random.random() * 0.15, 2)})
    else:
        features.append({"feature": "Substance Abuse", "impact": round(random.random() * 0.1, 2)})

    features.append({"feature": "Emotional Stability", "impact": round(-1 * (psych.get("Emotional Stability", 50) / 100) * 0.2, 2)})

    # Solutions & recommendations based on profile
    solutions = generate_solutions(criminal, risk_score, psych)

    return {
        "risk": {"score": risk_score, "explanation": risk_explanation},
        "psych_profile": psych,
        "recidivism": recidivism,
        "classification": classification,
        "feature_importance": features,
        "solutions": solutions,
    }


def generate_solutions(criminal, risk_score, psych):
    """Generate AI-driven solutions and recommendations based on criminal profile."""
    solutions = []

    # Based on risk level
    if risk_score > 75:
        solutions.append({
            "priority": "CRITICAL",
            "category": "Monitoring",
            "title": "Enhanced Surveillance Protocol",
            "description": f"Subject {criminal['name']} requires immediate Level-3 surveillance due to high risk score of {risk_score}. Deploy 24/7 electronic monitoring and bi-weekly check-ins with assigned officer.",
        })
    elif risk_score > 50:
        solutions.append({
            "priority": "HIGH",
            "category": "Monitoring",
            "title": "Active Monitoring Protocol",
            "description": f"Maintain regular surveillance with weekly check-ins. Risk score of {risk_score} warrants continued behavioral observation.",
        })
    else:
        solutions.append({
            "priority": "MEDIUM",
            "category": "Monitoring",
            "title": "Standard Monitoring",
            "description": f"Monthly check-ins sufficient. Risk score of {risk_score} indicates stabilization trajectory.",
        })

    # Based on psych traits
    if psych.get("Aggression", 0) > 60:
        solutions.append({
            "priority": "HIGH",
            "category": "Therapy",
            "title": "Anger Management Program",
            "description": "Enroll in certified anger management therapy (recommended: 12-week CBT program). High aggression index requires cognitive behavioral intervention.",
        })

    if psych.get("Impulsivity", 0) > 60:
        solutions.append({
            "priority": "HIGH",
            "category": "Therapy",
            "title": "Impulse Control Training",
            "description": "Dialectical Behavior Therapy (DBT) recommended for impulse control issues. Focus on distress tolerance and emotional regulation skills.",
        })

    if psych.get("Emotional Stability", 0) < 40:
        solutions.append({
            "priority": "MEDIUM",
            "category": "Mental Health",
            "title": "Psychiatric Evaluation",
            "description": "Low emotional stability score warrants comprehensive psychiatric evaluation. Consider medication management and ongoing counseling.",
        })

    if psych.get("Narcissism", 0) > 70:
        solutions.append({
            "priority": "MEDIUM",
            "category": "Therapy",
            "title": "Narcissistic Trait Management",
            "description": "Schema therapy recommended for narcissistic tendencies. Focus on empathy development and perspective-taking exercises.",
        })

    # Based on crime type
    if criminal["primary_type"] == "Substance":
        solutions.append({
            "priority": "HIGH",
            "category": "Rehabilitation",
            "title": "Substance Abuse Rehabilitation",
            "description": "Immediate enrollment in substance abuse treatment program. Consider inpatient rehabilitation followed by outpatient support and NA/AA meetings.",
        })

    if criminal["primary_type"] == "Financial":
        solutions.append({
            "priority": "MEDIUM",
            "category": "Restriction",
            "title": "Financial Activity Monitoring",
            "description": "Implement strict financial monitoring: freeze suspicious accounts, restrict large transactions, and mandate financial transparency reporting.",
        })

    if criminal["primary_type"] == "Violent":
        solutions.append({
            "priority": "CRITICAL",
            "category": "Safety",
            "title": "Victim Protection Order",
            "description": "Ensure restraining orders are active for all known victims. Coordinate with local law enforcement for rapid response protocols.",
        })

    if criminal["primary_type"] == "Organized":
        solutions.append({
            "priority": "HIGH",
            "category": "Intelligence",
            "title": "Network Disruption Strategy",
            "description": f"Subject has {criminal['known_associates']} known associates. Focus on disrupting communication channels and financial networks.",
        })

    # General recommendations
    solutions.append({
        "priority": "MEDIUM",
        "category": "Rehabilitation",
        "title": "Community Reintegration Program",
        "description": "Enroll in structured community service and vocational training programs to support social reintegration and reduce recidivism risk.",
    })

    return solutions


# ─────────────────────────────────────────────
# Behavior Analysis - Risk from described actions
# ─────────────────────────────────────────────
BEHAVIOR_PATTERNS = {
    "violence": {
        "keywords": ["hit", "attack", "fight", "assault", "murder", "kill", "weapon", "gun", "knife", "stab", "beat", "punch", "threaten", "violent", "aggression", "rage"],
        "risk_factor": 85,
        "category": "Violent Crime",
        "analysis": "The described behavior exhibits strong markers for violent criminal tendency. Pattern analysis suggests high aggression with potential for escalation.",
        "solutions": [
            {"priority": "CRITICAL", "title": "Immediate Intervention Required", "description": "Violent behavioral indicators detected. Initiate emergency assessment and potential protective custody evaluation."},
            {"priority": "HIGH", "title": "Anger Management Mandate", "description": "Court-mandated anger management program with cognitive behavioral therapy components."},
            {"priority": "HIGH", "title": "Victim Safety Protocol", "description": "Establish victim protection measures including restraining orders and safety plans."},
        ]
    },
    "financial": {
        "keywords": ["fraud", "steal", "money", "scam", "embezzle", "hack", "identity", "forgery", "counterfeit", "launder", "ponzi", "theft", "rob", "cheat"],
        "risk_factor": 60,
        "category": "Financial Crime",
        "analysis": "Behavioral indicators suggest financial criminal tendencies including deception patterns and calculated risk-taking behavior.",
        "solutions": [
            {"priority": "HIGH", "title": "Financial Monitoring", "description": "Implement comprehensive financial surveillance including bank account monitoring and transaction flagging."},
            {"priority": "MEDIUM", "title": "Asset Recovery Investigation", "description": "Initiate forensic accounting to trace and recover illicitly obtained assets."},
            {"priority": "MEDIUM", "title": "Digital Footprint Analysis", "description": "Monitor digital activities for signs of cyber-fraud or online financial crimes."},
        ]
    },
    "substance": {
        "keywords": ["drug", "cocaine", "heroin", "meth", "marijuana", "alcohol", "drunk", "intoxicated", "overdose", "addict", "trafficking", "smuggling", "substance"],
        "risk_factor": 55,
        "category": "Substance-Related Crime",
        "analysis": "Subject displays substance-related behavioral patterns. Risk assessment indicates dependency-driven criminal behavior with moderate recidivism probability.",
        "solutions": [
            {"priority": "HIGH", "title": "Immediate Rehabilitation", "description": "Enroll in inpatient substance abuse treatment program with minimum 90-day duration."},
            {"priority": "HIGH", "title": "Medical Detoxification", "description": "Medical supervision for safe detoxification process. Risk of withdrawal complications."},
            {"priority": "MEDIUM", "title": "Support Network", "description": "Establish support network through NA/AA programs and assign a substance abuse counselor."},
        ]
    },
    "organized": {
        "keywords": ["gang", "mafia", "syndicate", "cartel", "racket", "extortion", "smuggle", "trafficking", "organized", "network", "conspiracy", "operation"],
        "risk_factor": 78,
        "category": "Organized Crime",
        "analysis": "Behavioral analysis reveals systematic criminal organization involvement. High dominance traits with calculated and premeditated operational patterns.",
        "solutions": [
            {"priority": "CRITICAL", "title": "Criminal Network Mapping", "description": "Deploy intelligence resources to map full criminal network and identify all associates and hierarchy."},
            {"priority": "HIGH", "title": "Communication Interception", "description": "Obtain warrants for communication surveillance to disrupt operational coordination."},
            {"priority": "HIGH", "title": "Witness Protection Assessment", "description": "Evaluate need for witness protection programs for informants and potential witnesses."},
        ]
    },
    "stalking": {
        "keywords": ["stalk", "follow", "watch", "obsess", "harass", "track", "spy", "cyberstalk", "creep"],
        "risk_factor": 65,
        "category": "Stalking / Harassment",
        "analysis": "Obsessive behavioral patterns detected with fixation indicators. Risk of escalation from stalking to physical confrontation is significant.",
        "solutions": [
            {"priority": "HIGH", "title": "Restraining Order Enforcement", "description": "Strengthen protective orders and establish GPS monitoring for compliance verification."},
            {"priority": "HIGH", "title": "Psychological Intervention", "description": "Mandatory psychological evaluation and treatment for obsessive-compulsive behavioral patterns."},
            {"priority": "MEDIUM", "title": "Victim Support Services", "description": "Connect victim with support services including safety planning and counseling."},
        ]
    },
}


def analyze_behavior(text):
    """Analyze described behavior and return risk assessment with solutions."""
    text_lower = text.lower()
    detected_patterns = []
    total_risk = 0
    all_solutions = []
    analyses = []

    for pattern_name, pattern_data in BEHAVIOR_PATTERNS.items():
        matched_keywords = [kw for kw in pattern_data["keywords"] if kw in text_lower]
        if matched_keywords:
            detected_patterns.append({
                "pattern": pattern_data["category"],
                "confidence": min(95, 40 + len(matched_keywords) * 15),
                "keywords_detected": matched_keywords,
            })
            total_risk = max(total_risk, pattern_data["risk_factor"])
            analyses.append(pattern_data["analysis"])
            all_solutions.extend(pattern_data["solutions"])

    if not detected_patterns:
        return {
            "risk_score": random.randint(15, 35),
            "risk_level": "LOW",
            "detected_patterns": [],
            "analysis": "No significant criminal behavioral patterns detected in the described behavior. Continue standard monitoring protocols.",
            "solutions": [
                {"priority": "LOW", "title": "Routine Assessment", "description": "Maintain standard periodic behavioral assessment schedule."},
                {"priority": "LOW", "title": "Preventive Counseling", "description": "Consider preventive counseling to address any early warning signs."},
            ],
        }

    risk_level = "HIGH" if total_risk > 70 else ("MEDIUM" if total_risk > 40 else "LOW")

    return {
        "risk_score": total_risk + random.randint(-5, 5),
        "risk_level": risk_level,
        "detected_patterns": detected_patterns,
        "analysis": " ".join(analyses),
        "solutions": all_solutions,
    }


# ─────────────────────────────────────────────
# Legacy Mock Data Generators (for dashboard)
# ─────────────────────────────────────────────
def generate_risk_score():
    score = random.randint(30, 85)
    explanation = "Risk score calculated based on behavioral history, aggression markers, and social stability factors."
    if score > 75:
        explanation += " High risk detected due to recent escalation in impulsive behavior."
    elif score < 50:
        explanation += " Low risk indicated by consistent emotional stability and strong support systems."
    return {"score": score, "explanation": explanation}

def generate_psych_profile():
    traits = ["Aggression", "Narcissism", "Emotional Stability", "Dominance", "Impulsivity"]
    return {trait: random.randint(20, 90) for trait in traits}

def generate_recidivism_data():
    return [
        {"month": "1mo", "probability": random.randint(5, 15)},
        {"month": "3mo", "probability": random.randint(10, 25)},
        {"month": "6mo", "probability": random.randint(20, 45)},
        {"month": "9mo", "probability": random.randint(30, 55)},
        {"month": "12mo", "probability": random.randint(40, 70)},
    ]

def generate_crime_classification():
    return [
        {"type": "Violent", "value": random.randint(10, 50)},
        {"type": "Financial", "value": random.randint(5, 30)},
        {"type": "Organized", "value": random.randint(5, 20)},
        {"type": "Substance", "value": random.randint(10, 40)},
    ]

def generate_feature_importance():
    return [
        {"feature": "History of Violence", "impact": 0.35},
        {"feature": "Impulse Control", "impact": 0.25},
        {"feature": "Social Network", "impact": -0.15},
        {"feature": "Employment", "impact": -0.10},
        {"feature": "Substance Abuse", "impact": 0.15},
    ]


# ═════════════════════════════════════════════
# API Endpoints
# ═════════════════════════════════════════════

# Cases list
@app.route('/api/cases', methods=['GET'])
def get_cases():
    """Get list of all criminal cases (summary view)."""
    category = request.args.get('category', '')
    status = request.args.get('status', '')
    search = request.args.get('search', '').lower()

    cases = []
    for c in CRIMINAL_DATABASE:
        cases.append({
            "id": c["id"],
            "name": c["name"],
            "age": c["age"],
            "gender": c["gender"],
            "location": c["location"],
            "status": c["status"],
            "category": c["category"],
            "photo_placeholder": c["photo_placeholder"],
            "incident_count": len(c["criminal_history"]),
            "last_incident": c["last_incident"],
            "risk_base": c["risk_base"],
            "known_associates": c["known_associates"],
        })

    # Filters
    if category:
        cases = [c for c in cases if c["category"].lower() == category.lower()]
    if status:
        cases = [c for c in cases if c["status"].lower() == status.lower()]
    if search:
        cases = [c for c in cases if search in c["name"].lower() or search in c["id"].lower() or search in c["location"].lower()]

    return jsonify({"cases": cases, "total": len(cases)})


# Individual case detail with full analysis
@app.route('/api/cases/<case_id>', methods=['GET'])
def get_case_detail(case_id):
    """Get full analysis for a specific criminal case."""
    criminal = next((c for c in CRIMINAL_DATABASE if c["id"] == case_id), None)
    if not criminal:
        return jsonify({"error": "Case not found"}), 404

    analysis = generate_case_analysis(criminal)

    return jsonify({
        "criminal": {
            "id": criminal["id"],
            "name": criminal["name"],
            "age": criminal["age"],
            "gender": criminal["gender"],
            "location": criminal["location"],
            "status": criminal["status"],
            "category": criminal["category"],
            "photo_placeholder": criminal["photo_placeholder"],
            "criminal_history": criminal["criminal_history"],
            "known_associates": criminal["known_associates"],
            "last_incident": criminal["last_incident"],
            "description": criminal["description"],
        },
        "analysis": analysis,
    })


# Behavior analysis endpoint
@app.route('/api/analyze-behavior', methods=['POST'])
def post_analyze_behavior():
    """Analyze described criminal behavior and return risk + solutions."""
    data = request.json
    description = data.get('description', '')

    if not description.strip():
        return jsonify({"error": "Description is required"}), 400

    result = analyze_behavior(description)
    result["timestamp"] = time.time()

    return jsonify(result)


# Legacy endpoints (kept for dashboard overview)
@app.route('/api/risk-prediction', methods=['GET'])
def get_risk_prediction():
    return jsonify(generate_risk_score())

@app.route('/api/psych-profile', methods=['GET'])
def get_psych_profile():
    return jsonify(generate_psych_profile())

@app.route('/api/recidivism', methods=['GET'])
def get_recidivism():
    return jsonify(generate_recidivism_data())

@app.route('/api/classification', methods=['GET'])
def get_classification():
    return jsonify(generate_crime_classification())

@app.route('/api/feature-importance', methods=['GET'])
def get_feature_importance():
    return jsonify(generate_feature_importance())

@app.route('/api/qa', methods=['POST'])
def post_qa():
    data = request.json
    query = data.get('query', '')
    case_id = data.get('case_id', '')

    # If a case is selected, generate case-specific intelligence
    if case_id:
        criminal = next((c for c in CRIMINAL_DATABASE if c["id"] == case_id), None)
        if criminal:
            return jsonify(generate_case_qa_response(criminal, query))

    # Generic AI Reasoning (no case selected)
    responses = [
        "Based on behavioral analysis, the subject shows significant markers for high aggression and low empathy, suggesting a focus on impulsivity management.",
        "Psychological evaluation indicates a possible correlation between the substance use history and the observed pattern of financial crimes.",
        "The risk of recidivism is notably mitigated by the subject's recent enrollment in community-based rehabilitation programs.",
        "Analysis of court documents reveals a structured pattern in organizational crimes, pointing towards a high degree of premeditation.",
    ]

    return jsonify({
        "response": random.choice(responses),
        "reasoning": "Analysis performed using Criminal Behavioral Intelligence model v2.1.",
        "timestamp": time.time()
    })


def generate_case_qa_response(criminal, query):
    """Generate AI response specific to a criminal case based on user's query."""
    query_lower = query.lower()
    name = criminal["name"]
    psych = criminal["psych_base"]
    risk = criminal["risk_base"]
    history = ", ".join(criminal["criminal_history"])

    # Determine which aspect the user is asking about
    if any(kw in query_lower for kw in ["risk", "danger", "threat", "level", "score"]):
        risk_label = "HIGH" if risk > 70 else ("MODERATE" if risk > 45 else "LOW-MODERATE")
        response = (
            f"Risk Assessment for {name} ({criminal['id']}): Current risk level is {risk_label} at {risk}/100. "
            f"This score is derived from {len(criminal['criminal_history'])} documented incidents: {history}. "
        )
        if risk > 70:
            response += f"The combination of high aggression ({psych['Aggression']}/100) and low emotional stability ({psych['Emotional Stability']}/100) creates an elevated risk profile that requires immediate attention."
        elif risk > 45:
            response += f"While the subject shows some concerning traits, the moderate risk score suggests potential for behavioral correction with proper intervention."
        else:
            response += f"The subject's relatively stable emotional profile ({psych['Emotional Stability']}/100) and lower aggression markers ({psych['Aggression']}/100) suggest a declining risk trajectory."
        reasoning = f"Risk model v2.1 — {criminal['category']} offense profile analysis"

    elif any(kw in query_lower for kw in ["psych", "personality", "trait", "mental", "profile", "behavior"]):
        dominant_trait = max(psych, key=psych.get)
        weakest_trait = min(psych, key=psych.get)
        response = (
            f"Psychological Profile for {name}: The subject's dominant trait is {dominant_trait} ({psych[dominant_trait]}/100), "
            f"while {weakest_trait} ({psych[weakest_trait]}/100) represents the weakest area. "
            f"Full profile — Aggression: {psych['Aggression']}, Narcissism: {psych['Narcissism']}, "
            f"Emotional Stability: {psych['Emotional Stability']}, Dominance: {psych['Dominance']}, Impulsivity: {psych['Impulsivity']}. "
        )
        if psych["Aggression"] > 70 and psych["Impulsivity"] > 60:
            response += "The high aggression combined with impulsivity creates a volatile behavioral pattern with risk of sudden violent outbursts."
        elif psych["Narcissism"] > 70:
            response += "High narcissistic traits suggest manipulative tendencies and difficulty with authority compliance."
        elif psych["Emotional Stability"] < 40:
            response += "Low emotional stability requires psychological support and potentially medication management."
        reasoning = "Psychological profiling engine — Big Five + forensic trait analysis"

    elif any(kw in query_lower for kw in ["history", "crime", "incident", "record", "past", "offense"]):
        response = (
            f"Criminal History for {name} ({criminal['id']}): The subject has {len(criminal['criminal_history'])} documented incidents — {history}. "
            f"Last known incident: {criminal['last_incident']}. Category: {criminal['category']} offenses. "
            f"Known associates: {criminal['known_associates']}. Current status: {criminal['status']}. "
            f"{criminal['description']}"
        )
        reasoning = f"Criminal records database — case file {criminal['id']}"

    elif any(kw in query_lower for kw in ["solution", "recommend", "treatment", "help", "intervention", "what should", "what can"]):
        analysis = generate_case_analysis(criminal)
        solutions_text = []
        for sol in analysis["solutions"][:4]:
            solutions_text.append(f"[{sol['priority']}] {sol['title']}: {sol['description']}")
        response = (
            f"Recommended interventions for {name}:\n\n" + "\n\n".join(solutions_text)
        )
        reasoning = f"Solution engine — risk score {risk}, primary: {criminal['category']}"

    elif any(kw in query_lower for kw in ["recidivism", "reoffend", "again", "repeat", "future"]):
        analysis = generate_case_analysis(criminal)
        recid = analysis["recidivism"]
        response = (
            f"Recidivism forecast for {name}: Based on behavioral modeling, the probability of reoffense is "
            f"{recid[0]['probability']}% within 1 month, {recid[2]['probability']}% within 6 months, "
            f"and {recid[4]['probability']}% within 12 months. "
        )
        if risk > 70:
            response += "The high base risk score indicates significant probability of reoffense without active intervention."
        else:
            response += "The moderate-to-low base risk suggests that proper rehabilitation measures could substantially reduce these probabilities."
        reasoning = "Recidivism prediction model — time-series behavioral forecast"

    elif any(kw in query_lower for kw in ["associate", "network", "connection", "gang", "group"]):
        response = (
            f"Network Analysis for {name}: The subject has {criminal['known_associates']} known associates in the intelligence database. "
            f"Primary offense category is {criminal['category']}, suggesting involvement in {criminal['primary_type'].lower()} crime networks. "
        )
        if criminal["known_associates"] > 8:
            response += f"The large number of associates ({criminal['known_associates']}) indicates significant organizational involvement requiring network disruption strategies."
        elif criminal["known_associates"] > 3:
            response += "A moderate associate count suggests mid-level network involvement."
        else:
            response += "The limited associate count suggests the subject operates more independently."
        reasoning = "Criminal network intelligence — social graph analysis"

    else:
        # General summary about the criminal
        risk_label = "HIGH" if risk > 70 else ("MODERATE" if risk > 45 else "LOW")
        response = (
            f"Intelligence Summary for {name} ({criminal['id']}): {criminal['age']}-year-old {criminal['gender'].lower()}, "
            f"located in {criminal['location']}. Status: {criminal['status']}. "
            f"Risk level: {risk_label} ({risk}/100). Category: {criminal['category']} offenses. "
            f"{criminal['description']} "
            f"Criminal history includes {len(criminal['criminal_history'])} documented incidents. "
            f"Known associates: {criminal['known_associates']}. "
            f"Key psychological markers — Aggression: {psych['Aggression']}, Impulsivity: {psych['Impulsivity']}, "
            f"Emotional Stability: {psych['Emotional Stability']}."
        )
        reasoning = f"Full intelligence briefing — model v2.1, case {criminal['id']}"

    return {
        "response": response,
        "reasoning": reasoning,
        "timestamp": time.time(),
        "case_id": criminal["id"],
        "case_name": criminal["name"],
    }

@app.route('/api/health', methods=['GET'])
def health():
    return jsonify({"status": "healthy", "service": "CBIS-AI Backend", "cases_loaded": len(CRIMINAL_DATABASE)})


if __name__ == '__main__':
    app.run(debug=True, port=5000)
