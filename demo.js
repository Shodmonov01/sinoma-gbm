const ordersKey = "sinoma-demo-orders-v1";
const roleKey = "sinoma-demo-role";
const profiles = {
  manager1: {name: "Менеджер 1", role: "manager", plant: null},
  dispatcher: {name: "Диспетчер", role: "plant", plant: 1},
  owner: {name: "Owner", role: "lead", plant: null},
};
const calendar = new Intl.DateTimeFormat("en-CA", {
  timeZone: "Asia/Tashkent", year: "numeric", month: "2-digit", day: "2-digit",
});
let catalogPromise;

function dateAfter(days) {
  const parts = Object.fromEntries(calendar.formatToParts(Date.now() + days * 86400000)
    .map(({type, value}) => [type, value]));
  return [parts.year, parts.month, parts.day].join("-");
}

function error(message, status = 400) {
  return Object.assign(new Error(message), {status});
}

function products() {
  catalogPromise ||= fetch("/catalog.json")
    .then(response => {
      if (!response.ok) throw error("catalog", response.status);
      return response.json();
    })
    .catch(failure => { catalogPromise = undefined; throw failure; });
  return catalogPromise;
}

function buildState(user, orders, catalog) {
  const days = Object.fromEntries(Array.from({length: 5}, (_, i) => [dateAfter(i + 1), 0]));
  const tomorrowDate = dateAfter(1);
  const tomorrow = {};
  const companies = new Map((catalog.companies || []).map(company =>
    [company.inn, {...company, projects: [...company.projects]}]));
  for (const row of orders) {
    if (row.status === "accepted" && Object.hasOwn(days, row.delivery)) days[row.delivery]++;
    if (row.delivery === tomorrowDate) {
      const key = row.plant + ":" + row.status;
      tomorrow[key] = (tomorrow[key] || 0) + row.volume;
    }
    const {inn, company, project} = row.data;
    if (!inn || !company) continue;
    if (!companies.has(inn)) companies.set(inn, {inn, name: company, projects: []});
    const projects = companies.get(inn).projects;
    if (project && !projects.includes(project)) projects.push(project);
  }
  return {
    user, orders: [...orders].sort((a, b) => b.delivery.localeCompare(a.delivery) || b.number.localeCompare(a.number)),
    dashboard: {days, tomorrow}, today: dateAfter(0), catalog: {...catalog, companies: [...companies.values()]},
  };
}

export async function demoApi(path, data) {
  if (path === "login") {
    const password = data.invite.toLowerCase();
    if (!Object.hasOwn(profiles, password)) throw error("auth", 403);
    sessionStorage.setItem(roleKey, password);
    return {ok: true};
  }
  if (path === "logout") {
    sessionStorage.removeItem(roleKey);
    return {ok: true};
  }
  const role = sessionStorage.getItem(roleKey);
  if (!Object.hasOwn(profiles, role)) throw error("auth", 401);
  const user = profiles[role];
  const orders = JSON.parse(localStorage.getItem(ordersKey) || "[]");
  if (path === "state") return buildState(user, orders, await products());
  const current = orders.find(row => row.number === data.number);
  if (path === "status" && user.role === "plant") {
    if (!["accepted", "rejected"].includes(data.status)) throw error("status");
    if (current?.status !== "pending") throw error("status", 409);
    current.status = data.status;
  } else if (["orders", "edit"].includes(path) && user.role === "manager") {
    if (path === "edit" && !current) throw error("order", 404);
    const fields = {...data};
    delete fields.number;
    delete fields.request_id;
    const plant = Number(fields.plant || current?.plant || 1);
    const delivery = fields.delivery || "";
    const volume = Number(fields.volume || 0);
    const requestDate = fields.request_date || dateAfter(0);
    const prefix = `F${String(plant).padStart(2, "0")}-${requestDate.slice(2)}-`;
    const sequence = Math.max(0, ...orders.filter(row => row.number.startsWith(prefix))
      .map(row => Number(row.number.slice(prefix.length)))) + 1;
    const number = current?.number || prefix + sequence;
    if (fields.method !== "pump") {
      delete fields.boom;
      delete fields.pump_provider;
      delete fields.pump_time;
    }
    const row = {
      number, plant, delivery, volume, status: current?.status || "pending",
      data: {...fields, plant, request_date: requestDate, manager: current?.data.manager || user.name},
    };
    if (current) orders[orders.indexOf(current)] = row;
    else orders.push(row);
    localStorage.setItem(ordersKey, JSON.stringify(orders));
    return {number};
  } else {
    throw error("access", 403);
  }
  localStorage.setItem(ordersKey, JSON.stringify(orders));
  return {ok: true};
}
