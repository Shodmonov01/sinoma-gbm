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


def signed_identity(uid, age=0, handle=None):
    fields = dict(user=json.dumps({"id": uid, "username": handle}), auth_date=str(int(time.time())-age))
    check = "\n".join(f"{key}={value}" for key, value in sorted(fields.items()))
    key = hmac.digest(b"WebAppData", app.TOKEN.encode(), "sha256")
    return urlencode(dict(fields, hash=hmac.digest(key, check.encode(), "sha256").hex()))


def add_account(db, name, role, plant=None):
    user = db.execute("INSERT INTO users(name,role,plant) VALUES(?,?,?) RETURNING id",
                      (name, role, plant)).fetchone()["id"]
    db.execute("INSERT INTO staff_access(user_id,login,expires) VALUES(?,?,0)", (user, name))
    return user


class StaffFlow(unittest.TestCase):
    def setUp(self):
        folder = tempfile.TemporaryDirectory()
        self.addCleanup(folder.cleanup)
        self.enterContext(patch.multiple(app, DB=os.path.join(folder.name, "work.db"),
                                         TOKEN="local-test", DATABASE_URL=None))
        app.initialize()
        self.ids = {}
        self.cookies = {}
        with app.connect() as db:
            for i, role in enumerate(("manager", "manager", "plant", "plant", "viewer"), 1):
                self.ids[i] = add_account(db, f"User{i}", role, i-2 if role == "plant" else None)
                staff_access.assign_handle(db, self.ids[i], f"@TestUser{i}")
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
        return dict(init=signed_identity(i, handle=f"testuser{i}"))

    def test_telegram_activation_and_reset(self):
        data = self.credentials(1)
        self.call(1, "login", {"handle": "testuser1"}, 403)
        self.call(1, "login", {"init": signed_identity(1), "username": "testuser1"}, 403)
        self.call(1, "login", {"init": signed_identity(1, 700, "testuser1")}, 401)
        self.call(1, "login", {"init": data["init"].replace("testuser1", "testuser2")}, 401)
        self.call(1, "login", data)
        self.call(1, "state", identity=2, status=401)
        self.call(2, "login", {"init": signed_identity(2, handle="testuser1")}, 403)
        self.call(1, "logout", {})
        self.call(1, "state", status=401)
        self.call(1, "login", {"init": signed_identity(1, handle="other")})
        self.assertEqual(self.call(1, "state")["user"]["name"], "User1")
        self.call(6, "login", {"init": signed_identity(6)})
        people = self.call(6, "staff")["staff"]
        self.assertEqual(sum(bool(i["active"]) for i in people), 2)
        self.call(6, "staff", {"action":"assign", "id":1, "handle":"other"}, 400)
        self.call(6, "staff", {"action":"revoke", "id":1})
        self.call(1, "state", status=401)
        self.call(1, "login", data, 403)
        self.call(6, "staff", {"action":"assign", "id":1, "handle":"@NewName"})
        self.call(1, "login", {"init": signed_identity(1, handle="NEWNAME")})
        with app.connect() as db:
            db.execute("UPDATE telegram_handles SET expires=0")
        self.call(2, "login", self.credentials(2), 403)

    def test_staff_creation(self):
        self.call(6, "login", {"init": signed_identity(6)})
        info = dict(action="create", handle="@another_user", role="viewer")
        self.call(6, "staff", info | {"role":"lead"}, 400)
        self.call(6, "staff", info | {"handle":"bad username"}, 400)
        self.call(6, "staff", info)
        self.call(6, "staff", info | {"handle":"ANOTHER_USER"}, 400)
        self.call(7, "login", {"init": signed_identity(7, handle="Another_User")})
        self.assertEqual(self.call(7, "state")["user"]["role"], "viewer")
        self.assertEqual(len(self.call(6, "staff")["staff"]), 7)
        self.call(7, "staff", info, 403)
        self.call(6, "staff", {"action":"revoke", "id":6}, 400)

    def test_profile(self):
        data = dict(login="new-login", password="testing-example")
        for uid in (1, 2, 3, 5):
            self.call(uid, "login", self.credentials(uid))
            self.call(uid, "profile", data, 403)
            self.call(uid, "profile", data | {"password": "weak"}, 400, uid)
            if uid != 1:
                self.call(uid, "profile", data, 400, uid)
            creds = data if uid == 1 else data | {"login": f"new-login-{uid}"}
            self.call(uid, "profile", creds, identity=uid)
            self.assertEqual(self.call(uid, "state")["user"]["login"], creds["login"])
            self.call(10+uid, "login", creds)
        self.call(1, "profile", data | {"password":"updated-example"}, identity=1)
        self.call(11, "state", status=401)
        self.call(11, "login", data, 403)
        for _ in range(4):
            self.call(11, "login", data, 403)
        self.call(11, "login", data, 429)
        self.call(6, "login", {"init": signed_identity(6)})
        self.call(6, "staff", {"action": "revoke", "id": 3})
        self.call(13, "state", status=401)
        self.call(13, "login", data | {"login":"new-login-3"}, 403)

    def test_request_access(self):
        self.call(6, "login", {"init": signed_identity(6)})
        self.call(7, "request-access", {"role":"lead"}, 403)
        self.call(7, "request-access", {"init":signed_identity(7, 700)}, 401)
        data = dict(init=signed_identity(7,handle="Requester"), role="lead", name="Fake", id=1)
        for _ in range(2):
            self.assertEqual(self.call(7, "request-access", data)["status"], "request_pending")
        self.call(7, "state", status=401)
        self.assertEqual(self.call(7, "login", data, 403)["error"], "request_pending")
        self.assertEqual(self.call(6, "state")["user"]["requests"], 1)
        requests = self.call(6, "staff")["requests"]
        self.assertEqual(len(requests), 1)
        self.assertEqual(requests[0]["name"], "Requester")
        decision = dict(action="approve", request=requests[0]["request_id"])
        self.call(6, "staff", decision | {"role":"lead"}, 400)
        self.call(6, "staff", decision | {"id":6}, 400)
        self.call(6, "staff", decision | {"id":1}, 400)
        self.call(6, "staff", decision | {"role":"viewer"})
        self.call(6, "staff", decision | {"role":"manager"}, 400)
        self.call(7, "login", data)
        self.assertEqual(self.call(7, "state")["user"]["role"], "viewer")
        self.call(7, "staff", decision, 403)
        self.call(6, "staff", {"action":"revoke","id":3})
        self.call(8, "request-access", {"init":signed_identity(8)})
        req = self.call(6, "staff")["requests"][0]
        self.call(6, "staff", {"action":"approve", "request":req["request_id"], "id":3})
        self.call(8, "login", {"init":signed_identity(8)})
        self.assertEqual(self.call(8, "state")["user"]["plant"], 1)
        self.call(9, "request-access", {"init":signed_identity(9)})
        req = self.call(6, "staff")["requests"][0]
        self.call(6, "staff", {"action":"reject", "request":req["request_id"]})
        self.assertEqual(self.call(9, "login", {"init":signed_identity(9)}, 403)["error"], "request_rejected")
        self.assertEqual(self.call(9, "request-access", {"init":signed_identity(9)})["status"], "request_rejected")
        self.assertEqual(self.call(6, "staff")["requests"], [])

    def test_delegate_and_restore(self):
        self.call(6, "login", {"init":signed_identity(6)})
        self.call(3, "login", self.credentials(3))
        credentials = dict(login="plant-login", password="example-password")
        self.call(3, "profile", credentials, identity=3)
        self.call(33, "login", credentials)
        grant = dict(action="promote", id=3, confirmed=True)
        self.call(3, "staff", grant, 403)
        self.call(6, "staff", grant | {"confirmed":False}, 400)
        self.call(6, "staff", grant | {"id":1}, 400)
        self.call(6, "staff", grant)
        self.call(3, "state", status=401)
        self.call(33, "state", status=401)
        self.call(33, "login", credentials, 403)
        self.call(3, "login", self.credentials(3))
        profile = self.call(3, "state")["user"]
        self.assertEqual(profile["role"], "lead")
        self.assertIsNone(profile["plant"])
        self.assertNotIn("login", profile)
        self.call(3, "clients")
        self.call(3, "profile", credentials, 403, 3)
        self.call(3, "staff", grant | {"action":"demote"}, 400)
        self.call(3, "staff", grant | {"action":"revoke","id":6}, 400)
        self.call(6, "staff", grant | {"action":"revoke"}, 400)
        self.call(6, "staff", grant | {"action":"demote"})
        self.call(3, "state", status=401)
        self.call(3, "login", credentials)
        self.assertEqual(self.call(3, "state")["user"]["plant"], 1)
        self.call(3, "clients", status=403)
        self.call(3, "staff", grant, 403)
        self.assertEqual(self.call(6, "state")["user"]["role"], "lead")

    def test_admin_onboarding(self):
        self.call(6, "login", {"init":signed_identity(6)})
        grant = dict(action="create", handle="@AnotherAdmin", role="lead", confirmed=True)
        target = self.call(6, "staff", grant)["id"]
        self.call(6, "staff", dict(action="assign",id=target,handle="wrong"), 400)
        self.call(7, "login", {"init":signed_identity(7,handle="AnotherAdmin")})
        self.assertEqual(self.call(7, "state")["user"]["role"], "lead")
        self.call(8, "request-access", {"init":signed_identity(8)})
        req = self.call(7, "staff")["requests"][0]
        self.call(7, "staff", dict(action="approve",request=req["request_id"],role="lead",confirmed=True))
        self.call(8, "login", {"init":signed_identity(8)})
        self.assertEqual(self.call(8, "state")["user"]["role"], "lead")
        self.call(8, "clients")
        self.call(8, "staff")
        pending = self.call(6, "staff", grant | {"handle":"@cancelled"})["id"]
        self.call(6, "staff", dict(action="revoke",id=pending,confirmed=True))
        self.call(9, "login", {"init":signed_identity(9,handle="cancelled")}, 403)
        self.call(6, "staff", dict(action="demote",id=target,confirmed=True))
        self.call(7, "login", {"init":signed_identity(7)})
        self.assertEqual(self.call(7, "state")["user"]["role"], "viewer")

    def test_order_lifecycle(self):
        for uid in self.ids:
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
        self.assertFalse(self.call(2, "state")["orders"][0]["mine"])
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


    def test_reopen_aggregate_and_permissions(self):
        for uid in range(1, 7):
            self.call(uid, "login", self.credentials(uid))
        state = self.call(1, "state")
        day = list(state["dashboard"]["days"])[2]
        additives = state["catalog"]["additive"][:2]
        data = dict(plant=1, request_date=state["today"], delivery=day, contract="yes",
                    inn="123456789", project="Site", address="test", grade=state["catalog"]["grade"][0],
                    volume="10.5", first_truck="10:00", interval="20", method="manual", pour_location="A",
                    slump="1", contact="A", phone="000", distance_km="3", additive=additives)
        self.call(1, "orders", data | {"grade":[data["grade"]]}, 400)
        self.call(1, "orders", data | {"additive":["wrong"]}, 400)
        number = self.call(1, "orders", data, 201)["number"]

        def row(uid):
            return self.call(uid, "state")["orders"][0]

        def decision(status):
            return dict(number=number, status=status, version=row(3)["version"], comment="Time")

        self.assertEqual(row(3)["data"]["additive"], additives)
        old = decision("accepted")
        self.call(3, "status", old)
        self.call(4, "status", decision("pending"), 409)
        self.call(1, "edit", data | decision("accepted"), 400)
        self.assertEqual(self.call(4, "state")["dashboard"]["days"][day], 10.5)
        self.assertEqual(self.call(4, "state")["orders"], [])
        self.call(3, "status", decision("pending"))
        self.call(3, "status", old, 409)
        self.assertEqual(self.call(2, "state")["dashboard"]["days"][day], 0)
        self.call(1, "edit", data | decision("pending") | dict(first_truck="14:00",volume="12.5"))
        self.call(3, "status", decision("rejected"))
        self.call(3, "status", decision("pending"))
        self.call(3, "status", decision("accepted"))
        self.call(6, "edit", data | decision("accepted") | dict(volume="16.5"))
        self.assertEqual(row(1)["data"]["manager"], "User1")
        self.assertEqual(row(1)["history"][-1]["changes"]["volume"], ["12.5","16.5"])
        self.assertEqual(row(1)["history"][-2]["comment"], "Time")
        number = self.call(2, "orders", data | {"additive":additives[0]}, 201)["number"]
        self.call(3, "status", decision("accepted"))
        self.assertEqual(self.call(1, "state")["dashboard"]["days"][day], 27)
        self.assertEqual(self.call(6, "state")["dashboard"]["totals"], [[day,1,"accepted",27]])
        config = dict(action="configure", role="viewer", id=2, flags=["own","see1"])
        self.call(1, "staff", config, 403)
        self.call(6, "staff", config | dict(id=6), 400)
        self.call(6, "staff", config | dict(flags=["lead"]), 400)
        self.call(6, "staff", config)
        restricted = self.call(2, "state")
        self.assertIsNone(restricted["dashboard"])
        self.assertEqual(len(restricted["orders"]), 1)
        self.assertNotIn("history", row(2))
        self.call(2, "orders", data, 403)
        self.call(6, "staff", config | dict(role="plant",plant=1,flags=None))
        self.call(2, "status", decision("pending"))
        self.call(6, "staff", config | dict(flags=["own","see1","accepted","review2"]))
        self.call(2, "status", decision("accepted"), 409)
        self.call(6, "status", decision("cancelled"))
        self.assertEqual(row(2)["actions"], [])
        self.assertEqual(self.call(6, "state")["dashboard"]["totals"], [[day,1,"accepted",16.5]])

    def test_same_admin_rights_and_client_policy(self):
        for i in (1, 5, 6):
            self.call(i, "login", self.credentials(i))
        self.call(6, "staff", dict(action="promote",id=5,confirmed=True))
        self.call(5, "login", self.credentials(5))
        self.assertEqual(self.call(5, "state")["user"]["rights"], self.call(6, "state")["user"]["rights"])
        self.call(5, "staff", dict(action="demote",id=6,confirmed=True))
        self.call(6, "state", status=401)
        self.call(6, "login", self.credentials(6))
        self.call(6, "staff", status=403)
        self.call(5, "staff", dict(action="configure",id=1,role="viewer",flags=["export_clients"]))
        self.call(1, "clients")
        self.call(1, "clients", {"rows":[]}, 403)
        self.call(1, "clients", {"customer":{}}, 403)
