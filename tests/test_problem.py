import pytest
from app.problem import generate_problem, DIFFICULTY_RANGES


@pytest.mark.parametrize("difficulty", ["easy", "medium", "hard"])
def test_answers_never_negative(difficulty):
    for _ in range(1000):
        _, _, _, answer = generate_problem(difficulty)
        assert answer >= 0, f"Got negative answer {answer} for difficulty={difficulty}"


@pytest.mark.parametrize("difficulty", ["easy", "medium", "hard"])
def test_operands_in_range(difficulty):
    lo, hi = DIFFICULTY_RANGES[difficulty]
    for _ in range(500):
        a, _, b, _ = generate_problem(difficulty)
        assert lo <= a <= hi, f"operand_a={a} out of range [{lo}, {hi}]"
        assert lo <= b <= hi, f"operand_b={b} out of range [{lo}, {hi}]"


def test_subtraction_always_a_ge_b():
    for _ in range(1000):
        a, op, b, _ = generate_problem("medium")
        if op == "-":
            assert a >= b, f"Subtraction with a={a} < b={b}"


def test_both_operators_appear():
    operators = {op for _, op, _, _ in (generate_problem("easy") for _ in range(200))}
    assert "+" in operators
    assert "-" in operators


@pytest.mark.parametrize("difficulty", ["easy", "medium", "hard"])
def test_answer_is_correct(difficulty):
    for _ in range(200):
        a, op, b, answer = generate_problem(difficulty)
        expected = a + b if op == "+" else a - b
        assert answer == expected
