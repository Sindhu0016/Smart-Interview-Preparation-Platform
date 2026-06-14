import json
from sqlalchemy import inspect, text

from app.auth.jwt import hash_password
from app.database import SessionLocal, engine, Base
from app.models.coding import CodingChallenge
from app.models.skill import Skill
from app.models.user import User
from app.services.openai_service import LANGUAGE_STARTERS

SKILLS = [
    "Python", "Java", "SQL", "DBMS", "OOPs",
    "Data Structures", "System Design", "Machine Learning",
]

LANGUAGES = ["python", "javascript", "java", "cpp", "c"]

CHALLENGE_TEMPLATES = [
    ("Two Sum", "Given an array of integers and a target, return indices of two numbers that add up to target.", "easy"),
    ("Reverse String", "Reverse a given string without using built-in reverse if possible.", "easy"),
    ("Binary Search", "Implement binary search on a sorted array. Return index or -1.", "medium"),
    ("Linked List Cycle", "Detect if a linked list has a cycle.", "medium"),
    ("Valid Palindrome", "Check if a string is a palindrome ignoring non-alphanumeric characters.", "easy"),
    ("Max Subarray Sum", "Find the maximum sum of a contiguous subarray (Kadane's algorithm).", "medium"),
    ("Merge Sorted Arrays", "Merge two sorted arrays into one sorted array.", "medium"),
    ("Factorial", "Compute factorial of a non-negative integer n.", "easy"),
    ("Prime Number", "Check if a number is prime.", "easy"),
    ("Fibonacci", "Return the nth Fibonacci number.", "easy"),
    ("Anagram Check", "Determine if two strings are anagrams.", "easy"),
    ("Remove Duplicates", "Remove duplicates from an array and return new length.", "medium"),
    ("Rotate Array", "Rotate an array to the right by k steps.", "medium"),
    ("Valid Parentheses", "Check if a string of brackets is valid.", "medium"),
    ("Climbing Stairs", "Count ways to climb n stairs taking 1 or 2 steps.", "medium"),
]


def migrate_schema():
    Base.metadata.create_all(bind=engine)
    inspector = inspect(engine)
    if "coding_challenges" in inspector.get_table_names():
        cols = [c["name"] for c in inspector.get_columns("coding_challenges")]
        if "language" not in cols:
            with engine.connect() as conn:
                conn.execute(text("ALTER TABLE coding_challenges ADD COLUMN language VARCHAR(30) DEFAULT 'python'"))
                conn.commit()


def seed():
    migrate_schema()
    db = SessionLocal()

    try:
        if not db.query(User).filter(User.email == "admin@interviewprep.com").first():
            db.add(
                User(
                    name="Admin",
                    email="admin@interviewprep.com",
                    password=hash_password("admin123"),
                    role="admin",
                )
            )

        for skill_name in SKILLS:
            if not db.query(Skill).filter(Skill.skill_name == skill_name).first():
                db.add(Skill(skill_name=skill_name))

        for lang in LANGUAGES:
            starter = LANGUAGE_STARTERS.get(lang, LANGUAGE_STARTERS["python"])
            for title, description, difficulty in CHALLENGE_TEMPLATES:
                exists = (
                    db.query(CodingChallenge)
                    .filter(CodingChallenge.title == title, CodingChallenge.language == lang)
                    .first()
                )
                if not exists:
                    db.add(
                        CodingChallenge(
                            title=title,
                            description=description,
                            difficulty=difficulty,
                            language=lang,
                            starter_code=starter,
                            test_cases=json.dumps([{"input": "", "expected": ""}]),
                        )
                    )

        db.commit()
        print("Database seeded successfully!")
        print("Admin login: admin@interviewprep.com / admin123")
    finally:
        db.close()


if __name__ == "__main__":
    seed()
