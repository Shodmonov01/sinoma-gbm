"""Shared policy, audit trail and order summaries for SQLite and PostgreSQL."""
import hashlib
import json
import time
from datetime import timedelta
from decimal import Decimal

SCHEMA = """
CREATE TABLE IF NOT EXISTS user_permissions(
    user_id INTEGER UNIQUE NOT NULL REFERENCES users(id), flags TEXT NOT NULL);
CREATE TABLE IF NOT EXISTS workflow_events(
    id INTEGER PRIMARY KEY, actor INTEGER NOT NULL REFERENCES users(id), actor_name TEXT NOT NULL,
    created INTEGER NOT NULL, number TEXT, action TEXT NOT NULL, info TEXT NOT NULL);
CREATE INDEX IF NOT EXISTS events_by_number ON workflow_events(number,id);
"""
COMMON = {"own", "others", "statistics", "history"}
EDIT = {"edit_own", "edit_others"}
DECISIONS = {"accepted", "rejected", "pending", "cancelled"}
ALL = COMMON | EDIT | DECISIONS | {"see1", "see2", "review1", "review2", "create",
    "edit_accepted", "comment", "add_client", "import_clients", "export_clients", "edit_client"}


def defaults(role, plant=None):
    if role == "lead":
        return ALL
    if role == "plant":
        return COMMON | {f"see{plant}", f"review{plant}", "accepted", "rejected", "pending", "comment"}
    base = COMMON | {"see1", "see2"}
    if role == "manager":
        return base | {"create", "edit_own", "add_client", "comment"}
    if role == "viewer":
        return base
    return set()


def rights(user):
    if user["role"] == "lead" or not user["flags"]:
        return defaults(user["role"], user["plant"])
    return ALL.intersection(json.loads(user["flags"]))


def configure(db, user, data):
    role = data.get("role")
    plant = data.get("plant") if role == "plant" else None
    if role not in ("plant", "manager", "viewer") or (role == "plant" and plant not in (1, 2)):
        raise ValueError("role_invalid")
    flags = data.get("flags")
    if flags is not None and (not isinstance(flags, list) or any(k not in ALL for k in flags)):
        raise ValueError("access")
    uid = user["id"]
    db.execute("UPDATE users SET role=?,plant=? WHERE id=?", (role, plant, uid))
    db.execute("DELETE FROM user_permissions WHERE user_id=?", (uid,))
    if flags is not None and set(flags) != defaults(role, plant):
        db.execute("INSERT INTO user_permissions VALUES(?,?)", (uid, json.dumps(sorted(set(flags)))))


def record(db, user, action, number=None, **info):
    db.execute("""INSERT INTO workflow_events(actor,actor_name,created,number,action,info)
                  VALUES(?,?,?,?,?,?)""", (user["id"], user["name"], int(time.time()), number,
                                           action, json.dumps(info, ensure_ascii=False)))


def allowed(user, row):
    flags = user["rights"]
    own = row["manager"] == user["id"]
    if f'see{row["plant"]}' not in flags or ("own" if own else "others") not in flags:
        return None
    status = row["status"]
    actions = []
    if ("edit_own" if own else "edit_others") in flags and (
            status == "pending" or (status == "accepted" and "edit_accepted" in flags)):
        actions.append("edit")
    if f'review{row["plant"]}' in flags:
        choices = {"pending": ["accepted", "rejected", "cancelled"],
                   "accepted": ["pending", "cancelled"], "rejected": ["pending"]}
        actions.extend(key for key in choices.get(status, []) if key in flags)
    return actions


SELECT_ORDERS = """SELECT o.*, COALESCE((SELECT MAX(e.id) FROM workflow_events e
                   WHERE e.number=o.number),0) AS revision FROM orders o"""


def version(row):
    return hashlib.sha256(f'{row["revision"]}:{row["status"]}:{row["data"]}'.encode()).hexdigest()


def current(db, user, data, action):
    row = db.execute(SELECT_ORDERS + " WHERE o.number=?", (data["number"],)).fetchone()
    if row and action in (allowed(user, row) or ()) and version(row) == data.get("version"):
        return row


def decide(db, user, data):
    status = data.get("status")
    if status not in DECISIONS or status not in user["rights"]:
        return {"error": "access"}, 403
    row = current(db, user, data, status)
    if not row:
        return {"error": "status"}, 409
    comment = data.get("comment", "").strip()
    if len(comment) > 500 or (comment and "comment" not in user["rights"]):
        raise ValueError("comment")
    db.execute("UPDATE orders SET status=? WHERE number=?", (status, row["number"]))
    record(db, user, status, row["number"], previous=row["status"], comment=comment)
    return {"ok": True}, 200


def journal(db, user, today):
    flags = user["rights"]
    days = {(today + timedelta(days=i)).isoformat(): Decimal(0) for i in range(1, 6)}
    totals, visible = {}, {}
    # A single snapshot feeds both panels and all visible cards.
    for row in db.execute(SELECT_ORDERS + " ORDER BY o.delivery DESC, o.number DESC"):
        day, status, plant = row["delivery"], row["status"], row["plant"]
        if "statistics" in flags and status != "cancelled":
            volume = Decimal(str(row["volume"]))
            if day in days and status == "accepted":
                days[day] += volume
            key = (day, plant, status)
            totals[key] = totals.get(key, Decimal(0)) + volume
        actions = allowed(user, row)
        if actions is not None:
            visible[row["number"]] = dict(row, data=json.loads(row["data"]), version=version(row),
                                          actions=actions, mine=row["manager"] == user["id"])
    if "history" in flags and visible:
        for event in db.execute("SELECT * FROM workflow_events WHERE number IS NOT NULL ORDER BY id"):
            row = visible.get(event["number"])
            if row and event["id"] <= row["revision"]:
                row.setdefault("history", []).append(dict(actor=event["actor_name"], created=event["created"],
                    action=event["action"], **json.loads(event["info"])))
    dashboard = None
    if "statistics" in flags:
        dashboard = dict(days={d: float(v) for d, v in days.items()},
                         totals=[[*k, float(v)] for k, v in totals.items()])
    return list(visible.values()), dashboard
