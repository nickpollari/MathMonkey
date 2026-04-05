import pytest
from app.verification import sign_problem, verify_and_extract

SECRET = "test-secret-key"


def test_round_trip_returns_correct_answer():
    token = sign_problem(7, "+", 3, 10, SECRET)
    result = verify_and_extract(token, SECRET)
    assert result == 10


def test_round_trip_subtraction():
    token = sign_problem(8, "-", 3, 5, SECRET)
    result = verify_and_extract(token, SECRET)
    assert result == 5


def test_tampered_hmac_returns_none():
    token = sign_problem(5, "+", 5, 10, SECRET)
    payload_part, _ = token.rsplit(".", 1)
    tampered = f"{payload_part}.deadbeef1234"
    assert verify_and_extract(tampered, SECRET) is None


def test_tampered_payload_returns_none():
    token = sign_problem(5, "+", 5, 10, SECRET)
    import base64
    _, mac = token.rsplit(".", 1)
    # Encode a different payload but keep original MAC
    fake_payload = base64.urlsafe_b64encode(b"5:+:5:999").decode()
    tampered = f"{fake_payload}.{mac}"
    assert verify_and_extract(tampered, SECRET) is None


def test_malformed_token_returns_none():
    assert verify_and_extract("not-a-valid-token", SECRET) is None
    assert verify_and_extract("", SECRET) is None
    assert verify_and_extract("onlyone", SECRET) is None


def test_wrong_secret_returns_none():
    token = sign_problem(4, "+", 6, 10, SECRET)
    assert verify_and_extract(token, "wrong-secret") is None
