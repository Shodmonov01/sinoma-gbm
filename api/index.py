import os
from urllib.parse import parse_qs, urlsplit

from app import Handler, initialize

if not os.getenv("DATABASE_URL"):
    raise RuntimeError("Set DATABASE_URL to a PostgreSQL connection string")

initialize()
initialize(demo=True)


class handler(Handler):
    def dispatch(self, post):
        url = urlsplit(self.path)
        if url.path in ("/api/index", "/api/index.py"):
            endpoint = parse_qs(url.query).get("endpoint", [""])[0]
            if endpoint.removeprefix("demo-") not in {"state", "login", "logout", "orders", "status", "clients"}:
                return self.reply({"error": "endpoint"}, 404)
            self.path = "/api/" + endpoint
        super().dispatch(post)
