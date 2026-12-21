"""Run with python -m unittest test_staff. No network, no production credentials."""
import hashlib
import hmac
import json
import os
import tempfile
import time
import unittest
from unittest.mock import patch
from urllib.parse import urlencode

import app
import staff_access


def signed_identity(uid, age=0):
    fields = dict(user=json.dumps({"id": uid}), auth_date=str(int(time.time())-age))
    check = "\n".join(f"{key}={value}" for key, value in sorted(fields.items()))
    key = hmac.digest(b"WebAppData", app.TOKEN.encode(), "sha256")
    return urlencode(dict(fields, hash=hmac.digest(key, check.encode(), "sha256").hex()))


def add_account(db, name, role, plant=None):
    user = db.execute("INSERT INTO users(name,role,plant) VALUES(?,?,?) RETURNING id",
                      (name, role, plant)).fetchone()["id"]
    db.execute("INSERT INTO staff_access(user_id,login,expires) VALUES(?,?,0)", (user, name))
    return staff_access.issue_code(db, user)[0]


class StaffFlow(unittest.TestCase):
    def setUp(self):
        folder = tempfile.TemporaryDirectory()
        self.addCleanup(folder.cleanup)
        self.enterContext(patch.multiple(app, DB=os.path.join(folder.name, "work.db"),
                                         TOKEN="local-test", DATABASE_URL=None))
        app.initialize()
        self.codes = {}
        self.cookies = {}
        with app.connect() as db:
            for i, role in enumerate(("manager", "manager", "plant", "plant", "viewer"), 1):
                self.codes[i] = add_account(db, f"User{i}", role, i-2 if role == "plant" else None)
            db.execute("INSERT INTO users(name,role,telegram) VALUES('Admin','lead','6')")
            db.execute("""INSERT INTO customers VALUES('123456789','Example','["Site"]')""")

    def call(self, uid, path, data=None, status=200, identity=None):
        handler = object.__new__(app.Handler)
        handler.headers = {"Cookie": self.cookies.get(uid, "")}
        if identity:
            handler.headers["X-Telegram-Init"] = signed_identity(identity)
        try:
            with app.connect() as db:
                result = handler.api(db, "/api/" + path, data is not None, data or {})
        except ValueError as error:
            result = ({"error": str(error)}, 400)
        self.assertEqual(result[1], status, (path, result[0].get("error")))
        if len(result) == 3:
            self.cookies[uid] = result[2].split(";")[0]
        return result[0]

    def credentials(self, i):
        return dict(login=f"user{i}", password="testing-example", invite=self.codes[i], init=signed_identity(i))

    def test_telegram_activation_and_reset(self):
        data = self.credentials(1)
        for invalid, status in [({"init": ""}, 403), ({"init": signed_identity(1, 700)}, 401),
                                ({"init": "bad"}, 401), ({"invite": self.codes[2]}, 403),
                                ({"password": "weak"}, 400)]:
            self.call(1, "login", data | invalid, status)
        self.call(1, "login", data)
        self.call(1, "state", identity=2, status=401)
        self.call(2, "login", data | {"init": signed_identity(2)}, 403)
        self.call(2, "login", self.credentials(2) | {"init": signed_identity(1)}, 403)
        self.call(1, "logout", {})
        self.call(1, "state", status=401)
        self.call(1, "login", data | {"invite": "", "init": ""}, 403)
        self.call(1, "login", data | {"invite": "", "init": signed_identity(2)}, 403)
        self.call(1, "login", data | {"invite": ""})
        self.call(6, "login", {"init": signed_identity(6)})
        people = self.call(6, "staff")["staff"]
        self.assertEqual(sum(bool(i["active"]) for i in people), 1)
        code = self.call(6, "staff", {"id": 1})["code"]
        self.call(1, "state", status=401)
        self.call(1, "login", data, 403)
        self.call(1, "login", data | {"invite": code})
        with app.connect() as db:
            db.execute("UPDATE staff_access SET expires=0")
        self.call(2, "login", self.credentials(2), 403)

    def test_dispatcher_password(self):
        data = self.credentials(3)
        self.call(3, "login", data)
        self.call(3, "logout", {})
        data.update(init="", invite="")
        self.call(3, "login", data)
        for _ in range(5):
            self.call(3, "login", data | {"password": "wrong"}, 403)
        self.call(3, "login", data, 429)

    def test_order_lifecycle(self):
        for uid in self.codes:
            self.call(uid, "login", self.credentials(uid))
            self.call(uid, "staff", status=403)
            self.call(uid, "staff", {"id": 1}, 403)
            self.call(uid, "clients", status=403)
        state = self.call(1, "state")
        data = dict(plant=1, request_date=state["today"], delivery=state["today"], contract="yes",
                    inn="123456789", project="Site", address="test", grade=state["catalog"]["grade"][0],
                    volume="5", first_truck="10:00", interval="20", method="manual", pour_location="A",
                    slump="1", contact="A", phone="000", distance_km="3", request_id="a"*36)
        order = self.call(1, "orders", data, 201)
        self.assertEqual(order, self.call(1, "orders", data, 201))
        self.assertEqual(self.call(2, "state")["orders"], [])
        self.assertEqual(self.call(4, "state")["orders"], [])
        order["version"] = self.call(1, "state")["orders"][0]["version"]
        self.call(2, "edit", data | order, 400)
        self.call(1, "edit", data | order | {"plant": 2}, 400)
        self.call(1, "edit", data | order | {"volume": "7"})
        self.assertEqual(self.call(3, "state")["orders"][0]["volume"], 7)
        self.call(3, "status", order | dict(status="accepted"), 409)
        self.call(1, "edit", data | order, 400)
        order["version"] = self.call(3, "state")["orders"][0]["version"]
        decision = order | dict(status="accepted")
        self.call(4, "status", decision, 409)
        self.call(5, "status", decision, 403)
        self.call(5, "orders", data, 403)
        self.call(5, "edit", data | order, 403)
        self.call(3, "status", decision)
        self.call(3, "status", decision, 409)
        self.call(1, "edit", data | order, 400)
        second = self.call(1, "orders", data | dict(request_id="b"*36, plant=2), 201)
        second["version"] = self.call(4, "state")["orders"][0]["version"]
        self.call(4, "status", second | dict(status="rejected"))
        self.assertEqual({o["status"] for o in self.call(5, "state")["orders"]}, {"accepted", "rejected"})
        self.assertNotIn("companies", self.call(5, "state")["catalog"])
