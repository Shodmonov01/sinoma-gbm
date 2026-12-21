"""Work accounts use a single-use invitation and a verified Telegram identity."""
import hashlib
import hmac
import re
import secrets
import time

SCHEMA = """
CREATE TABLE IF NOT EXISTS staff_access(
    user_id INTEGER NOT NULL UNIQUE REFERENCES users(id),
    login TEXT NOT NULL UNIQUE,
    activation_hash TEXT UNIQUE,
    expires INTEGER NOT NULL,
    password_hash TEXT,
    failures INTEGER NOT NULL DEFAULT 0,
    retry_at INTEGER NOT NULL DEFAULT 0
);
CREATE UNIQUE INDEX IF NOT EXISTS staff_login_ci ON staff_access(LOWER(login));
"""
INVITE_TTL = 7 * 86400


def issue_code(db, user_id):
    code = secrets.token_urlsafe(18)
    expires = int(time.time()) + INVITE_TTL
    result = db.execute("""UPDATE staff_access SET activation_hash=?, expires=?, password_hash=NULL,
                         failures=0, retry_at=0 WHERE user_id=?""",
                        (hashlib.sha256(code.encode()).hexdigest(), expires, user_id))
    if result.rowcount != 1:
        raise ValueError("account")
    db.execute("DELETE FROM sessions WHERE user_id=?", (user_id,))
    db.execute("DELETE FROM invites WHERE user_id=?", (user_id,))
    db.execute("UPDATE users SET telegram=NULL WHERE id=?", (user_id,))
    return code, expires


def password_hash(password, salt):
    derived = hashlib.scrypt(password.encode(), salt=bytes.fromhex(salt),
                             n=2**15, r=8, p=3, dklen=32, maxmem=64*1024*1024)
    return f"scrypt-v1:{salt}:{derived.hex()}"


def authenticate(db, identity, data):
    """Call inside a write transaction, after checking Telegram initData if present."""
    login = data.get("login", "")
    password = data.get("password", "")
    code = data.get("invite", "")
    invalid = (None, "invalid_login", 403)
    if not all(isinstance(s, str) and len(s) <= 256 for s in (login, password, code)):
        return invalid
    login, code = login.strip().lower(), code.strip()
    linked = db.execute("SELECT * FROM users WHERE telegram=?", (identity,)).fetchone() if identity else None
    if not login and not password and not code:
        if linked and linked["role"] == "lead":
            return linked, None, 200
        return None, "password_required" if linked else "invite_required", 403
    if not re.fullmatch("[a-z0-9_.-]{1,64}", login):
        return invalid
    row = db.execute("""SELECT users.*, a.activation_hash, a.expires, a.password_hash, a.failures, a.retry_at
                        FROM staff_access a JOIN users ON users.id=a.user_id WHERE LOWER(a.login)=?""", (login,)).fetchone()
    now = int(time.time())
    if code:
        if not identity:
            return None, "telegram_required", 403
        if linked:
            return None, "telegram_linked", 403
        if not row or row["telegram"] or not row["activation_hash"] or row["expires"] <= now or not hmac.compare_digest(
                row["activation_hash"], hashlib.sha256(code.encode()).hexdigest()):
            return None, "invite_invalid", 403
        if len(password.strip()) < 10 or password.casefold() in (login.casefold(), code.casefold()):
            return None, "password_weak", 400
        encoded = password_hash(password, secrets.token_hex(16))
        db.execute("UPDATE users SET telegram=? WHERE id=?", (identity, row["id"]))
        db.execute("""UPDATE staff_access SET activation_hash=NULL, expires=0, password_hash=?,
                      failures=0, retry_at=0 WHERE user_id=?""", (encoded, row["id"]))
        return row, None, 200
    if not identity and (not row or row["role"] != "plant"):
        return None, "telegram_required", 403
    if not row or not row["password_hash"] or (identity and row["telegram"] != identity):
        return invalid
    if row["retry_at"] > now:
        return None, "login_limited", 429
    stored = row["password_hash"]
    if not hmac.compare_digest(stored, password_hash(password, stored.split(":")[1])):
        attempts = row["failures"] + 1
        db.execute("UPDATE staff_access SET failures=?, retry_at=? WHERE user_id=?",
                   (attempts % 5, now + 300 if attempts >= 5 else 0, row["id"]))
        return invalid
    db.execute("UPDATE staff_access SET failures=0, retry_at=0 WHERE user_id=?", (row["id"],))
    return row, None, 200
