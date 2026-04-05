import random
from typing import Literal

Difficulty = Literal["easy", "medium", "hard"]
Operator = Literal["+", "-"]

DIFFICULTY_RANGES: dict[str, tuple[int, int]] = {
    "easy": (1, 10),
    "medium": (1, 20),
    "hard": (1, 50),
}

OPERATORS: list[Operator] = ["+", "-"]


def generate_problem(difficulty: Difficulty) -> tuple[int, Operator, int, int]:
    """Generate a random math problem appropriate for children.

    Returns (operand_a, operator, operand_b, correct_answer).
    Subtraction results are always >= 0.
    """
    lo, hi = DIFFICULTY_RANGES[difficulty]
    operator: Operator = random.choice(OPERATORS)
    a = random.randint(lo, hi)
    b = random.randint(lo, hi)

    if operator == "-":
        # Ensure a >= b so the answer is never negative
        a, b = max(a, b), min(a, b)

    answer = a + b if operator == "+" else a - b
    return a, operator, b, answer
