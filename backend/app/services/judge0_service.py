import json
import httpx

from app.config import settings


async def run_code(code: str, language_id: int, test_cases: str | None) -> dict:
    if not test_cases:
        return {"passed": True, "message": "Code submitted (no test cases configured)", "output": None}

    try:
        cases = json.loads(test_cases)
    except json.JSONDecodeError:
        return {"passed": False, "message": "Invalid test case configuration", "output": None}

    if not settings.judge0_api_key:
        # Local fallback: simple Python exec for demo
        if language_id == 71:
            try:
                exec_globals: dict = {}
                exec(code, exec_globals)
                return {"passed": True, "message": "Code executed locally (Judge0 not configured)", "output": "OK"}
            except Exception as e:
                return {"passed": False, "message": str(e), "output": None}
        return {"passed": True, "message": "Submitted (configure Judge0 for full validation)", "output": None}

    headers = {
        "Content-Type": "application/json",
        "x-rapidapi-key": settings.judge0_api_key,
        "x-rapidapi-host": "judge0-ce.p.rapidapi.com",
    }

    all_passed = True
    last_output = None

    async with httpx.AsyncClient() as client:
        for case in cases:
            stdin = case.get("input", "")
            expected = case.get("expected", "")

            submission = await client.post(
                f"{settings.judge0_api_url}/submissions?base64_encoded=false&wait=true",
                headers=headers,
                json={"source_code": code, "language_id": language_id, "stdin": stdin},
                timeout=30.0,
            )
            result = submission.json()
            stdout = (result.get("stdout") or "").strip()
            last_output = stdout

            if stdout != str(expected).strip():
                all_passed = False
                break

    return {
        "passed": all_passed,
        "message": "All test cases passed" if all_passed else "Some test cases failed",
        "output": last_output,
    }
