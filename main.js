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
  contract_project: ["Проект", "Loyiha", "项目"],
  address: ["Адрес поставки", "Yetkazish manzili", "交付地址"], grade: ["Марка бетона", "Beton markasi", "混凝土等级"],
  special: ["Специальные марки", "Maxsus markalar", "特殊等级"], additive: ["Добавка", "Qo‘shimcha", "添加剂"],
  special_choose: ["Выберите при необходимости", "Kerak bo‘lsa, tanlang", "按需选择"],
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
  catalog_hint: ["Выберите компанию и проект из справочника.", "Kompaniya va loyihani ma’lumotnomadan tanlang.", "从名录中选择公司和项目。"],
  no_matches: ["Компания не найдена", "Kompaniya topilmadi", "未找到公司"],
  no_projects: ["У компании нет проектов в справочнике", "Kompaniyaning loyihalari topilmadi", "该公司在名录中没有项目"],
  work_access: ["Рабочий вход", "Ishchi kirish", "正式登录"],
  demo_access: ["Вход в демо", "Demoga kirish", "演示登录"],
  open_demo: ["Открыть демо", "Demoni ochish", "打开演示"],
  demo_help: ["Тестовые пароли: manager1, dispatcher или owner.", "Sinov parollari: manager1, dispatcher yoki owner.", "演示密码：manager1、dispatcher 或 owner。"],
  telegram_login: ["Менеджеры и руководители входят через Telegram. Диспетчерская может войти здесь по приглашению.", "Menejer va rahbarlar Telegram orqali kiradi. Dispetcher bu yerda taklif kodi orqali kirishi mumkin.", "经理和主管通过 Telegram 登录。调度员可使用邀请码登录。"],
  telegram_continue: ["Войти через Telegram", "Telegram orqali kirish", "通过 Telegram 登录"],
  invite_invalid: ["Код приглашения неверный или уже использован.", "Taklif kodi noto‘g‘ri yoki ishlatilgan.", "邀请码无效或已使用。"],
  invite_required: ["Первый вход требует кода приглашения.", "Birinchi kirish uchun taklif kodi kerak.", "首次登录需要邀请码。"],
  telegram_required: ["Для этого приглашения откройте приложение через @sinoma_bot.", "Bu taklif uchun ilovani @sinoma_bot orqali oching.", "请通过 @sinoma_bot 打开应用以使用此邀请码。"],
  telegram_expired: ["Проверка Telegram устарела. Закройте мини‑апп и откройте его заново через бота.", "Telegram tekshiruvi eskirgan. Mini-ilovani yoping va bot orqali qayta oching.", "Telegram 验证已过期。请关闭小程序并通过机器人重新打开。"],
  telegram_invalid: ["Не удалось подтвердить аккаунт Telegram. Закройте мини‑апп и откройте его заново через бота.", "Telegram hisobini tasdiqlab bo‘lmadi. Mini-ilovani yoping va bot orqali qayta oching.", "无法验证 Telegram 账号。请关闭小程序并通过机器人重新打开。"],
  telegram_linked: ["У этого Telegram-аккаунта уже есть привязка. Войдите через Telegram без кода.", "Bu Telegram hisobi allaqachon bog‘langan. Taklif kodisiz Telegram orqali kiring.", "此 Telegram 账号已绑定。请直接通过 Telegram 登录。"],
  signed_out: ["Вы вышли из аккаунта.", "Hisobdan chiqdingiz.", "您已退出登录。"],
  invalid_field: ["Проверьте поле", "Maydonni tekshiring", "请检查字段"],
  invalid_login: ["Не удалось войти. Проверьте код или пароль.", "Kirish amalga oshmadi. Kod yoki parolni tekshiring.", "登录失败，请检查邀请码或密码。"],
  status_changed: ["Статус уже изменён. Список обновлён.", "Holat allaqachon o‘zgargan. Ro‘yxat yangilandi.", "状态已更新，列表已刷新。"],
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
let demo = new URLSearchParams(location.search).get("demo") === "1";
const brand = document.querySelector("header strong");
const demoPasswords = new Set(["manager1", "dispatcher", "owner"]);
const manualLogoutKey = "sinoma-work-signed-out";
brand.textContent = demo ? "SINOMA GBM · DEMO" : "SINOMA GBM";
const language = document.querySelector("#language");
language.value = localStorage.getItem("language") || "0";
let state;
let pendingOrderId;
let submitting = false;
let stateRequest = 0;
let authBusy = false;
let needsInvite = false;
let authNotice;
const t = key => words[key]?.[Number(language.value)] || key;
const esc = value => String(value ?? "").replace(/[&<>"']/g, ch => ({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"})[ch]);
const option = (value, label = value) => `<option value="${esc(value)}">${esc(label)}</option>`;
const options = values => values.map(v => Array.isArray(v) ? option(...v) : option(v, t(v))).join("");
const field = (key, type = "text", attrs = "required") => `<label>${t(key)}<input name="${key}" type="${type}" ${attrs}></label>`;
const select = (key, values, attrs = "required") => `<label>${t(key)}<select name="${key}" ${attrs}>${option("", "—")}${options(values)}</select></label>`;
const profileName = user => language.value === "2" && user.name_zh ? user.name_zh : user.name;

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
    address: "工程地址 / Адрес", first_truck: "首车到达时间 / Время первой машины",
    pour_location: "施工部位 / Место заливки", grade: "强度等级 / Марка бетона",
    slump: "坍落度 / Конус осадки", notes: "备注 / Примечания",
  };
  const line = (label, value) => value == null || value === "" ? "" : `${label}: ${value}`;
  const labeled = key => line(labels[key], d[key]);
  return [
    `生产任务通知单 / Заявка на поставку бетона · ${row.delivery.replaceAll("-", ".")} · ${row.number}`,
    line("合同 / Контракт", d.contract === "yes" ? "有 / Есть" : d.contract === "no" ? "无 / Нет" : ""),
    ...["company", "inn", "project", "address", "first_truck"].map(labeled),
    line("联系人 / Контакт", [d.contact, d.phone].filter(Boolean).join(" ")),
    ...["pour_location", "grade", "slump"].map(labeled),
    line("特殊等级 / Специальные марки", d.special?.join(", ")),
    line("添加剂 / Добавка", d.additive),
    line("浇筑方式 / Метод заливки", d.method === "pump" ? "泵送 / Автобетононасос" : "人工 / Ручная"),
    d.method === "pump" && line("泵车 / Насос", [d.boom, d.pump_provider === "plant" ? "工厂 / Завод" : "客户 / Клиент", d.pump_time].filter(Boolean).join(" · ")),
    line("计划方量 / Объём", `${row.volume} м³`),
    line("离站距离 / Расстояние", [distance, plant].filter(Boolean).join(" · ")),
    line("负责销售 / Ответственный менеджер", [d.manager, d.manager_zh].filter(Boolean).join(" / ")),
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
  const result = await response.json().catch(() => ({}));
  if (!response.ok) throw Object.assign(new Error(result.error), {status: response.status});
  return result;
}
const init = () => window.Telegram?.WebApp?.initData || "";
function showAuthNotice(key) {
  authNotice = key;
  notice.textContent = key ? t(key) : "";
  notice.classList.toggle("auth-error", Boolean(key && key !== "signed_out"));
}
function setMode(demoMode) {
  demo = demoMode;
  state = null;
  needsInvite = false;
  pendingOrderId = undefined;
  showAuthNotice();
  const url = new URL(location.href);
  if (demo) url.searchParams.set("demo", "1");
  else url.searchParams.delete("demo");
  history.replaceState(history.state, "", url);
  brand.textContent = demo ? "SINOMA GBM · DEMO" : "SINOMA GBM";
}
function fail(error, target = notice) {
  const fieldName = error.status === 400 && words[error.message] ? t(error.message) : "";
  target.textContent = fieldName ? `${t("invalid_field")} «${fieldName}»` : t("error");
}
async function load(auto = false, preserve = false) {
  const request = ++stateRequest;
  try {
    const result = await api("state");
    if (request !== stateRequest) return;
    state = result;
    if (authNotice) showAuthNotice();
    render(preserve);
  } catch (error) {
    if (request !== stateRequest) return;
    if (error.status !== 401) return fail(error);
    state = null;
    if (!demo && auto && init() && localStorage.getItem(manualLogoutKey) !== "1") {
      try {
        await api("login", {init: init(), invite: ""});
        if (request !== stateRequest) return;
        showAuthNotice();
        return load();
      } catch (error) {
        if (request !== stateRequest) return;
        needsInvite = error.message === "invite_required";
        if (!needsInvite) showAuthNotice(words[error.message] ? error.message : "error");
      }
    }
    renderLogin();
  }
}
function renderLogin() {
  const codeName = demo ? "password" : "invite";
  const help = demo ? "demo_help" : needsInvite ? "invite_required" : !init() ? "telegram_login" : "";
  app.innerHTML = `<section class="login-panel"><h1>${t(demo ? "demo_access" : "work_access")}</h1>
    ${help ? `<p class="hint">${t(help)}</p>` : ""}
    ${!demo && init() && !needsInvite ? `<button id="telegram-login" type="button">${t("telegram_continue")}</button>` : ""}
    <form class="grid">${field(codeName, "password", 'required autocomplete="off" autocapitalize="none" spellcheck="false"')}<button>${t("login")}</button></form>
    <button id="switch-mode" class="secondary" type="button">${t(demo ? "work_access" : "open_demo")}</button></section>`;
  app.querySelectorAll("button").forEach(button => { button.disabled = authBusy; });
  document.querySelector("#switch-mode").onclick = async () => {
    if (authBusy) return;
    setMode(!demo);
    authBusy = true;
    renderLogin();
    try {
      await load();
    } finally {
      authBusy = false;
      app.querySelectorAll(".login-panel button").forEach(button => { button.disabled = false; });
    }
  };
  const telegramButton = document.querySelector("#telegram-login");
  if (telegramButton) telegramButton.onclick = () => signIn("");
  app.querySelector("form").onsubmit = async event => {
    event.preventDefault();
    await signIn(event.currentTarget.elements[codeName].value.trim());
  };
}
async function signIn(code) {
  if (authBusy) return;
  if (!demo && demoPasswords.has(code.toLowerCase())) {
    setMode(true);
    renderLogin();
  }
  authBusy = true;
  app.querySelectorAll("button").forEach(button => { button.disabled = true; });
  try {
    await api("login", {init: demo ? "" : init(), invite: code});
    if (!demo) localStorage.removeItem(manualLogoutKey);
    needsInvite = false;
    showAuthNotice();
    await load();
  } catch (error) {
    needsInvite = error.message === "invite_required";
    const message = words[error.message] ? error.message :
      error.status === 400 || error.status === 403 ? "invalid_login" : "error";
    showAuthNotice(message);
    if (needsInvite || message === "telegram_linked") renderLogin();
  } finally {
    authBusy = false;
    app.querySelectorAll(".login-panel button").forEach(button => { button.disabled = false; });
  }
}
function render(preserve = false) {
  const previous = document.querySelector("#order");
  const draft = preserve && previous ? Array.from(previous.elements)
    .filter(control => control.name && !control.readOnly)
    .map(control => [control.closest("fieldset[id]")?.id, control.name, control.value,
      control.type === "checkbox" ? control.checked : undefined]) : [];
  const addingClient = !document.querySelector("#manual-company")?.hidden;
  const specialOpen = preserve && document.querySelector("#special-picker")?.open;
  const opened = new Set(Array.from(app.querySelectorAll("details[data-order][open]"), detail => detail.dataset.order));
  const {user, orders, dashboard} = state;
  const plants = user.plant && !demo ? [user.plant] : [1, 2];
  const metric = (label, value, status = "") => `<div class="metric ${status}">${esc(label)}<strong>${esc(value)}</strong></div>`;
  const locale = ["ru", "uz", "zh"][Number(language.value)];
  const shortDate = new Intl.DateTimeFormat(locale, {day:"numeric",month:"short",timeZone:"UTC"});
  app.innerHTML = `<section class="hero"><div><div class="toolbar"><strong>${esc(profileName(user))}</strong><button id="refresh">${t("refresh")}</button><button id="logout">${t("logout")}</button></div>
    <h1>${t("title")}</h1></div>${user.role === "manager" ? `<a class="primary-link" href="#new-order">${t("create")}</a>` : ""}</section>
    <div class="dashboard"><section><h2>${t("days")}</h2><div class="days">${Object.entries(dashboard.days).map(([day,count]) => metric(shortDate.format(new Date(day)),count)).join("")}</div></section>
    <section><h2>${t("tomorrow")}</h2><div class="plant-columns">${plants.map(p => `<div class="plant-column"><h3>${t("plant")} №${p}</h3><div class="volumes">${["accepted","rejected","pending"].map(s => metric(t(s), (dashboard.tomorrow[p + ":" + s] || 0).toLocaleString(locale) + " m³", s)).join("")}</div></div>`).join("")}</div></section></div>
    ${user.role === "manager" ? formMarkup() : ""}
    <h2 class="section-title">${t("order_list")}</h2>
    ${orders.length ? orders.map(row => `<details data-order="${esc(row.number)}" ${opened.has(row.number) ? "open" : ""}><summary><span><span class="order-company">${esc(row.data.company)}</span><span class="order-meta">${esc(row.number)} · ${esc(row.delivery)} · ${esc(row.volume)} m³</span></span><span class="status ${esc(row.status)}">${t(row.status)}</span></summary>
      <dl>${Object.entries(row.data).filter(([key, v]) => !["lat","lon","map_url","manager_zh"].includes(key) && !(key === "distance" && row.data.distance_km != null && row.data.distance_km !== "") && v != null && v !== "" && (!Array.isArray(v) || v.length)).map(([k,v]) => `<div class="order-field"><dt>${esc(t(k))}</dt><dd>${esc(k === "manager" ? profileName({name:v, name_zh:row.data.manager_zh}) : t(v))}</dd></div>`).join("")}</dl>
      ${mapUrl(row.data) ? `<p><a href="${esc(mapUrl(row.data))}" target="_blank" rel="noopener noreferrer">${t("map")}</a></p>` : ""}
      <textarea rows="5" readonly hidden aria-label="${t("telegram")}">${esc(telegramText(row))}</textarea>
      <p><button type="button" data-copy>${t("copy_telegram")}</button></p>
      ${user.role === "plant" && row.status === "pending" ? `<div class="order-actions"><button data-number="${esc(row.number)}" data-status="accepted">${t("accept")}</button><button data-number="${esc(row.number)}" data-status="rejected">${t("reject")}</button></div><p class="hint" data-order-feedback role="status"></p>` : ""}</details>`).join("") : `<p class="empty">${t("empty")}</p>`}`;
  document.querySelector("#refresh").onclick = () => { if (!authBusy) load(false, true); };
  document.querySelector("#logout").onclick = async event => {
    if (authBusy || submitting) return;
    const button = event.currentTarget;
    authBusy = true;
    button.disabled = true;
    ++stateRequest;
    if (!demo) localStorage.setItem(manualLogoutKey, "1");
    try {
      await api("logout", {});
      state = null;
      needsInvite = false;
      pendingOrderId = undefined;
      authBusy = false;
      showAuthNotice("signed_out");
      renderLogin();
      window.scrollTo(0, 0);
      document.querySelector("main").scrollTo(0, 0);
    } catch (error) {
      fail(error);
    } finally {
      authBusy = false;
      button.disabled = false;
    }
  };
  for (const button of app.querySelectorAll("[data-status]")) {
    button.onclick = async () => {
      const actions = button.closest("details").querySelectorAll("[data-status]");
      actions.forEach(action => { action.disabled = true; });
      try { await api("status", button.dataset); await load(); }
      catch (error) {
        if (error.status === 409) {
          notice.textContent = t("status_changed");
          await load();
          notice.scrollIntoView({block:"nearest"});
        } else {
          fail(error, button.closest("details").querySelector("[data-order-feedback]"));
          actions.forEach(action => { action.disabled = false; });
        }
      }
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
    const setClientMode = bindForm();
    for (const [group, name, value, checked] of draft) {
      const container = group ? document.getElementById(group) : document.querySelector("#order");
      const controls = container.querySelectorAll(`[name="${CSS.escape(name)}"]`);
      const control = checked === undefined ? controls[0] : Array.from(controls).find(input => input.value === value);
      if (!control) continue;
      if (checked === undefined) control.value = value;
      else control.checked = checked;
      if (name === "search") control.oninput();
      else if (control.onchange) control.onchange();
    }
    if (draft.length) setClientMode(addingClient);
    const specialPicker = document.querySelector("#special-picker");
    specialPicker.open = Boolean(specialOpen);
    specialPicker.onchange();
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
    ${field("manager","text",`disabled value="${esc(profileName(user))}"`)}</div>
    <fieldset id="lookup" class="grid" hidden disabled>${field("search","search","")}${select("company", [])}${field("inn","text","readonly")}${field("project","text",'required list="client-projects"')}${select("contract_project", [])}<datalist id="client-projects"></datalist><small id="lookup-feedback" role="status"></small></fieldset>
    <fieldset id="manual-company" class="grid">${field("company")}${field("inn","text",'required inputmode="numeric" maxlength="9" pattern="[0-9]{9}"')}${field("project")}<small>${t("save_client")}</small></fieldset>
    <p id="contract-hint" class="hint" hidden>${t("catalog_hint")}</p><p><button type="button" id="client-mode">${t("pick_client")}</button></p></fieldset>
    <fieldset class="form-block"><legend>${t("concrete_block")}</legend>
    <div class="grid">${select("grade",productOptions("grade"))}${select("additive",productOptions("additive"),"")}
    <details id="special-picker"><summary><span>${t("special")}<small id="special-caption">${t("special_choose")}</small></span></summary>
    <fieldset id="special-options" aria-label="${t("special")}">${productOptions("special").map(([value,label]) => `<label><input type="checkbox" name="special" value="${esc(value)}"><span>${esc(label)}</span></label>`).join("")}</fieldset></details>
    ${field("volume","number",'required min="0.001" step="any"')}${field("interval","number",'required min="1"')}
    ${field("first_truck","time")}${select("method",["manual","pump"])}</div>
    <fieldset id="pump" class="grid" hidden disabled>${select("boom",catalog.boom)}${select("pump_provider",["client","plant"])}${field("pump_time","time")}</fieldset></fieldset>
    <fieldset class="form-block"><legend>${t("delivery_block")}</legend>
    <div class="grid">${field("address")}${field("pour_location")}${field("slump")}
    ${field("distance_km","text",'required inputmode="decimal" pattern="[0-9]+([.,][0-9]+)?" placeholder="17"')}
    ${field("contact")}${field("phone","tel")}
    ${field("map_url","url",'maxlength="500" pattern="https://.+" placeholder="https://yandex.com/maps/..."')}
    <label>${t("notes")}<textarea name="notes" maxlength="2000"></textarea></label></div>
    </fieldset>
    <p id="order-feedback" class="hint" role="status"></p><div class="form-actions"><button type="submit" ${submitting ? "disabled" : ""}>${t("save")}</button></div></form></section>`;
}
function bindForm() {
  const form = document.querySelector("#order");
  form.elements.contract.value = "no";
  const lookup = document.querySelector("#lookup");
  const manual = document.querySelector("#manual-company");
  const pump = document.querySelector("#pump");
  document.querySelector("#special-picker").onchange = () => {
    const count = form.querySelectorAll('input[name="special"]:checked').length;
    document.querySelector("#special-caption").textContent = count ? String(count) : t("special_choose");
  };
  const toggle = (section, enabled) => { section.hidden = section.disabled = !enabled; };
  const clientMode = document.querySelector("#client-mode");
  const contract = form.elements.contract;
  const delivery = form.elements.delivery;
  form.elements.request_date.onchange = () => {
    delivery.min = [state.today, form.elements.request_date.value].sort().at(-1);
  };
  form.elements.method.onchange = () => toggle(pump, form.elements.method.value === "pump");
  const company = lookup.querySelector('[name="company"]');
  const inn = lookup.querySelector('[name="inn"]');
  const project = lookup.querySelector('[name="project"]');
  const contractProject = lookup.querySelector('[name="contract_project"]');
  const projectList = document.querySelector("#client-projects");
  const search = lookup.querySelector('[name="search"]');
  const lookupFeedback = document.querySelector("#lookup-feedback");
  function setClientMode(manualEntry, focus = false) {
    const withContract = contract.value === "yes";
    const adding = manualEntry && !withContract;
    toggle(lookup, !adding);
    toggle(manual, adding);
    for (const [input, visible] of [[project,!withContract], [contractProject,withContract]]) {
      input.disabled = input.closest("label").hidden = !visible;
    }
    document.querySelector("#contract-hint").hidden = !withContract;
    clientMode.hidden = withContract;
    clientMode.textContent = t(adding ? "pick_client" : "add_client");
    if (focus) (adding ? manual : lookup).querySelector("input").focus();
  }
  clientMode.onclick = () => setClientMode(manual.hidden, true);
  contract.onchange = () => {
    setClientMode(contract.value !== "yes");
    company.onchange();
  };
  company.onchange = () => {
    const selected = state.catalog.companies.find(item => item.inn === company.value);
    inn.value = selected?.inn || "";
    const projects = selected?.projects || [];
    projectList.innerHTML = projects.map(v => option(v)).join("");
    project.value = projects.length === 1 ? projects[0] : "";
    contractProject.innerHTML = option("", "—") + projectList.innerHTML;
    contractProject.value = project.value;
    lookupFeedback.textContent = company.options.length === 1 ? t("no_matches") :
      selected && !projects.length && contract.value === "yes" ? t("no_projects") : "";
  };
  search.oninput = () => {
    const query = search.value.trim().toLowerCase();
    const matches = state.catalog.companies.filter(item => item.name.toLowerCase().includes(query) || item.inn.includes(query));
    company.innerHTML = option("", "—") + matches.map(item => option(item.inn, item.name)).join("");
    if (query && matches.length === 1) company.value = matches[0].inn;
    company.onchange();
  };
  search.oninput();
  setClientMode(true);
  form.onsubmit = async event => {
    event.preventDefault();
    if (submitting) return;
    const values = new FormData(form);
    const data = Object.fromEntries(values);
    delete data.search;
    if (data.contract === "yes") data.project = data.contract_project;
    delete data.contract_project;
    data.special = values.getAll("special").filter(Boolean);
    pendingOrderId ||= crypto.randomUUID?.();
    if (pendingOrderId) data.request_id = pendingOrderId;
    submitting = true;
    event.submitter.disabled = true;
    document.querySelector("#order-feedback").textContent = "";
    try {
      const {number} = await api("orders", data);
      pendingOrderId = undefined;
      notice.textContent = t("saved") + " · " + number;
      submitting = false;
      await load();
      notice.scrollIntoView({block:"nearest"});
    } catch (error) {
      if (error.status === 400) pendingOrderId = undefined;
      submitting = false;
      fail(error, document.querySelector("#order-feedback") || notice);
      const submit = document.querySelector("#order button[type=submit]");
      if (submit) submit.disabled = false;
    }
  };
  return setClientMode;
}
language.onchange = () => {
  localStorage.setItem("language", language.value);
  document.documentElement.lang = ["ru", "uz", "zh"][Number(language.value)];
  if (authNotice) showAuthNotice(authNotice);
  if (state && !authBusy) render(true);
  else if (!state) renderLogin();
};
document.documentElement.lang = ["ru", "uz", "zh"][Number(language.value)];
function initializeTelegram(webApp) {
  if (!webApp) return;
  webApp.ready();
  if (!webApp.initData) return;
  webApp.expand();
  if (!webApp.isVersionAtLeast("8.0") || typeof webApp.requestFullscreen !== "function") return;

  const root = document.documentElement;
  const viewport = window.visualViewport;
  const syncHeight = () => {
    if (webApp.isFullscreen && viewport?.scale === 1) {
      root.style.setProperty("--sinoma-visual-height", `${viewport.height}px`);
    } else {
      root.style.removeProperty("--sinoma-visual-height");
    }
  };
  const syncFullscreen = () => {
    root.classList.toggle("telegram-fullscreen", webApp.isFullscreen);
    syncHeight();
  };
  viewport?.addEventListener("resize", syncHeight);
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
