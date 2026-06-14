import json
import random
import re
import time
from openai import OpenAI

from app.config import settings

client = OpenAI(api_key=settings.openai_api_key) if settings.openai_api_key else None

LANGUAGE_STARTERS = {
    "python": "def solution():\n    # Write your code here\n    pass",
    "javascript": "function solution() {\n    // Write your code here\n}\n",
    "java": "class Solution {\n    public static void main(String[] args) {\n        // Write your code here\n    }\n}\n",
    "cpp": "#include <iostream>\nusing namespace std;\n\nint main() {\n    // Write your code here\n    return 0;\n}\n",
    "c": "#include <stdio.h>\n\nint main() {\n    // Write your code here\n    return 0;\n}\n",
}

JUDGE0_LANGUAGE_IDS = {
    "python": 71,
    "javascript": 63,
    "java": 62,
    "cpp": 54,
    "c": 50,
}

FALLBACK_MOCK_QUESTIONS = {
    "Python": [
        "Explain the difference between list and tuple in Python.",
        "What are Python decorators and when would you use them?",
        "How does Python memory management work?",
        "Explain *args and **kwargs with an example.",
    ],
    "Java": [
        "Explain the difference between abstract class and interface.",
        "What is the JVM and how does garbage collection work?",
        "Compare ArrayList vs LinkedList.",
        "What are Java streams and their benefits?",
    ],
    "SQL": [
        "Explain INNER JOIN vs LEFT JOIN.",
        "What is database normalization and why is it used?",
        "How do indexes improve query performance?",
        "Explain ACID properties in databases.",
    ],
    "Data Structures": [
        "When would you use a hash map over an array?",
        "Explain time complexity of binary search.",
        "Compare stack and queue use cases.",
        "How does a binary tree help in searching?",
    ],
}


def _parse_json(content: str, fallback):
    try:
        match = re.search(r"[\[{].*[\]}]", content, re.DOTALL)
        if match:
            return json.loads(match.group())
    except json.JSONDecodeError:
        pass
    return fallback


def generate_questions(skill_name: str, difficulty: str, count: int = 10) -> list[str]:
    """Admin-only bulk generation — not exposed to students."""
    seen: list[str] = []
    result = []
    for _ in range(count):
        q = generate_unique_interview_question(skill_name, difficulty, seen)
        seen.append(q)
        result.append(q)
    return result


def generate_unique_interview_question(
    skill_name: str | None,
    difficulty: str,
    previous_questions: list[str] | None = None,
) -> str:
    previous_questions = previous_questions or []
    topic = skill_name or "general programming"

    if client:
        avoid = ""
        if previous_questions:
            recent = previous_questions[-8:]
            avoid = " Do NOT repeat or rephrase these previously asked questions: " + " | ".join(recent)

        prompt = (
            f"Generate ONE unique {difficulty} difficulty interview question for '{topic}'. "
            f"Make it fresh and different every time. Session id: {time.time()}.{random.randint(1000, 9999)}."
            f"{avoid} Return ONLY the question text."
        )
        response = client.chat.completions.create(
            model="gpt-4o-mini",
            messages=[{"role": "user", "content": prompt}],
            temperature=0.95,
        )
        question = (response.choices[0].message.content or "").strip()
        if question and question not in previous_questions:
            return question

    pool = FALLBACK_MOCK_QUESTIONS.get(topic, [
        f"Explain a core {topic} concept used in real projects.",
        f"Describe a challenging {topic} problem you would solve step by step.",
        f"What best practices matter most in {topic}?",
        f"Compare two important approaches in {topic}.",
    ])
    available = [q for q in pool if q not in previous_questions] or pool
    return random.choice(available)


def generate_mcq(skill_name: str, category: str, difficulty: str) -> dict:
    """category: 'concept' or 'coding'"""
    if client:
        prompt = (
            f"Create ONE unique multiple-choice {category} question for skill '{skill_name}' "
            f"at {difficulty} difficulty. Session: {time.time()}. "
            "Return JSON: question (string), options (array of exactly 4 strings), "
            "correct_index (0-3 integer), explanation (string)."
        )
        response = client.chat.completions.create(
            model="gpt-4o-mini",
            messages=[{"role": "user", "content": prompt}],
            temperature=0.9,
        )
        content = response.choices[0].message.content or "{}"
        data = _parse_json(content, {})
        if data.get("question") and len(data.get("options", [])) == 4:
            return {
                "question": data["question"],
                "options": data["options"],
                "correct_index": int(data.get("correct_index", 0)),
                "explanation": data.get("explanation", ""),
                "category": category,
                "skill": skill_name,
            }

    if category == "coding":
        questions = [
            {
                "question": f"What is the time complexity of binary search?",
                "options": ["O(n)", "O(log n)", "O(n log n)", "O(1)"],
                "correct_index": 1,
                "explanation": "Binary search halves the search space each step → O(log n).",
            },
            {
                "question": f"Which data structure uses LIFO order?",
                "options": ["Queue", "Stack", "Tree", "Graph"],
                "correct_index": 1,
                "explanation": "Stack is Last-In-First-Out.",
            },
        ]
    else:
        questions = [
            {
                "question": f"Which principle helps reduce data redundancy in {skill_name}?",
                "options": ["Indexing", "Normalization", "Sharding", "Caching"],
                "correct_index": 1,
                "explanation": "Normalization reduces redundancy in relational design.",
            },
            {
                "question": f"What is a key benefit of mastering {skill_name} for interviews?",
                "options": ["Better UI design", "Stronger problem-solving", "Faster typing", "More storage"],
                "correct_index": 1,
                "explanation": "Core skills improve structured problem-solving in interviews.",
            },
        ]

    q = random.choice(questions)
    q["category"] = category
    q["skill"] = skill_name
    return q


def generate_coding_challenge(language: str, difficulty: str, previous_titles: list[str] | None = None) -> dict:
    previous_titles = previous_titles or []
    lang = language.lower()
    starter = LANGUAGE_STARTERS.get(lang, LANGUAGE_STARTERS["python"])

    if client:
        prompt = (
            f"Generate ONE unique {difficulty} coding challenge for {language}. "
            f"Session: {time.time()}.{random.randint(1000, 9999)}. "
            "Return JSON: title, description (problem statement only, no solution). "
            f"Avoid titles: {previous_titles[-5:] if previous_titles else 'none'}"
        )
        response = client.chat.completions.create(
            model="gpt-4o-mini",
            messages=[{"role": "user", "content": prompt}],
            temperature=0.9,
        )
        data = _parse_json(response.choices[0].message.content or "{}", {})
        if data.get("title") and data.get("description"):
            return {
                "title": data["title"],
                "description": data["description"],
                "difficulty": difficulty,
                "language": lang,
                "starter_code": starter,
                "language_id": JUDGE0_LANGUAGE_IDS.get(lang, 71),
                "ai_generated": True,
            }

    fallbacks = [
        {"title": "Find Maximum Element", "description": "Write a program that finds the maximum value in an array of integers."},
        {"title": "Count Vowels", "description": "Write a program that counts vowels in a given string."},
        {"title": "Palindrome Check", "description": "Determine whether a given string is a palindrome."},
        {"title": "Sum of Digits", "description": "Calculate the sum of digits of a given positive integer."},
        {"title": "Factorial", "description": "Compute factorial of a non-negative integer n."},
        {"title": "FizzBuzz", "description": "Print numbers 1 to n. Multiples of 3 → Fizz, 5 → Buzz, both → FizzBuzz."},
        {"title": "Reverse Array", "description": "Reverse an array of integers in-place or using a new array."},
        {"title": "Prime Check", "description": "Check whether a given number is prime."},
    ]
    available = [f for f in fallbacks if f["title"] not in previous_titles] or fallbacks
    chosen = random.choice(available)
    return {
        **chosen,
        "difficulty": difficulty,
        "language": lang,
        "starter_code": starter,
        "language_id": JUDGE0_LANGUAGE_IDS.get(lang, 71),
        "ai_generated": True,
    }


def evaluate_answer(question: str, answer: str) -> dict:
    if not client:
        return {
            "feedback": "Good attempt. Add more depth, examples, and structure to strengthen your answer.",
            "score": 7.0,
            "technical_score": 7.0,
            "communication_score": 7.0,
            "confidence_score": 7.0,
            "missing_points": ["More technical depth", "Concrete examples"],
        }

    prompt = (
        f"Evaluate this interview answer.\n\nQuestion: {question}\nAnswer: {answer}\n\n"
        "Return JSON with: feedback (string), score (0-10), technical_score (0-10), "
        "communication_score (0-10), confidence_score (0-10), missing_points (array of strings)."
    )
    response = client.chat.completions.create(
        model="gpt-4o-mini",
        messages=[{"role": "user", "content": prompt}],
        temperature=0.3,
    )
    content = response.choices[0].message.content or "{}"
    data = _parse_json(content, {})
    if data:
        return data
    return {
        "feedback": "Answer reviewed. Keep practicing!",
        "score": 6.0,
        "technical_score": 6.0,
        "communication_score": 6.0,
        "confidence_score": 6.0,
        "missing_points": [],
    }


def analyze_resume(resume_text: str) -> dict:
    if not client:
        return {
            "ats_score": 75.0,
            "extracted_skills": ["Python", "SQL"],
            "extracted_projects": ["Sample Project"],
            "missing_keywords": ["Docker", "REST API", "Git"],
            "generated_questions": [],
            "recommendations": ["Add more technical keywords", "Include measurable achievements"],
        }

    prompt = (
        f"Analyze this resume for ATS and interview prep:\n\n{resume_text[:4000]}\n\n"
        "Return JSON with: ats_score (0-100), extracted_skills (array), "
        "extracted_projects (array), missing_keywords (array), "
        "generated_questions (array of 5), recommendations (array)."
    )
    response = client.chat.completions.create(
        model="gpt-4o-mini",
        messages=[{"role": "user", "content": prompt}],
        temperature=0.3,
    )
    content = response.choices[0].message.content or "{}"
    data = _parse_json(content, {})
    if data:
        data["generated_questions"] = []
        return data
    return {
        "ats_score": 70.0,
        "extracted_skills": [],
        "extracted_projects": [],
        "missing_keywords": [],
        "generated_questions": [],
        "recommendations": [],
    }


def company_specific_questions(company: str, skills: list[str]) -> list[str]:
    if not client:
        return [f"What makes you a fit for {company}?"]

    skill_list = ", ".join(skills) if skills else "general software engineering"
    prompt = (
        f"Generate 8 interview questions for {company} focusing on: {skill_list}. "
        "Return JSON array of strings."
    )
    response = client.chat.completions.create(
        model="gpt-4o-mini",
        messages=[{"role": "user", "content": prompt}],
        temperature=0.7,
    )
    content = response.choices[0].message.content or "[]"
    data = _parse_json(content, [])
    return data if isinstance(data, list) else [f"Why do you want to work at {company}?"]


def get_learning_recommendations(weak_skills: list[str]) -> list[str]:
    if not weak_skills:
        return ["Keep practicing across all selected skills."]
    if not client:
        return [f"Review fundamentals of {skill}" for skill in weak_skills[:3]]

    prompt = (
        f"Student scored low in: {', '.join(weak_skills)}. "
        "Return JSON array of 5 specific topic recommendations."
    )
    response = client.chat.completions.create(
        model="gpt-4o-mini",
        messages=[{"role": "user", "content": prompt}],
        temperature=0.5,
    )
    content = response.choices[0].message.content or "[]"
    data = _parse_json(content, [])
    return data if isinstance(data, list) else [f"Study {skill} fundamentals" for skill in weak_skills]
