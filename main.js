const words = {
  client_block: ["Клиент и проект", "Mijoz va loyiha", "客户与项目"],
  concrete_block: ["Бетон и подача", "Beton va quyish", "混凝土与浇筑"],
  delivery_block: ["Доставка и контакты", "Yetkazish va aloqa", "配送与联系"],
  order_list: ["Список заявок", "Buyurtmalar ro‘yxati", "订单列表"],
  password: ["Демо-пароль", "Demo parol", "演示密码"],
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
  distance_km: ["Расстояние от завода, км", "Zavoddan masofa, km", "距工厂距离，公里"],
  map_url: ["Ссылка на карту", "Xarita havolasi", "地图链接"],
  telegram: ["Текст для Telegram", "Telegram uchun matn", "Telegram 消息"],
  copied: ["Текст скопирован", "Matn nusxalandi", "已复制"],
  copy_manual: ["Текст выделен. Скопируйте его вручную.", "Matn belgilandi. Uni qo‘lda nusxalang.", "文本已选中，请手动复制。"],
  add_client: ["Добавить клиента", "Mijoz qo‘shish", "添加客户"],
  pick_client: ["Выбрать из списка", "Ro‘yxatdan tanlash", "从列表选择"],
  save_client: ["Клиент появится в списке после отправки заявки.", "Buyurtma yuborilgach, mijoz ro‘yxatga qo‘shiladi.", "提交订单后，客户将加入列表。"],
  map: ["Открыть на карте", "Xaritada ochish", "在地图中打开"],
  copy_telegram: ["Скопировать для Telegram", "Telegram uchun nusxalash", "复制到 Telegram"],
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
const demo = new URLSearchParams(location.search).get("demo") === "1";
if (demo) document.querySelector("header strong").textContent += " · DEMO";
const language = document.querySelector("#language");
language.value = localStorage.getItem("language") || "0";
let state;
const t = key => words[key]?.[Number(language.value)] || key;
const esc = value => String(value ?? "").replace(/[&<>"']/g, ch => ({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"})[ch]);
const option = (value, label = value) => `<option value="${esc(value)}">${esc(label)}</option>`;
const options = values => values.map(v => Array.isArray(v) ? option(...v) : option(v, t(v))).join("");
const field = (key, type = "text", attrs = "required") => `<label>${t(key)}<input name="${key}" type="${type}" ${attrs}></label>`;
const select = (key, values, attrs = "required") => `<label>${t(key)}<select name="${key}" ${attrs}>${option("", "—")}${options(values)}</select></label>`;

function mapUrl(data) {
  if (data.map_url) {
    try {
      const url = new URL(data.map_url);
      return url.protocol === "https:" && !url.username && !url.password ? url.href : "";
    } catch {
      return "";
    }
  }
  if ([data.lat, data.lon].some(value => value == null || value === "")) return "";
  const lat = Number(data.lat);
  const lon = Number(data.lon);
  if (!Number.isFinite(lat) || !Number.isFinite(lon) || Math.abs(lat) > 90 || Math.abs(lon) > 180) return "";
  return "https://www.google.com/maps/search/?api=1&query=" + encodeURIComponent(`${lat},${lon}`);
}

function telegramText(row) {
  const d = row.data;
  const distance = d.distance_km != null && d.distance_km !== "" ? `${d.distance_km} км` : d.distance;
  const plant = `завод №${row.plant} / ${row.plant}号工厂`;
  const labels = {
    company: "施工单位 / Строительная организация", inn: "税号 / ИНН", project: "工程名称 / Проект",
    address: "工程地址 / Адрес", first_truck: "浇筑时间 / Время первой машины",
    pour_location: "施工部位 / Место заливки", grade: "强度等级 / Марка бетона",
    slump: "坍落度 / Конус осадки", notes: "备注 / Примечания",
  };
  const line = (label, value) => value == null || value === "" ? "" : `${label}: ${value}`;
  const labeled = key => line(labels[key], d[key]);
  return [
    `生产任务通知单 / Заявка на поставку бетона · ${row.delivery.replaceAll("-", ".")} · ${row.number}`,
    ...["company", "inn", "project", "address", "first_truck"].map(labeled),
    line("联系人 / Контакт", [d.contact, d.phone].filter(Boolean).join(" ")),
    ...["pour_location", "grade", "slump"].map(labeled),
    line("特殊等级 / Специальные марки", d.special?.join(", ")),
    line("添加剂 / Добавка", d.additive),
    line("浇筑方式 / Метод заливки", d.method === "pump" ? "泵送 / Автобетононасос" : "人工 / Ручная"),
    d.method === "pump" && line("泵车 / Насос", [d.boom, d.pump_provider === "plant" ? "工厂 / Завод" : "客户 / Клиент", d.pump_time].filter(Boolean).join(" · ")),
    line("计划方量 / Объём", `${row.volume} м³`),
    line("离站距离 / Расстояние", [distance, plant].filter(Boolean).join(" · ")),
    line("负责销售 / Ответственный менеджер", d.manager),
    "发车前与现场确认方量 / Перед выездом подтвердить объём с объектом",
    line("发车间隔 / Интервал", d.interval ? `${d.interval} мин` : ""),
    line("定位 / Геолокация", mapUrl(d)),
    labeled("notes"),
  ].filter(Boolean).join("\n");
}

async function api(path, data) {
  const response = await fetch("/api/" + (demo ? "demo-" : "") + path, data === undefined ? {} : {
    method: "POST", headers: {"Content-Type": "application/json"}, body: JSON.stringify(data),
  });
  const result = await response.json();
  if (!response.ok) throw Object.assign(new Error(result.error), {status: response.status});
  return result;
}
const init = () => window.Telegram?.WebApp?.initData || "";
function fail(error) { notice.textContent = t("error") + " (" + error.message + ")"; }
async function load(auto = false, preserve = false) {
  try {
    state = await api("state");
    render(preserve);
  } catch (error) {
    if (error.status !== 401) return fail(error);
    state = null;
    if (!demo && auto && init()) {
      try { await api("login", {init: init(), invite: ""}); return load(); } catch {}
    }
    renderLogin();
  }
}
function renderLogin() {
  app.innerHTML = `<section class="login-panel"><h1>${t("title")}</h1><form class="grid">${field(demo ? "password" : "invite", demo ? "password" : "text", 'required autocapitalize="none" spellcheck="false"')}<button>${t("login")}</button></form></section>`;
  app.querySelector("form").onsubmit = async event => {
    event.preventDefault();
    try {
      await api("login", {init: demo ? "" : init(), invite: event.currentTarget.elements[demo ? "password" : "invite"].value});
      notice.textContent = "";
      await load();
    } catch (error) { fail(error); }
  };
}
function render(preserve = false) {
  const previous = document.querySelector("#order");
  const draft = preserve && previous ? Array.from(previous.elements)
    .filter(control => control.name && !control.readOnly)
    .map(control => [control.closest("fieldset[id]")?.id, control.name,
      control.multiple ? Array.from(control.selectedOptions, option => option.value) : control.value]) : [];
  const addingClient = !document.querySelector("#manual-company")?.hidden;
  const opened = new Set(Array.from(app.querySelectorAll("details[open]"), detail => detail.dataset.order));
  const {user, orders, dashboard} = state;
  const plants = user.plant && !demo ? [user.plant] : [1, 2];
  const metric = (label, value, status = "") => `<div class="metric ${status}">${esc(label)}<strong>${esc(value)}</strong></div>`;
  const locale = ["ru", "uz", "zh"][Number(language.value)];
  const shortDate = new Intl.DateTimeFormat(locale, {day:"numeric",month:"short",timeZone:"UTC"});
  app.innerHTML = `<section class="hero"><div><div class="toolbar"><strong>${esc(user.name)}</strong><button id="refresh">${t("refresh")}</button><button id="logout">${t("logout")}</button></div>
    <h1>${t("title")}</h1></div>${user.role === "manager" ? `<a class="primary-link" href="#new-order">${t("create")}</a>` : ""}</section>
    <div class="dashboard"><section><h2>${t("days")}</h2><div class="days">${Object.entries(dashboard.days).map(([day,count]) => metric(shortDate.format(new Date(day)),count)).join("")}</div></section>
    <section><h2>${t("tomorrow")}</h2><div class="plant-columns">${plants.map(p => `<div class="plant-column"><h3>${t("plant")} №${p}</h3><div class="volumes">${["accepted","rejected","pending"].map(s => metric(t(s), (dashboard.tomorrow[p + ":" + s] || 0).toLocaleString(locale) + " m³", s)).join("")}</div></div>`).join("")}</div></section></div>
    ${user.role === "manager" ? formMarkup() : ""}
    <h2 class="section-title">${t("order_list")}</h2>
    ${orders.length ? orders.map(row => `<details data-order="${esc(row.number)}" ${opened.has(row.number) ? "open" : ""}><summary><span><span class="order-company">${esc(row.data.company)}</span><span class="order-meta">${esc(row.number)} · ${esc(row.delivery)} · ${esc(row.volume)} m³</span></span><span class="status ${esc(row.status)}">${t(row.status)}</span></summary>
      <dl>${Object.entries(row.data).filter(([key, v]) => !["lat","lon","map_url"].includes(key) && !(key === "distance" && row.data.distance_km != null && row.data.distance_km !== "") && v != null && v !== "" && (!Array.isArray(v) || v.length)).map(([k,v]) => `<div class="order-field"><dt>${esc(t(k))}</dt><dd>${esc(t(v))}</dd></div>`).join("")}</dl>
      ${mapUrl(row.data) ? `<p><a href="${esc(mapUrl(row.data))}" target="_blank" rel="noopener noreferrer">${t("map")}</a></p>` : ""}
      <textarea rows="5" readonly hidden aria-label="${t("telegram")}">${esc(telegramText(row))}</textarea>
      <p><button type="button" data-copy>${t("copy_telegram")}</button></p>
      ${user.role === "plant" && row.status === "pending" ? `<div class="order-actions"><button data-number="${esc(row.number)}" data-status="accepted">${t("accept")}</button><button data-number="${esc(row.number)}" data-status="rejected">${t("reject")}</button></div>` : ""}</details>`).join("") : `<p class="empty">${t("empty")}</p>`}`;
  document.querySelector("#refresh").onclick = () => load(false, true);
  document.querySelector("#logout").onclick = async () => {
    try { await api("logout", {}); notice.textContent = ""; await load(); } catch (error) { fail(error); }
  };
  for (const button of app.querySelectorAll("[data-status]")) {
    button.onclick = async () => {
      const actions = button.closest("details").querySelectorAll("[data-status]");
      actions.forEach(action => { action.disabled = true; });
      try { await api("status", button.dataset); await load(); }
      catch (error) { fail(error); actions.forEach(action => { action.disabled = false; }); }
    };
  }
  for (const button of app.querySelectorAll("[data-copy]")) {
    button.onclick = async () => {
      const textarea = button.closest("details").querySelector("textarea");
      try {
        await navigator.clipboard.writeText(textarea.value);
        button.textContent = t("copied");
      } catch {
        textarea.hidden = false;
        textarea.focus();
        textarea.select();
        button.textContent = t("copy_manual");
      }
    };
  }
  if (user.role === "manager") {
    bindForm();
    if (draft.length && addingClient) document.querySelector("#client-mode").onclick(false);
    for (const [group, name, value] of draft) {
      const container = group ? document.getElementById(group) : document.querySelector("#order");
      const control = container.querySelector(`[name="${CSS.escape(name)}"]`);
      if (Array.isArray(value)) {
        for (const option of control.options) option.selected = value.includes(option.value);
      } else {
        control.value = value;
      }
      if (name === "search") control.oninput();
      else if (control.onchange) control.onchange();
    }
  }
}
function formMarkup() {
  const {catalog, today, user} = state;
  const productOptions = key => catalog[key].map(value => [
    value, Number(language.value) === 2 ? catalog.zh?.[key]?.[value] || value : value,
  ]);
  return `<section id="new-order"><h2>${t("create")}</h2><form id="order">
    <fieldset class="form-block"><legend>${t("client_block")}</legend>
    <div class="grid">${select("plant", [[1,1],[2,2]])}${select("contract", ["no","yes"])}
    ${field("request_date","date",`required value="${today}"`)}${field("delivery","date",`required min="${today}"`)}
    ${field("manager","text",`disabled value="${esc(user.name)}"`)}</div>
    <fieldset id="lookup" class="grid">${field("search","search","")}${select("company", [])}${field("inn","text","readonly")}${field("project","text",'required list="client-projects"')}<datalist id="client-projects"></datalist></fieldset>
    <fieldset id="manual-company" class="grid" hidden disabled>${field("company")}${field("inn","text",'required inputmode="numeric"')}${field("project")}<small>${t("save_client")}</small></fieldset>
    <p><button type="button" id="client-mode">${t("add_client")}</button></p></fieldset>
    <fieldset class="form-block"><legend>${t("concrete_block")}</legend>
    <div class="grid">${select("grade",productOptions("grade"))}${select("special",productOptions("special"),"multiple")}${select("additive",productOptions("additive"),"")}
    ${field("volume","number",'required min="0.001" step="any"')}${field("first_truck","time")}${field("interval","number",'required min="1"')}${select("method",["manual","pump"])}</div>
    <fieldset id="pump" class="grid" hidden disabled>${select("boom",catalog.boom)}${select("pump_provider",["client","plant"])}${field("pump_time","time")}</fieldset></fieldset>
    <fieldset class="form-block"><legend>${t("delivery_block")}</legend>
    <div class="grid">${field("address")}${field("pour_location")}${field("slump")}${field("contact")}${field("phone","tel")}
    ${field("distance_km","text",'required inputmode="decimal" pattern="[0-9]+([.,][0-9]+)?" placeholder="17"')}
    ${field("map_url","url",'maxlength="500" pattern="https://.+" placeholder="https://yandex.com/maps/..."')}
    <label>${t("notes")}<textarea name="notes" maxlength="2000"></textarea></label></div>
    </fieldset>
    <div class="form-actions"><button type="submit">${t("save")}</button></div></form></section>`;
}
function bindForm() {
  const form = document.querySelector("#order");
  form.elements.contract.value = "no";
  const lookup = document.querySelector("#lookup");
  const manual = document.querySelector("#manual-company");
  const pump = document.querySelector("#pump");
  const toggle = (section, enabled) => { section.hidden = section.disabled = !enabled; };
  const clientMode = document.querySelector("#client-mode");
  clientMode.onclick = (event) => {
    const adding = manual.hidden;
    toggle(lookup, !adding);
    toggle(manual, adding);
    clientMode.textContent = t(adding ? "pick_client" : "add_client");
    if (event !== false) (adding ? manual : lookup).querySelector("input").focus();
  };
  form.elements.method.onchange = () => toggle(pump, form.elements.method.value === "pump");
  const company = lookup.querySelector('[name="company"]');
  const inn = lookup.querySelector('[name="inn"]');
  const project = lookup.querySelector('[name="project"]');
  const projectList = document.querySelector("#client-projects");
  const search = lookup.querySelector('[name="search"]');
  company.onchange = () => {
    const selected = state.catalog.companies.find(item => item.inn === company.value);
    inn.value = selected?.inn || "";
    const projects = selected?.projects || [];
    projectList.innerHTML = projects.map(v => option(v)).join("");
    project.value = projects.length === 1 ? projects[0] : "";
  };
  search.oninput = () => {
    const query = search.value.trim().toLowerCase();
    company.innerHTML = option("", "—") + state.catalog.companies
      .filter(item => item.name.toLowerCase().includes(query) || item.inn.includes(query))
      .map(item => option(item.inn, item.name)).join("");
    company.onchange();
  };
  search.oninput();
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
  if (state) render(true); else renderLogin();
};
document.documentElement.lang = ["ru", "uz", "zh"][Number(language.value)];
function initializeTelegram(webApp) {
  if (!webApp) return;
  webApp.ready();
  if (!webApp.initData) return;
  webApp.expand();
  if (!webApp.isVersionAtLeast("8.0") || typeof webApp.requestFullscreen !== "function") return;

  const syncFullscreen = () => {
    document.documentElement.classList.toggle("telegram-fullscreen", webApp.isFullscreen);
  };
  webApp.onEvent("fullscreenChanged", syncFullscreen);
  webApp.onEvent("fullscreenFailed", syncFullscreen);
  syncFullscreen();
  if (!webApp.isFullscreen) {
    try {
      webApp.requestFullscreen();
    } catch {
      syncFullscreen();
    }
  }
}
initializeTelegram(window.Telegram?.WebApp);
load(true);
