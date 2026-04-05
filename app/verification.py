import base64
import hashlib
import hmac


def sign_problem(a: int, op: str, b: int, answer: int, secret: str) -> str:
    """Create a signed token encoding the problem and its correct answer.

    Token format: base64url(payload).hmac_hex
    The payload embeds the correct answer so the server remains stateless.
    """
    payload = f"{a}:{op}:{b}:{answer}"
    encoded = base64.urlsafe_b64encode(payload.encode()).decode()
    mac = hmac.new(secret.encode(), payload.encode(), hashlib.sha256).hexdigest()
    return f"{encoded}.{mac}"


def verify_and_extract(token: str, secret: str) -> int | None:
    """Verify the token HMAC and return the correct answer, or None if invalid.

    Uses hmac.compare_digest to prevent timing attacks.
    Returns None on any tampering, malformed input, or unexpected error.
    """
    try:
        encoded_payload, received_mac = token.rsplit(".", 1)
        payload = base64.urlsafe_b64decode(encoded_payload).decode()
        expected_mac = hmac.new(secret.encode(), payload.encode(), hashlib.sha256).hexdigest()
        if not hmac.compare_digest(expected_mac, received_mac):
            return None
        parts = payload.split(":")
        return int(parts[3])
    except Exception:
        return None
