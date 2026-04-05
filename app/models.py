from pydantic import BaseModel
from typing import Literal


class ProblemResponse(BaseModel):
    operand_a: int
    operator: Literal["+", "-"]
    operand_b: int
    token: str
    difficulty: Literal["easy", "medium", "hard"]


class AnswerRequest(BaseModel):
    answer: int
    token: str


class AnswerResponse(BaseModel):
    correct: bool
    correct_answer: int
    message: str
