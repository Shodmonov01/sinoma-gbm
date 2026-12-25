"""Telegram onboarding and optional browser credentials. Mutations run in a write transaction."""
import hashlib
import hmac
import re
import secrets
import time

import workflow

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
CREATE TABLE IF NOT EXISTS telegram_handles(
    user_id INTEGER NOT NULL UNIQUE REFERENCES users(id),
    handle TEXT NOT NULL UNIQUE,
    assigned_at INTEGER NOT NULL,
    expires INTEGER NOT NULL
);
CREATE TABLE IF NOT EXISTS admin_grants(
    user_id INTEGER NOT NULL UNIQUE REFERENCES users(id),
    granted_by INTEGER NOT NULL REFERENCES users(id),
    granted_at INTEGER NOT NULL
);
CREATE TABLE IF NOT EXISTS access_requests(
    telegram TEXT PRIMARY KEY, request_id TEXT NOT NULL UNIQUE, name TEXT NOT NULL,
    handle TEXT, created INTEGER NOT NULL, rejected_until INTEGER NOT NULL DEFAULT 0
);
"""
INVITE_TTL = 7 * 86400


def normalize_handle(value):
    if not isinstance(value, str):
        raise ValueError("handle_invalid")
    value = value.strip().removeprefix("@")
    if not re.fullmatch("[a-zA-Z0-9_]{1,32}", value) or value.isdigit():
        raise ValueError("handle_invalid")
    return value.lower()


def assign_handle(db, user_id, handle, ttl=INVITE_TTL):
    handle = normalize_handle(handle)
    now = int(time.time())
    if db.execute("SELECT 1 FROM telegram_handles WHERE handle=? AND user_id<>?",
                  (handle, user_id)).fetchone():
        raise ValueError("handle_taken")
    db.execute("""INSERT INTO telegram_handles(user_id,handle,assigned_at,expires) VALUES(?,?,?,?)
                  ON CONFLICT(user_id) DO UPDATE SET handle=excluded.handle,
                  assigned_at=excluded.assigned_at, expires=excluded.expires""",
               (user_id, handle, now, now + ttl))


def request_status(db, identity):
    row = db.execute("SELECT rejected_until FROM access_requests WHERE telegram=?", (identity,)).fetchone()
    if row:
        if not row["rejected_until"]:
            return "request_pending"
        if row["rejected_until"] > time.time():
            return "request_rejected"
    return None


def request_access(db, identity, username, name):
    if db.execute("SELECT 1 FROM users WHERE telegram=?", (identity,)).fetchone():
        return {"status": "already_linked"}
    status = request_status(db, identity)
    if status:
        return {"status": status}
    handle = normalize_handle(username) if username else None
    db.execute("""INSERT INTO access_requests(telegram,request_id,name,handle,created)
                  VALUES(?,?,?,?,?) ON CONFLICT(telegram) DO UPDATE SET request_id=excluded.request_id,
                  name=excluded.name,handle=excluded.handle,created=excluded.created,rejected_until=0""",
               (identity, secrets.token_hex(16), name, handle, int(time.time())))
    return {"status": "request_pending"}


def new_user(db, name, role, plant=None):
    if role not in ('manager', 'viewer', 'plant') or (role == 'plant' and plant not in (1, 2)):
        raise ValueError("role_invalid")
    if not isinstance(name, str) or not name.strip() or len(name) > 100:
        raise ValueError("name_invalid")
    user_id = db.execute("INSERT INTO users(name,role,plant) VALUES(?,?,?) RETURNING id",
                         (name.strip(), role, plant if role == 'plant' else None)).fetchone()["id"]
    db.execute("INSERT INTO staff_access(user_id,login,expires) VALUES(?,?,0)", (user_id, f"#{user_id}"))
    return user_id


def grant_admin(db, user_id, actor_id):
    # Preserve the underlying position (including a dispatcher's plant) for demotion.
    db.execute("INSERT INTO admin_grants(user_id,granted_by,granted_at) VALUES(?,?,?)",
               (user_id, actor_id, int(time.time())))
    db.execute("DELETE FROM sessions WHERE user_id=?", (user_id,))


def decide(db, data, actor_id):
    request_id = data.get("request")
    if not isinstance(request_id, str):
        raise ValueError("request_closed")
    request = db.execute("SELECT * FROM access_requests WHERE request_id=? AND rejected_until=0",
                         (request_id,)).fetchone()
    if not request:
        raise ValueError("request_closed")
    if data["action"] == "reject":
        db.execute("UPDATE access_requests SET rejected_until=? WHERE request_id=?",
                   (int(time.time()) + 86400, request_id))
        return {"ok": True}
    identity = request["telegram"]
    if db.execute("SELECT 1 FROM users WHERE telegram=?", (identity,)).fetchone():
        raise ValueError("request_closed")
    if "id" in data:
        user_id = data["id"]
        if type(user_id) is not int:
            raise ValueError("access")
        row = db.execute("""SELECT u.id FROM users u JOIN staff_access a ON a.user_id=u.id
                            LEFT JOIN telegram_handles h ON h.user_id=u.id
                            WHERE u.id=? AND u.telegram IS NULL AND u.role IN ('manager','viewer','plant')
                            AND NOT EXISTS (SELECT 1 FROM admin_grants g WHERE g.user_id=u.id)
                            AND (h.handle IS NULL OR h.expires<=?)""", (user_id, int(time.time()))).fetchone()
        if not row:
            raise ValueError("telegram_linked")
        db.execute("DELETE FROM telegram_handles WHERE user_id=?", (user_id,))
    else:
        role = data.get("role")
        user_id = new_user(db, request["name"], "viewer" if role == "lead" else role, data.get("plant"))
        if role == "lead":
            grant_admin(db, user_id, actor_id)
    if request["handle"]:
        assign_handle(db, user_id, request["handle"], ttl=0)
    db.execute("UPDATE users SET telegram=? WHERE id=?", (identity, user_id))
    db.execute("UPDATE staff_access SET activation_hash=NULL, expires=0 WHERE user_id=?", (user_id,))
    db.execute("DELETE FROM access_requests WHERE request_id=?", (request_id,))
    return {"id": user_id}


def manage(db, data, actor_id):
    action = data.get("action")
    if (data.get("role") == "lead" or action in ("promote", "demote")) and data.get("confirmed") is not True:
        raise ValueError("admin_confirm")
    if action in ("approve", "reject"):
        return decide(db, data, actor_id)
    if action == "create":
        handle = normalize_handle(data.get("handle"))
        role = data.get("role")
        user_id = new_user(db, data.get("name") or "@" + handle, "viewer" if role == "lead" else role, data.get("plant"))
        if role == "lead":
            grant_admin(db, user_id, actor_id)
        assign_handle(db, user_id, handle, ttl=86400 if role == "lead" else INVITE_TTL)
        return {"id": user_id}
    user_id = data.get("id")
    if type(user_id) is not int or user_id == actor_id:
        raise ValueError("access")
    user = db.execute("""SELECT u.*, g.user_id AS delegated FROM users u
                         LEFT JOIN admin_grants g ON g.user_id=u.id
                         WHERE u.id=? AND u.role IN ('manager','plant','viewer','lead')""", (user_id,)).fetchone()
    if not user:
        raise ValueError("access")
    if user["role"] == "lead":
        if action != "demote" or not user["telegram"]:
            raise ValueError("access")
        db.execute("UPDATE users SET role='viewer',plant=NULL WHERE id=?", (user_id,))
        db.execute("INSERT INTO staff_access(user_id,login,expires) VALUES(?,?,0) ON CONFLICT(user_id) DO NOTHING",
                   (user_id, f"#{user_id}"))
        db.execute("DELETE FROM sessions WHERE user_id=?", (user_id,))
    elif action == "configure":
        if user["delegated"]:
            raise ValueError("staff_changed")
        workflow.configure(db, user, data)
    elif action == "promote":
        if not user["telegram"] or user["delegated"]:
            raise ValueError("staff_changed")
        grant_admin(db, user_id, actor_id)
    elif action == "demote":
        if not user["delegated"] or not user["telegram"]:
            raise ValueError("staff_changed")
        db.execute("DELETE FROM admin_grants WHERE user_id=?", (user_id,))
        db.execute("DELETE FROM sessions WHERE user_id=?", (user_id,))
    elif action == "assign":
        if user["delegated"]:
            raise ValueError("staff_changed")
        if user["telegram"]:
            raise ValueError("telegram_linked")
        assign_handle(db, user_id, data.get("handle"))
        db.execute("UPDATE staff_access SET activation_hash=NULL, expires=0 WHERE user_id=?", (user_id,))
    elif action == "revoke":
        if user["delegated"] and (user["telegram"] or data.get("confirmed") is not True):
            raise ValueError("staff_changed")
        db.execute("DELETE FROM admin_grants WHERE user_id=?", (user_id,))
        db.execute("DELETE FROM sessions WHERE user_id=?", (user_id,))
        db.execute("DELETE FROM telegram_handles WHERE user_id=?", (user_id,))
        db.execute("DELETE FROM user_permissions WHERE user_id=?", (user_id,))
        db.execute("UPDATE users SET telegram=NULL WHERE id=?", (user_id,))
        db.execute("""UPDATE staff_access SET password_hash=NULL, login=?, failures=0, retry_at=0,
                      activation_hash=NULL, expires=0 WHERE user_id=?""", (f"#{user_id}", user_id))
    else:
        raise ValueError("access")
    return {"ok": True}


def password_hash(password, salt):
    derived = hashlib.scrypt(password.encode(), salt=bytes.fromhex(salt),
                             n=2**15, r=8, p=3, dklen=32, maxmem=64*1024*1024)
    return f"scrypt-v1:{salt}:{derived.hex()}"


def set_profile(db, user_id, data, session_token):
    login, password = data.get("login"), data.get("password")
    if not isinstance(login, str) or not re.fullmatch("[a-zA-Z0-9_.-]{3,64}", login.strip()):
        raise ValueError("login_invalid")
    login = login.strip()
    if not isinstance(password, str) or len(password.strip()) < 10 or len(password) > 256 or password.casefold() == login.casefold():
        raise ValueError("password_weak")
    if db.execute("SELECT 1 FROM staff_access WHERE LOWER(login)=? AND user_id<>?",
                  (login.lower(), user_id)).fetchone():
        raise ValueError("login_taken")
    encoded = password_hash(password, secrets.token_hex(16))
    changed = db.execute("""UPDATE staff_access SET login=?, password_hash=?, failures=0, retry_at=0
                            WHERE user_id=?""", (login, encoded, user_id))
    if changed.rowcount != 1:
        raise ValueError("access")
    db.execute("DELETE FROM sessions WHERE user_id=? AND token<>?", (user_id, session_token))
    return {"login": login}


def telegram_login(db, identity, username, auth_date):
    linked = db.execute("SELECT * FROM users WHERE telegram=?", (identity,)).fetchone()
    if linked:
        return linked, None, 200
    status = request_status(db, identity)
    if not username:
        return None, status or "handle_missing", 403
    handle = normalize_handle(username)
    row = db.execute("""SELECT u.*, h.assigned_at, h.expires FROM telegram_handles h
                        JOIN users u ON u.id=h.user_id
                        WHERE h.handle=? AND u.telegram IS NULL""", (handle,)).fetchone()
    if not row:
        return None, status or "not_listed", 403
    if row["expires"] <= time.time():
        return None, status or "handle_expired", 403
    if auth_date < row["assigned_at"]:
        return None, "telegram_expired", 401
    db.execute("UPDATE users SET telegram=? WHERE id=?", (identity, row["id"]))
    db.execute("UPDATE telegram_handles SET expires=0 WHERE user_id=?", (row["id"],))
    db.execute("DELETE FROM access_requests WHERE telegram=?", (identity,))
    return row, None, 200


def browser_login(db, data):
    login, password = data.get("login"), data.get("password")
    invalid = (None, "invalid_login", 403)
    if not all(isinstance(s, str) and 1 <= len(s) <= 256 for s in (login, password)):
        return invalid
    row = db.execute("""SELECT users.*, a.password_hash, a.failures, a.retry_at
                        FROM staff_access a JOIN users ON users.id=a.user_id
                        WHERE LOWER(a.login)=? AND users.telegram IS NOT NULL
                        AND NOT EXISTS (SELECT 1 FROM admin_grants g WHERE g.user_id=users.id)
                        AND users.role IN ('manager','plant','viewer')""", (login.strip().lower(),)).fetchone()
    if not row or not row["password_hash"]:
        return invalid
    now = int(time.time())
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
