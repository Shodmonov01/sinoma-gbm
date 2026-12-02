const words = {
  title: ["Заявки на бетон", "Beton buyurtmalari", "混凝土订单"],
  login: ["Войти", "Kirish", "登录"], invite: ["Код приглашения", "Taklif kodi", "邀请码"],
  logout: ["Выйти", "Chiqish", "退出"], create: ["Новая заявка", "Yangi buyurtma", "新订单"],
  plant: ["Завод", "Zavod", "工厂"], manager: ["Ответственный менеджер", "Mas’ul menejer", "负责经理"],
  contract: ["Тип заявки", "Buyurtma turi", "订单类型"], yes: ["Есть контракт", "Shartnoma bor", "有合同"], no: ["Нет контракта", "Shartnoma yo‘q", "无合同"],
  request_date: ["Дата заявки", "Buyurtma sanasi", "申请日期"], delivery: ["Дата поставки", "Yetkazish sanasi", "交付日期"],
  company: ["Компания", "Kompaniya", "公司"], inn: ["ИНН", "STIR", "税号"], project: ["Проект", "Loyiha", "项目"],
  address: ["Адрес поставки", "Yetkazish manzili", "交付地址"], grade: ["Марка бетона", "Beton markasi", "混凝土等级"],
  special: ["Специальные марки", "Maxsus markalar", "特殊等级"], additive: ["Добавка", "Qo‘shimcha", "添加剂"],
  volume: ["Объём, м³", "Hajm, m³", "体积，m³"], first_truck: ["Прибытие первой машины", "Birinchi mashina kelishi", "首车到达时间"],
  interval: ["Интервал, мин", "Oraliq, daqiqa", "车间隔，分钟"], method: ["Метод заливки", "Quyish usuli", "浇筑方式"],
  manual: ["Ручная заливка", "Qo‘lda quyish", "人工浇筑"], pump: ["Автобетононасос", "Avtobeton nasosi", "混凝土泵车"],
  boom: ["Длина стрелы", "Strela uzunligi", "泵车臂长"], pump_provider: ["Кто предоставляет насос", "Nasos yetkazuvchisi", "泵车提供方"],
  client: ["Клиент", "Mijoz", "客户"], pump_time: ["Прибытие насоса", "Nasos kelishi", "泵车到达时间"],
  pour_location: ["Место заливки", "Quyish joyi", "浇筑位置"], slump: ["Конус осадки", "Konus cho‘kishi", "坍落度"],
  contact: ["Контактное лицо", "Aloqa uchun shaxs", "联系人"], phone: ["Телефон", "Telefon", "电话"],
  distance: ["Расстояние от завода", "Zavoddan masofa", "距工厂距离"], notes: ["Примечания", "Izohlar", "备注"],
  lat: ["Широта", "Kenglik", "纬度"], lon: ["Долгота", "Uzunlik", "经度"],
  geo: ["Моё местоположение", "Joylashuvim", "我的位置"],
  pending: ["В обработке", "Ko‘rib chiqilmoqda", "处理中"], accepted: ["Принято", "Qabul qilindi", "已接受"],
  rejected: ["Отказано", "Rad etildi", "已拒绝"], accept: ["Принять", "Qabul qilish", "接受"],
  reject: ["Отказать", "Rad etish", "拒绝"], save: ["Отправить", "Yuborish", "提交"],
  days: ["Принято на ближайшие 5 дней", "Keyingi 5 kunga qabul qilingan", "未来五天已接受订单"],
  tomorrow: ["Объёмы на завтра", "Ertangi hajmlar", "明日体积"],
  search: ["ИНН или название компании", "STIR yoki kompaniya nomi", "税号或公司名称"],
  refresh: ["Обновить", "Yangilash", "刷新"], empty: ["Заявок пока нет", "Buyurtmalar yo‘q", "暂无订单"],
  error: ["Не удалось выполнить операцию", "Amal bajarilmadi", "操作失败"],
  saved: ["Заявка отправлена", "Buyurtma yuborildi", "订单已提交"],
};
const app = document.querySelector("#app");
const notice = document.querySelector("#notice");
const language = document.querySelector("#language");
language.value = localStorage.getItem("language") || "0";
let state;
const t = key => words[key]?.[Number(language.value)] || key;
const esc = value => String(value ?? "").replace(/[&<>"']/g, ch => ({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"})[ch]);
const option = (value, label = value) => `<option value="${esc(value)}">${esc(label)}</option>`;
const options = values => values.map(v => Array.isArray(v) ? option(...v) : option(v, t(v))).join("");
const field = (key, type = "text", attrs = "required") => `<label>${t(key)}<input name="${key}" type="${type}" ${attrs}></label>`;
const select = (key, values, attrs = "required") => `<label>${t(key)}<select name="${key}" ${attrs}>${option("", "—")}${options(values)}</select></label>`;

async function api(path, data) {
  const response = await fetch("/api/" + path, data === undefined ? {} : {
    method: "POST", headers: {"Content-Type": "application/json"}, body: JSON.stringify(data),
  });
  const result = await response.json();
  if (!response.ok) throw Object.assign(new Error(result.error), {status: response.status});
  return result;
}
const init = () => window.Telegram?.WebApp?.initData || "";
function fail(error) { notice.textContent = t("error") + " (" + error.message + ")"; }
async function load(auto = false) {
  try {
    state = await api("state");
    render();
  } catch (error) {
    if (error.status !== 401) return fail(error);
    state = null;
    if (auto && init()) {
      try { await api("login", {init: init(), invite: ""}); return load(); } catch {}
    }
    renderLogin();
  }
}
function renderLogin() {
  app.innerHTML = `<section><h1>${t("title")}</h1><form class="grid">${field("invite")}<button>${t("login")}</button></form></section>`;
  app.querySelector("form").onsubmit = async event => {
    event.preventDefault();
    try {
      await api("login", {init: init(), invite: event.currentTarget.elements.invite.value});
      notice.textContent = "";
      await load();
    } catch (error) { fail(error); }
  };
}
function render() {
  const {user, orders, dashboard} = state;
  const plants = user.plant ? [user.plant] : [1, 2];
  const metric = (label, value) => `<div class="metric">${esc(label)}<strong>${esc(value)}</strong></div>`;
  app.innerHTML = `<div class="toolbar"><strong>${esc(user.name)}</strong><button id="refresh">${t("refresh")}</button><button id="logout">${t("logout")}</button></div>
    <h1>${t("title")}</h1><section><h2>${t("days")}</h2><div class="grid">${Object.entries(dashboard.days).map(([day,count]) => metric(day,count)).join("")}</div></section>
    <section><h2>${t("tomorrow")}</h2><div class="grid">${plants.flatMap(p => ["accepted","rejected","pending"].map(s => metric(`${t("plant")} ${p} · ${t(s)}`, (dashboard.tomorrow[p + ":" + s] || 0).toLocaleString() + " m³"))).join("")}</div></section>
    ${user.role === "manager" ? formMarkup() : ""}
    ${orders.length ? orders.map(row => `<details><summary>${esc(row.number)} · ${esc(row.delivery)} · ${esc(row.data.company)} · ${t(row.status)}</summary>
      <dl>${Object.entries(row.data).filter(([, v]) => v && (!Array.isArray(v) || v.length)).map(([k,v]) => `<dt>${esc(t(k))}</dt><dd>${esc(t(v))}</dd>`).join("")}</dl>
      ${user.role === "plant" && row.status === "pending" ? `<button data-number="${esc(row.number)}" data-status="accepted">${t("accept")}</button><button data-number="${esc(row.number)}" data-status="rejected">${t("reject")}</button>` : ""}</details>`).join("") : `<p>${t("empty")}</p>`}`;
  document.querySelector("#refresh").onclick = () => load();
  document.querySelector("#logout").onclick = async () => {
    try { await api("logout", {}); await load(); } catch (error) { fail(error); }
  };
  for (const button of app.querySelectorAll("[data-status]")) {
    button.onclick = async () => {
      button.disabled = true;
      try { await api("status", button.dataset); await load(); }
      catch (error) { fail(error); button.disabled = false; }
    };
  }
  if (user.role === "manager") bindForm();
}
function formMarkup() {
  const {catalog, today, user} = state;
  return `<section><h2>${t("create")}</h2><form id="order">
    <div class="grid">${select("plant", [[1,1],[2,2]])}${select("contract", ["yes","no"])}
    ${field("request_date","date",`required value="${today}"`)}${field("delivery","date",`required min="${today}"`)}
    ${field("manager","text",`disabled value="${esc(user.name)}"`)}</div>
    <fieldset id="lookup" class="grid" hidden disabled>${field("search","search","")}${select("company", [])}${field("inn","text","readonly")}${select("project", [])}</fieldset>
    <fieldset id="manual-company" class="grid">${field("company")}${field("inn")}${field("project")}</fieldset>
    <div class="grid">${field("address")}${select("grade",catalog.grade)}${select("special",catalog.special,"multiple")}${select("additive",catalog.additive,"")}
    ${field("volume","number",'required min="0.001" step="any"')}${field("first_truck","time")}${field("interval","number",'required min="1"')}${select("method",["manual","pump"])}</div>
    <fieldset id="pump" class="grid" hidden disabled>${select("boom",catalog.boom)}${select("pump_provider",["client","plant"])}${field("pump_time","time")}</fieldset>
    <div class="grid">${field("pour_location")}${field("slump")}${field("contact")}${field("phone","tel")}${select("distance",catalog.distance)}
    ${field("lat","number",'step="any" min="-90" max="90"')}${field("lon","number",'step="any" min="-180" max="180"')}
    <label>${t("notes")}<textarea name="notes" maxlength="2000"></textarea></label></div>
    <fieldset><button type="button" id="geo">${t("geo")}</button><button>${t("save")}</button></fieldset></form></section>`;
}
function bindForm() {
  const form = document.querySelector("#order");
  const lookup = document.querySelector("#lookup");
  const manual = document.querySelector("#manual-company");
  const pump = document.querySelector("#pump");
  const toggle = (section, enabled) => { section.hidden = section.disabled = !enabled; };
  form.elements.contract.onchange = () => {
    const exists = form.elements.contract.value === "yes";
    toggle(lookup, exists);
    toggle(manual, !exists);
  };
  form.elements.method.onchange = () => toggle(pump, form.elements.method.value === "pump");
  const company = lookup.querySelector('[name="company"]');
  const inn = lookup.querySelector('[name="inn"]');
  const project = lookup.querySelector('[name="project"]');
  const search = lookup.querySelector('[name="search"]');
  company.onchange = () => {
    const selected = state.catalog.companies.find(item => item.inn === company.value);
    inn.value = selected?.inn || "";
    project.innerHTML = option("", "—") + (selected?.projects || []).map(v => option(v)).join("");
  };
  search.oninput = () => {
    const query = search.value.trim().toLowerCase();
    company.innerHTML = option("", "—") + state.catalog.companies
      .filter(item => item.name.toLowerCase().includes(query) || item.inn.includes(query))
      .map(item => option(item.inn, item.name)).join("");
    company.onchange();
  };
  search.oninput();
  document.querySelector("#geo").onclick = () => {
    if (!navigator.geolocation) return fail(new Error("GPS"));
    navigator.geolocation.getCurrentPosition(({coords}) => {
      form.elements.lat.value = coords.latitude;
      form.elements.lon.value = coords.longitude;
    }, () => fail(new Error("GPS")));
  };
  form.onsubmit = async event => {
    event.preventDefault();
    const values = new FormData(form);
    const data = Object.fromEntries(values);
    delete data.search;
    data.special = values.getAll("special").filter(Boolean);
    event.submitter.disabled = true;
    try {
      const {number} = await api("orders", data);
      notice.textContent = t("saved") + " · " + number;
      await load();
    } catch (error) { fail(error); event.submitter.disabled = false; }
  };
}
language.onchange = () => {
  localStorage.setItem("language", language.value);
  document.documentElement.lang = ["ru", "uz", "zh"][Number(language.value)];
  if (state) render(); else renderLogin();
};
document.documentElement.lang = ["ru", "uz", "zh"][Number(language.value)];
window.Telegram?.WebApp?.ready();
load(true);
