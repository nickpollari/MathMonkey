import random
from typing import Literal

from fastapi import APIRouter, HTTPException, Query

from app.config import settings
from app.models import AnswerRequest, AnswerResponse, ProblemResponse
from app.problem import Difficulty, generate_problem
from app.verification import sign_problem, verify_and_extract

router = APIRouter()

CORRECT_MESSAGES = [
    "Amazing! You nailed it!",
    "Fantastic work! Keep it up!",
    "You're a math superstar!",
    "Brilliant! That's exactly right!",
    "Wow, you're on fire!",
    "Perfect! Nothing can stop you!",
]

WRONG_MESSAGES = [
    "Not quite — but you'll get the next one!",
    "Good try! Keep going!",
    "Almost! Practice makes perfect.",
    "Don't give up — you're doing great!",
    "Nice effort! Let's try another one.",
]


@router.get("/problem", response_model=ProblemResponse)
def get_problem(
    difficulty: Difficulty = Query(default="easy"),
) -> ProblemResponse:
    a, op, b, answer = generate_problem(difficulty)
    token = sign_problem(a, op, b, answer, settings.secret_key)
    return ProblemResponse(
        operand_a=a,
        operator=op,
        operand_b=b,
        token=token,
        difficulty=difficulty,
    )


@router.post("/answer", response_model=AnswerResponse)
def check_answer(body: AnswerRequest) -> AnswerResponse:
    correct_answer = verify_and_extract(body.token, settings.secret_key)
    if correct_answer is None:
        raise HTTPException(status_code=400, detail="Invalid or tampered token.")

    is_correct = body.answer == correct_answer
    message = random.choice(CORRECT_MESSAGES if is_correct else WRONG_MESSAGES)

    return AnswerResponse(
        correct=is_correct,
        correct_answer=correct_answer,
        message=message,
    )
