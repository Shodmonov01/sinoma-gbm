import hashlib
import hmac
import json
import math
import os
import secrets
import sqlite3
import time
from datetime import date, timedelta, datetime
from http.cookies import SimpleCookie
from http.server import BaseHTTPRequestHandler, ThreadingHTTPServer
from pathlib import Path
from urllib.parse import parse_qsl, urlsplit
from zoneinfo import ZoneInfo

ROOT = Path(__file__).parent
DB = os.getenv("SINOMA_DB", str(ROOT / "sinoma.db"))
ZONE = ZoneInfo(os.getenv("SINOMA_TIMEZONE", "Asia/Tashkent"))
TOKEN = os.getenv("TELEGRAM_BOT_TOKEN", "")
SECURE = os.getenv("SINOMA_SECURE_COOKIE", "1") == "1"
CATALOG = json.loads(Path(os.getenv("SINOMA_CATALOG", ROOT / "catalog.json")).read_text())
ROLES = {"manager", "plant", "lead"}


def connect():
    db = sqlite3.connect(DB, timeout=10)
    db.row_factory = sqlite3.Row
    return db


def initialize():
    with connect() as db:
        db.executescript("""
        CREATE TABLE IF NOT EXISTS users(id INTEGER PRIMARY KEY, name TEXT NOT NULL,
            role TEXT NOT NULL, plant INTEGER, telegram TEXT UNIQUE);
        CREATE UNIQUE INDEX IF NOT EXISTS one_plant_account ON users(plant) WHERE role='plant';
        CREATE TABLE IF NOT EXISTS invites(token TEXT PRIMARY KEY, user_id INTEGER NOT NULL);
        CREATE TABLE IF NOT EXISTS sessions(token TEXT PRIMARY KEY, user_id INTEGER NOT NULL, expires INTEGER NOT NULL);
        CREATE TABLE IF NOT EXISTS orders(number TEXT PRIMARY KEY, manager INTEGER NOT NULL,
            plant INTEGER NOT NULL, delivery TEXT NOT NULL, volume REAL NOT NULL,
            status TEXT NOT NULL DEFAULT 'pending', data TEXT NOT NULL);
        """)


def digest(value):
    return hashlib.sha256(value.encode()).hexdigest()


def telegram_user(raw):
    fields = dict(parse_qsl(raw, strict_parsing=True))
    signature = fields.pop("hash", "")
    check = "\n".join(f"{key}={value}" for key, value in sorted(fields.items()))
    key = hmac.digest(b"WebAppData", TOKEN.encode(), "sha256")
    if not TOKEN or not hmac.compare_digest(signature, hmac.new(key, check.encode(), "sha256").hexdigest()):
        raise ValueError("auth")
    if not -30 <= time.time() - int(fields["auth_date"]) <= 600:
        raise ValueError("auth")
    return str(json.loads(fields["user"])["id"])


def required(data, key):
    value = data.get(key)
    if not isinstance(value, str) or not value.strip() or len(value) > 500:
        raise ValueError(key)
    return value.strip()


def order(db, user, data):
    plant = int(data["plant"])
    if plant not in (1, 2):
        raise ValueError("plant")
    request_date = date.fromisoformat(required(data, "request_date"))
    delivery = date.fromisoformat(required(data, "delivery"))
    if delivery < request_date:
        raise ValueError("delivery")
    for field in ("address", "pour_location", "slump", "contact", "phone"):
        required(data, field)
    volume = float(data["volume"])
    if not math.isfinite(volume) or volume <= 0 or int(data["interval"]) <= 0:
        raise ValueError("volume")
    datetime.strptime(required(data, "first_truck"), "%H:%M")
    for field in ("grade", "distance"):
        if data[field] not in CATALOG[field]:
            raise ValueError(field)
    if data.get("additive") and data["additive"] not in CATALOG["additive"]:
        raise ValueError("additive")
    special = data.get("special", [])
    if not isinstance(special, list) or any(v not in CATALOG["special"] for v in special):
        raise ValueError("special")
    if data["contract"] == "yes":
        matched = next((c for c in CATALOG["companies"] if c["inn"] == data["inn"]), None)
        if not matched or data["project"] not in matched["projects"]:
            raise ValueError("project")
        data["company"] = matched["name"]
    elif data["contract"] == "no":
        for field in ("company", "inn", "project"):
            required(data, field)
    else:
        raise ValueError("contract")
    if data["method"] == "pump":
        if data["boom"] not in CATALOG["boom"] or data["pump_provider"] not in ("client", "plant"):
            raise ValueError("boom")
        datetime.strptime(required(data, "pump_time"), "%H:%M")
    elif data["method"] != "manual":
        raise ValueError("method")
    else:
        for field in ("boom", "pump_provider", "pump_time"):
            data.pop(field, None)
    lat, lon = data.get("lat"), data.get("lon")
    if lat or lon:
        if not (-90 <= float(lat) <= 90 and -180 <= float(lon) <= 180):
            raise ValueError("location")
    data["manager"] = user["name"]
    db.execute("BEGIN IMMEDIATE")
    suffix = f"-{request_date:%y-%m-%d}-{plant}"
    sequence = db.execute("SELECT COUNT(*) FROM orders WHERE number LIKE ?", ("%" + suffix,)).fetchone()[0] + 1
    number = f"F{sequence:03d}{suffix}"
    db.execute("INSERT INTO orders VALUES (?,?,?,?,?,'pending',?)",
               (number, user["id"], plant, delivery.isoformat(), volume, json.dumps(data, ensure_ascii=False)))
    return {"number": number}


class Handler(BaseHTTPRequestHandler):
    def reply(self, value, status=200, cookie=None, mime="application/json"):
        body = value if isinstance(value, bytes) else json.dumps(value, ensure_ascii=False).encode()
        self.send_response(status)
        self.send_header("Content-Type", mime + "; charset=utf-8")
        self.send_header("Cache-Control", "no-store")
        self.send_header("X-Content-Type-Options", "nosniff")
        self.send_header("Content-Length", str(len(body)))
        if cookie:
            self.send_header("Set-Cookie", cookie)
        self.end_headers()
        self.wfile.write(body)

    def do_GET(self):
        self.handle_request(False)

    def do_POST(self):
        self.handle_request(True)

    def handle_request(self, post):
        path = urlsplit(self.path).path
        static = {"/": ("index.html", "text/html"), "/main.js": ("main.js", "text/javascript")}
        if not post and path in static:
            file, mime = static[path]
            return self.reply((ROOT / file).read_bytes(), mime=mime)
        try:
            if post and self.headers.get_content_type() != "application/json":
                return self.reply({"error": "content type"}, 415)
            size = int(self.headers.get("Content-Length", 0))
            if not 0 <= size <= 32000:
                return self.reply({"error": "size"}, 413)
            data = json.loads(self.rfile.read(size)) if post else {}
            if not isinstance(data, dict):
                raise ValueError("data")
            with connect() as db:
                result = self.api(db, path, post, data)
                db.commit()
            self.reply(*result)
        except (ValueError, TypeError, KeyError, OverflowError) as error:
            self.reply({"error": str(error)}, 400)

    def api(self, db, path, post, data):
        if post and path == "/api/login":
            raw = data.get("init", "")
            if not isinstance(raw, str):
                raise ValueError("auth")
            identity = telegram_user(raw) if raw else None
            db.execute("BEGIN IMMEDIATE")
            user = db.execute("SELECT * FROM users WHERE telegram=?", (identity,)).fetchone() if identity and not data.get("invite") else None
            if not user:
                invite = digest(required(data, "invite"))
                user = db.execute("SELECT users.* FROM invites JOIN users ON users.id=invites.user_id WHERE token=?", (invite,)).fetchone()
                if not user or (user["role"] != "plant" and (not identity or user["telegram"])):
                    return {"error": "auth"}, 403
                if user["role"] != "plant":
                    if db.execute("SELECT 1 FROM users WHERE telegram=?", (identity,)).fetchone():
                        return {"error": "auth"}, 403
                    db.execute("UPDATE users SET telegram=? WHERE id=?", (identity, user["id"]))
                db.execute("DELETE FROM invites WHERE token=?", (invite,))
            session = secrets.token_urlsafe(32)
            max_age = 90 * 86400
            db.execute("DELETE FROM sessions WHERE expires<=?", (int(time.time()),))
            db.execute("INSERT INTO sessions VALUES (?,?,?)", (digest(session), user["id"], int(time.time()) + max_age))
            cookie = f"session={session}; Path=/; Max-Age={max_age}; HttpOnly; SameSite=Lax"
            return {"ok": True}, 200, cookie + ("; Secure" if SECURE else "")
        cookie = SimpleCookie(self.headers.get("Cookie", ""))
        token = cookie.get("session")
        user = db.execute("SELECT users.* FROM sessions JOIN users ON users.id=sessions.user_id WHERE token=? AND expires>?",
                          (digest(token.value), int(time.time()))).fetchone() if token else None
        if not user:
            return {"error": "auth"}, 401
        if post and path == "/api/logout":
            db.execute("DELETE FROM sessions WHERE token=?", (digest(token.value),))
            return {"ok": True}, 200, "session=; Path=/; Max-Age=0; HttpOnly; SameSite=Lax" + ("; Secure" if SECURE else "")
        role = user["role"]
        if not post and path == "/api/state":
            where, args = {"manager": ("WHERE manager=?", (user["id"],)),
                           "plant": ("WHERE plant=?", (user["plant"],)),
                           "lead": ("", ())}[role]
            rows = db.execute(f"SELECT * FROM orders {where} ORDER BY delivery DESC, rowid DESC", args)
            orders = [dict(row, data=json.loads(row["data"])) for row in rows]
            today = datetime.now(ZONE).date()
            days = [(today + timedelta(days=i)).isoformat() for i in range(1, 6)]
            dashboard = {"days": {d: 0 for d in days}, "tomorrow": {}}
            for row in orders:
                if row["delivery"] in days and row["status"] == "accepted":
                    dashboard["days"][row["delivery"]] += 1
                if row["delivery"] == days[0]:
                    key = f'{row["plant"]}:{row["status"]}'
                    dashboard["tomorrow"][key] = dashboard["tomorrow"].get(key, 0) + row["volume"]
            return dict(user={k: user[k] for k in ("role", "plant", "name")}, orders=orders,
                        dashboard=dashboard, today=today.isoformat(), catalog=CATALOG if role == "manager" else {}), 200
        if post and path == "/api/orders" and role == "manager":
            return order(db, user, data), 201
        if post and path == "/api/status" and role == "plant":
            if data.get("status") not in ("accepted", "rejected"):
                raise ValueError("status")
            changed = db.execute("UPDATE orders SET status=? WHERE number=? AND plant=? AND status='pending'",
                                 (data["status"], data["number"], user["plant"])).rowcount
            return ({"ok": True}, 200) if changed else ({"error": "status"}, 409)
        return {"error": "access"}, 403


if __name__ == "__main__":
    import argparse

    parser = argparse.ArgumentParser()
    parser.add_argument("--port", type=int, default=3000)
    parser.add_argument("--invite", nargs=2, metavar=("ROLE", "NAME"))
    parser.add_argument("--plant", type=int, choices=(1, 2))
    args = parser.parse_args()
    initialize()
    if args.invite:
        role, name = args.invite
        if role not in ROLES or (role == "plant") != bool(args.plant):
            parser.error("roles: manager, lead, plant (requires --plant)")
        code = secrets.token_urlsafe(24)
        with connect() as db:
            existing = db.execute("SELECT id FROM users WHERE plant=? AND role='plant'", (args.plant,)).fetchone()
            user_id = existing["id"] if existing else db.execute(
                "INSERT INTO users(name,role,plant) VALUES (?,?,?)", (name, role, args.plant)).lastrowid
            db.execute("DELETE FROM invites WHERE user_id=?", (user_id,))
            db.execute("INSERT INTO invites VALUES (?,?)", (digest(code), user_id))
        print(code)
    else:
        ThreadingHTTPServer(("0.0.0.0", args.port), Handler).serve_forever()
