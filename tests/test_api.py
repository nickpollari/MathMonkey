import pytest
from fastapi.testclient import TestClient

from app.main import app
from app.problem import DIFFICULTY_RANGES
from app.verification import sign_problem

client = TestClient(app)


def test_index_returns_html():
    response = client.get("/")
    assert response.status_code == 200
    assert "text/html" in response.headers["content-type"]
    assert "MathMonkey" in response.text


def test_get_problem_default_difficulty():
    response = client.get("/api/problem")
    assert response.status_code == 200
    data = response.json()
    assert "operand_a" in data
    assert "operator" in data
    assert "operand_b" in data
    assert "token" in data
    assert data["difficulty"] == "easy"
    assert data["operator"] in ("+", "-")


@pytest.mark.parametrize("difficulty", ["easy", "medium", "hard"])
def test_get_problem_difficulty_ranges(difficulty):
    lo, hi = DIFFICULTY_RANGES[difficulty]
    response = client.get(f"/api/problem?difficulty={difficulty}")
    assert response.status_code == 200
    data = response.json()
    assert lo <= data["operand_a"] <= hi
    assert lo <= data["operand_b"] <= hi
    assert data["difficulty"] == difficulty


def test_correct_answer_returns_true():
    problem = client.get("/api/problem?difficulty=easy").json()
    a, op, b = problem["operand_a"], problem["operator"], problem["operand_b"]
    correct = a + b if op == "+" else a - b

    response = client.post("/api/answer", json={"answer": correct, "token": problem["token"]})
    assert response.status_code == 200
    data = response.json()
    assert data["correct"] is True
    assert data["correct_answer"] == correct
    assert isinstance(data["message"], str)


def test_wrong_answer_returns_false():
    problem = client.get("/api/problem?difficulty=easy").json()
    a, op, b = problem["operand_a"], problem["operator"], problem["operand_b"]
    correct = a + b if op == "+" else a - b
    wrong = correct + 999

    response = client.post("/api/answer", json={"answer": wrong, "token": problem["token"]})
    assert response.status_code == 200
    data = response.json()
    assert data["correct"] is False
    assert data["correct_answer"] == correct


def test_tampered_token_returns_400():
    response = client.post(
        "/api/answer",
        json={"answer": 10, "token": "fake.tampered"},
    )
    assert response.status_code == 400


def test_empty_token_returns_400():
    response = client.post("/api/answer", json={"answer": 5, "token": ""})
    assert response.status_code == 400


def test_invalid_difficulty_returns_422():
    response = client.get("/api/problem?difficulty=extreme")
    assert response.status_code == 422
