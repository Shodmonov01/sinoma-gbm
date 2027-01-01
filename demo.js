const preview = new URLSearchParams(location.search).get("mapPreview") === "1";
const ordersKey = preview ? "sinoma-map-preview-orders-v1" : "sinoma-demo-orders-v1";
const clientsKey = preview ? "sinoma-map-preview-clients-v1" : "sinoma-demo-clients-v1";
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

function previewOrders() {
  const examples = [
    [1, "Жилой комплекс А", "Ахмад Югнаки 3/3", [41.351642,69.388846], 92, "accepted", "08:00", 1],
    [1, "Склад Б", "Сергели", [41.237,69.23], 48, "pending", "09:30", 1],
    [2, "Бизнес-центр В", "Навнихол 3", [41.344535,69.330321], 120, "accepted", "07:30", 1],
    [2, "Жилой комплекс Г", "Мирзо-Улугбек", [41.335,69.345], 65, "pending", "11:00", 2],
    [1, "Площадка Д", "Яккасарай", [41.291,69.251], 36, "rejected", "13:00", 2],
    [2, "Объект Е", "Адрес уточняется", null, 24, "pending", "10:00", 3],
  ];
  const date = dateAfter(0);
  return examples.map(([plant,project,address,p,volume,status,first_truck,day],i)=>({
    number:"F0"+plant+"-"+date.slice(2)+"-"+(i+1),
    plant, delivery:dateAfter(day), volume, status,
    data:{plant, request_date:date, delivery:dateAfter(day), company:"Демо · Стройпроект", inn:"990000001",
      contract:"no", project, address: p ? "Ташкент · "+address+" (учебный объект)" : address,
      lat:p?.[0]??"",lon:p?.[1]??"",volume,grade:"M300", first_truck, interval:30,
      method:"manual",pour_location:"Фундамент",slump:"12",contact:"Демо",phone:"",manager:"Менеджер 1",notes:"Учебная заявка"}
  }));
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
  const totals = [];
  const companies = demoCompanies(orders, catalog);
  const manager = user.role === "manager";
  user.rights = ["own", "others", "see1", "see2", "statistics"];
  if (manager) user.rights.push("create", "edit_own", "add_client");
  if (user.role === "lead") user.rights.push("import_clients", "export_clients");
  for (const row of orders) {
    if (row.status === "accepted" && Object.hasOwn(days, row.delivery)) days[row.delivery] += row.volume;
    totals.push([row.delivery, row.plant, row.status, row.volume]);
    row.mine = manager;
    row.actions = user.role === "plant" ? (row.status === "pending" ? ["accepted","rejected"] : ["pending"])
      : manager && row.status === "pending" ? ["edit"] : [];
  }
  return {
    user, orders: [...orders].sort((a, b) => b.delivery.localeCompare(a.delivery) || b.number.localeCompare(a.number)),
    dashboard: {days, totals}, today: dateAfter(0), catalog: {...catalog, companies: [...companies.values()]},
  };
}

function demoCompanies(orders, catalog) {
  const companies = new Map();
  function add({inn, name, projects}) {
    if (!inn || !name) return;
    const existing = companies.get(inn);
    companies.set(inn, {inn, name, projects: [...new Set([...(existing?.projects || []), ...projects])]});
  }
  for (const row of orders) {
    const {inn, company, project} = row.data;
    add({inn, name: company, projects: project ? [project] : []});
  }
  for (const company of catalog.companies || []) add(company);
  for (const company of JSON.parse(localStorage.getItem(clientsKey) || "[]")) add(company);
  return companies;
}

function importDemoClients(rows) {
  const stored = new Map(JSON.parse(localStorage.getItem(clientsKey) || "[]").map(company => [company.inn, company]));
  const incoming = new Map();
  for (const {inn, name, project} of rows) {
    if (!incoming.has(inn)) incoming.set(inn, {name, projects: new Set()});
    if (project) incoming.get(inn).projects.add(project);
  }
  let projectCount = 0;
  for (const [inn, company] of incoming) {
    projectCount += company.projects.size;
    const projects = new Set([...(stored.get(inn)?.projects || []), ...company.projects]);
    stored.set(inn, {inn, name: company.name, projects: [...projects]});
  }
  localStorage.setItem(clientsKey, JSON.stringify([...stored.values()]));
  return {companies: incoming.size, projects: projectCount};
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
  if(preview && localStorage.getItem(ordersKey)===null) localStorage.setItem(ordersKey,JSON.stringify(previewOrders()));
  const orders = JSON.parse(localStorage.getItem(ordersKey) || "[]");
  if (path === "state") return buildState(user, orders, await products());
  if (path === "clients") {
    if (user.role !== "lead") throw error("access", 403);
    if (data) return importDemoClients(data.rows);
    return {companies: [...demoCompanies(orders, await products()).values()]};
  }
  const current = orders.find(row => row.number === data.number);
  if (path === "status" && user.role === "plant") {
    if (!current || !(current.status === "pending" ? ["accepted","rejected"] : ["pending"]).includes(data.status)) throw error("status", 409);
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
