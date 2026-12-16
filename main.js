import {demoApi} from "./demo.js";
import {downloadClients, readClients} from "./clients-excel.js";

const words = {
  interface_language: ["Язык интерфейса", "Интерфейс тили", "界面语言"],
  client_block: ["Клиент и проект", "Мижоз ва лойиҳа", "客户与项目"],
  concrete_block: ["Бетон и подача", "Бетон ва қуйиш", "混凝土与浇筑"],
  delivery_block: ["Доставка и контакты", "Етказиб бериш ва алоқа", "配送与联系"],
  order_list: ["Список заявок", "Буюртмалар рўйхати", "订单列表"],
  password: ["Демо-пароль", "Демо пароли", "演示密码"],
  title: ["Заявки на бетон", "Бетон буюртмалари", "混凝土订单"],
  login: ["Войти", "Кириш", "登录"], invite: ["Код приглашения", "Таклиф коди", "邀请码"],
  logout: ["Выйти", "Чиқиш", "退出"], create: ["Новая заявка", "Янги буюртма", "新订单"],
  plant: ["Завод", "Завод", "工厂"], manager: ["Ответственный менеджер", "Масъул менежер", "负责经理"],
  contract: ["Тип заявки", "Буюртма тури", "订单类型"], yes: ["Есть контракт", "Шартнома бор", "有合同"], no: ["Нет контракта", "Шартнома йўқ", "无合同"],
  request_date: ["Дата заявки", "Буюртма санаси", "申请日期"], delivery: ["Дата поставки", "Етказиб бериш санаси", "交付日期"],
  company: ["Компания", "Компания", "公司"], inn: ["ИНН", "СТИР", "税号"], project: ["Проект", "Лойиҳа", "项目"],
  contract_project: ["Проект", "Лойиҳа", "项目"],
  address: ["Адрес поставки", "Етказиб бериш манзили", "交付地址"], grade: ["Марка бетона", "Бетон маркаси", "混凝土等级"],
  special: ["Специальные марки", "Махсус маркалар", "特殊要求"], additive: ["Хим. добавка", "Кимёвий қўшимча", "外加剂"],
  special_choose: ["Выберите при необходимости", "Керак бўлса, танланг", "按需选择"],
  volume: ["Объём, м³", "Ҳажм, м³", "体积，m³"], first_truck: ["Прибытие первой машины", "Биринчи машинанинг келиш вақти", "首车到达时间"],
  interval: ["Интервал, мин", "Оралиқ, дақиқа", "车间隔，分钟"], method: ["Метод заливки", "Қуйиш усули", "浇筑方式"],
  manual: ["Ручная заливка", "Қўлда қуйиш", "人工浇筑"], pump: ["Автобетононасос", "Автобетон насоси", "混凝土泵车"],
  boom: ["Длина стрелы", "Стрела узунлиги", "泵车臂长"], pump_provider: ["Кто предоставляет насос", "Насосни ким беради", "泵车提供方"],
  client: ["Клиент", "Мижоз", "客户"], pump_time: ["Прибытие насоса", "Насоснинг келиш вақти", "泵车到达时间"],
  pour_location: ["Место заливки", "Қуйиш жойи", "浇筑位置"], slump: ["Конус осадки", "Конус чўкиши", "坍落度"],
  contact: ["Контактное лицо", "Алоқа учун шахс", "联系人"], phone: ["Телефон", "Телефон", "电话"],
  distance: ["Расстояние от завода", "Заводдан масофа", "距工厂距离"], notes: ["Примечания", "Изоҳлар", "备注"],
  distance_km: ["Расстояние от завода, км", "Заводдан масофа, км", "距工厂距离，公里"],
  map_url: ["Ссылка на карту", "Харита ҳаволаси", "地图链接"],
  telegram: ["Текст для Telegram", "Telegram учун матн", "Telegram 消息"],
  copied: ["Текст скопирован", "Матн нусхаланди", "已复制"],
  copy_manual: ["Текст выделен. Скопируйте его вручную.", "Матн белгиланди. Уни қўлда нусхаланг.", "文本已选中，请手动复制。"],
  add_client: ["Добавить клиента", "Мижоз қўшиш", "添加客户"],
  pick_client: ["Выбрать из списка", "Рўйхатдан танлаш", "从列表选择"],
  save_client: ["Клиент появится в списке после отправки заявки.", "Буюртма юборилгач, мижоз рўйхатга қўшилади.", "提交订单后，客户将加入列表。"],
  catalog_hint: ["Выберите компанию и проект из справочника.", "Компания ва лойиҳани маълумотномадан танланг.", "从名录中选择公司和项目。"],
  no_matches: ["Компания не найдена", "Компания топилмади", "未找到公司"],
  company_matches: ["Совпадения по компаниям", "Мос компаниялар", "匹配的公司"],
  no_projects: ["У компании нет проектов в справочнике", "Компаниянинг лойиҳалари маълумотномада йўқ", "该公司在名录中没有项目"],
  work_access: ["Рабочий вход", "Иш аккаунтига кириш", "正式登录"],
  demo_access: ["Вход в демо", "Демога кириш", "演示登录"],
  open_demo: ["Открыть демо", "Демони очиш", "打开演示"],
  demo_help: ["Тестовые пароли: manager1, dispatcher или owner.", "Синов пароллари: manager1, dispatcher ёки owner.", "演示密码：manager1、dispatcher 或 owner。"],
  telegram_login: ["Менеджеры и руководители входят через Telegram. Диспетчерская может войти здесь по приглашению.", "Менежерлар ва раҳбарлар Telegram орқали киради. Диспетчер бу ерда таклиф коди орқали кириши мумкин.", "经理和主管通过 Telegram 登录。调度员可使用邀请码登录。"],
  telegram_continue: ["Войти через Telegram", "Telegram орқали кириш", "通过 Telegram 登录"],
  invite_invalid: ["Код приглашения неверный или уже использован.", "Таклиф коди нотўғри ёки ишлатилган.", "邀请码无效或已使用。"],
  invite_required: ["Первый вход требует кода приглашения.", "Биринчи кириш учун таклиф коди керак.", "首次登录需要邀请码。"],
  telegram_required: ["Для этого приглашения откройте приложение через @sinoma_bot.", "Таклифдан фойдаланиш учун иловани @sinoma_bot орқали очинг.", "请通过 @sinoma_bot 打开应用以使用此邀请码。"],
  telegram_expired: ["Проверка Telegram устарела. Закройте мини‑апп и откройте его заново через бота.", "Telegram текширувининг муддати тугади. Мини иловани ёпинг ва бот орқали қайта очинг.", "Telegram 验证已过期。请关闭小程序并通过机器人重新打开。"],
  telegram_invalid: ["Не удалось подтвердить аккаунт Telegram. Закройте мини‑апп и откройте его заново через бота.", "Telegram ҳисобини тасдиқлаб бўлмади. Мини иловани ёпинг ва бот орқали қайта очинг.", "无法验证 Telegram 账号。请关闭小程序并通过机器人重新打开。"],
  telegram_linked: ["У этого Telegram-аккаунта уже есть привязка. Войдите через Telegram без кода.", "Бу Telegram ҳисоби аллақачон боғланган. Telegram орқали таклиф кодисиз киринг.", "此 Telegram 账号已绑定。请直接通过 Telegram 登录。"],
  signed_out: ["Вы вышли из аккаунта.", "Ҳисобдан чиқдингиз.", "您已退出登录。"],
  invalid_field: ["Проверьте поле", "Майдонни текширинг", "请检查字段"],
  invalid_login: ["Не удалось войти. Проверьте код или пароль.", "Кириб бўлмади. Код ёки паролни текширинг.", "登录失败，请检查邀请码或密码。"],
  status_changed: ["Статус уже изменён. Список обновлён.", "Ҳолат аллақачон ўзгарган. Рўйхат янгиланди.", "状态已更新，列表已刷新。"],
  map: ["Открыть на карте", "Харитада очиш", "在地图中打开"],
  copy_telegram: ["Скопировать для Telegram", "Telegram учун нусхалаш", "复制到 Telegram"],
  pending: ["В обработке", "Кўриб чиқилмоқда", "处理中"], accepted: ["Принято", "Қабул қилинди", "已接受"],
  rejected: ["Отказано", "Рад этилди", "已拒绝"], accept: ["Принять", "Қабул қилиш", "接受"],
  reject: ["Отказать", "Рад этиш", "拒绝"], save: ["Отправить", "Юбориш", "提交"],
  days: ["Принято на ближайшие 5 дней", "Келаси 5 кунга қабул қилинган буюртмалар", "未来五天已接受订单"],
  tomorrow: ["Объёмы на завтра", "Эртанги ҳажмлар", "明日体积"],
  search: ["ИНН или название компании", "СТИР ёки компания номи", "税号或公司名称"],
  refresh: ["Обновить", "Янгилаш", "刷新"], empty: ["Заявок пока нет", "Ҳозирча буюртмалар йўқ", "暂无订单"],
  error: ["Не удалось выполнить операцию", "Амал бажарилмади", "操作失败"],
  saved: ["Заявка отправлена", "Буюртма юборилди", "订单已提交"],
  edit: ["Изменить", "Таҳрирлаш", "编辑"],
  editing: ["Редактирование заявки", "Буюртмани таҳрирлаш", "编辑订单"],
  save_changes: ["Сохранить изменения", "Ўзгаришларни сақлаш", "保存更改"],
  updated: ["Изменения сохранены", "Ўзгаришлар сақланди", "更改已保存"],
  cancel: ["Отмена", "Бекор қилиш", "取消"],
  find_orders: ["Поиск по номеру, компании, проекту или телефону", "Рақам, компания, лойиҳа ёки телефон бўйича қидириш", "按订单号、公司、项目或电话搜索"],
  status: ["Статус", "Ҳолат", "状态"],
  delivery_from: ["Поставка с", "Етказиб бериш санаси (дан)", "交付起始日期"],
  delivery_to: ["Поставка по", "Етказиб бериш санаси (гача)", "交付截止日期"],
  reset_filters: ["Сбросить фильтры", "Фильтрларни тозалаш", "清除筛选"],
  no_results: ["Заявки не найдены", "Буюртмалар топилмади", "未找到订单"],
  client_database: ["База клиентов", "Мижозлар базаси", "客户名录"],
  excel_upload: ["Загрузить Excel", "Excel юклаш", "导入 Excel"],
  excel_download: ["Скачать Excel", "Excel файлини юклаб олиш", "导出 Excel"],
  excel_hint: ["Файл .xlsx, лист «база клиентов». По ИНН обновляется название и добавляются новые проекты.", ".xlsx файлидаги «база клиентов» варағидан фойдаланинг. СТИР бўйича компания номи янгиланади ва янги лойиҳалар қўшилади.", ".xlsx 文件，使用“база клиентов”工作表。按税号更新名称并添加新项目。"],
  excel_demo: ["Данные демо сохраняются в этом браузере.", "Демо маълумотлари шу браузерда сақланади.", "演示数据保存在当前浏览器中。"],
  excel_working: ["Обрабатываем файл…", "Файл қайта ишланмоқда…", "正在处理文件…"],
  excel_imported: ["Импорт завершён", "Импорт якунланди", "导入完成"],
  excel_company_count: ["Компании", "Компаниялар", "公司数"],
  excel_project_count: ["Проекты", "Лойиҳалар", "项目数"],
  excel_format: ["Выберите файл .xlsx.", ".xlsx файлини танланг.", "请选择 .xlsx 文件。"],
  excel_read: ["Не удалось прочитать файл Excel.", "Excel файлини ўқиб бўлмади.", "无法读取 Excel 文件。"],
  excel_sheet: ["В файле нет листа «база клиентов».", "Файлда «база клиентов» варағи йўқ.", "文件中缺少“база клиентов”工作表。"],
  excel_empty: ["На листе нет данных о клиентах.", "Варақда мижозлар ҳақида маълумот йўқ.", "工作表中没有客户数据。"],
  excel_row: ["Проверьте ИНН, название компании и проект в строке", "СТИР, компания номи ва лойиҳани текширинг. Қатор", "请检查税号、公司名称和项目。行号"],
  excel_size: ["Файл слишком большой. Загрузите файл до 4 МБ или разделите список.", "Файл жуда катта. 4 МБ гача файл юкланг ёки рўйхатни бўлинг.", "文件过大。请上传不超过 4 MB 的文件，或拆分列表。"],
  excel_rows: ["Разделите файл на части до 10 000 строк с данными.", "Файлни ҳар бирида 10 000 тагача маълумот қатори бўлган қисмларга бўлинг.", "请拆分文件，每份最多包含 10,000 条数据。"],
  excel_data: ["Проверьте данные листа. ИНН должен содержать 9 или 14 цифр.", "Варақдаги маълумотларни текширинг. СТИР 9 ёки 14 рақамдан иборат бўлиши керак.", "请检查工作表数据。税号必须为 9 位或 14 位数字。"],
  excel_session: ["Войдите снова под ролью руководителя.", "Раҳбар сифатида қайта киринг.", "请重新以主管身份登录。"],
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
if (!language.value) language.value = "0";
const locales = ["ru", "uz-Cyrl-UZ", "zh"];
let state;
let pendingOrderId;
let editingOrder;
let filters = {};
let excelBusy = false;
let excelFeedback;
let submitting = false;
let stateRequest = 0;
let authBusy = false;
let needsInvite = false;
let authNotice;
const t = key => words[key]?.[Number(language.value)] || key;
const productLabel = (key, value) =>
  state.catalog[["ru", "uz", "zh"][Number(language.value)]]?.[key]?.[value] ?? value;
const esc = value => String(value ?? "").replace(/[&<>"']/g, ch => ({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"})[ch]);
const option = (value, label = value) => `<option value="${esc(value)}">${esc(label)}</option>`;
const options = values => values.map(v => Array.isArray(v) ? option(...v) : option(v, t(v))).join("");
const field = (key, type = "text", attrs = "required") => `<label>${t(key)}<input name="${key}" type="${type}" ${attrs}></label>`;
const select = (key, values, attrs = "required") => `<label>${t(key)}<select name="${key}" ${attrs}>${option("", "—")}${options(values)}</select></label>`;
const profileName = user => language.value === "2" && user.name_zh ? user.name_zh : user.name;

function orderFieldLabel(key, value, data) {
  if (key === "manager") return profileName({name: value, name_zh: data.manager_zh});
  if (key === "special") return value.map(item => productLabel(key, item)).join(", ");
  if (key === "grade" || key === "additive") return productLabel(key, value);
  return t(value);
}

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
    line("外加剂 / Хим. добавка", d.additive),
    line("浇筑方式 / Метод заливки", d.method === "pump" ? "泵送 / Автобетононасос" : d.method === "manual" ? "人工 / Ручная" : ""),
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
  if (demo) return demoApi(path, data);
  const response = await fetch("/api/" + path, data === undefined ? {} : {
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
  editingOrder = undefined;
  filters = {};
  excelFeedback = undefined;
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
  const locale = locales[Number(language.value)];
  const shortDate = new Intl.DateTimeFormat(locale, {day:"numeric",month:"short",timeZone:"UTC"});
  app.innerHTML = `<section class="hero"><div><div class="toolbar"><strong>${esc(profileName(user))}</strong><button id="refresh">${t("refresh")}</button><button id="logout">${t("logout")}</button></div>
    <h1>${t("title")}</h1></div>${user.role === "manager" ? `<a class="primary-link" href="#new-order">${t("create")}</a>` : ""}</section>
    <div class="dashboard"><section><h2>${t("days")}</h2><div class="days">${Object.entries(dashboard.days).map(([day,count]) => metric(shortDate.format(new Date(day)),count)).join("")}</div></section>
    <section><h2>${t("tomorrow")}</h2><div class="plant-columns">${plants.map(p => `<div class="plant-column"><h3>${t("plant")} №${p}</h3><div class="volumes">${["accepted","rejected","pending"].map(s => metric(t(s), (dashboard.tomorrow[p + ":" + s] || 0).toLocaleString(locale) + " m³", s)).join("")}</div></div>`).join("")}</div></section></div>
    ${user.role === "manager" ? formMarkup() : ""}
    ${user.role === "lead" ? clientsMarkup() : ""}
    <h2 class="section-title">${t("order_list")}</h2>
    <form id="order-filters"><div class="grid">
      ${field("find_orders", "search", "")}
      ${select("plant", plants.map(plant => [plant, plant]), "")}
      ${select("status", ["pending", "accepted", "rejected"], "")}
      ${select("grade", [...new Set(orders.map(row => row.data.grade).filter(Boolean))].sort()
        .map(value => [value, productLabel("grade", value)]), "")}
      ${select("method", ["manual", "pump"], "")}
      ${field("delivery_from", "date", "")}${field("delivery_to", "date", "")}
    </div><button type="reset" class="secondary">${t("reset_filters")}</button></form>
    ${orders.length ? orders.map(row => `<article class="order-card"><details data-order="${esc(row.number)}" ${opened.has(row.number) ? "open" : ""}><summary><span><span class="order-company">${esc(row.data.company || "—")}</span><span class="order-meta">${esc(row.number)} · ${esc(row.delivery || "—")} · ${esc(row.volume)} m³</span></span><span class="status ${esc(row.status)}">${t(row.status)}</span></summary>
      <dl>${Object.entries(row.data).filter(([key, v]) => !["lat","lon","map_url","manager_zh"].includes(key) && !(key === "distance" && row.data.distance_km != null && row.data.distance_km !== "") && v != null && v !== "" && (!Array.isArray(v) || v.length)).map(([k,v]) => `<div class="order-field"><dt>${esc(t(k))}</dt><dd>${esc(orderFieldLabel(k, v, row.data))}</dd></div>`).join("")}</dl>
      ${mapUrl(row.data) ? `<p><a href="${esc(mapUrl(row.data))}" target="_blank" rel="noopener noreferrer">${t("map")}</a></p>` : ""}
      <textarea rows="5" readonly hidden aria-label="${t("telegram")}">${esc(telegramText(row))}</textarea>
      <p><button type="button" data-copy>${t("copy_telegram")}</button></p>
      </details>
      ${user.role === "plant" && row.status === "pending" ? `<div class="order-actions"><button type="button" data-number="${esc(row.number)}" data-status="accepted">${t("accept")}</button><button type="button" data-number="${esc(row.number)}" data-status="rejected">${t("reject")}</button></div><p class="hint" data-order-feedback role="status"></p>` : ""}
      ${demo && user.role === "manager" ? `<div class="order-actions"><button type="button" class="secondary" data-edit="${esc(row.number)}">${t("edit")}</button></div>` : ""}
    </article>`).join("") : `<p class="empty">${t("empty")}</p>`}
    <p id="no-results" class="empty" hidden>${t("no_results")}</p>`;
  bindFilters(orders);
  if (user.role === "lead") bindClients();
  document.querySelector("#refresh").onclick = () => { if (!authBusy) load(false, true); };
  document.querySelector("#logout").onclick = async event => {
    if (authBusy || submitting || excelBusy) return;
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
      editingOrder = undefined;
      filters = {};
      excelFeedback = undefined;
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
  for (const button of app.querySelectorAll("[data-edit]")) {
    button.onclick = () => {
      if (submitting) return;
      editingOrder = orders.find(row => row.number === button.dataset.edit);
      pendingOrderId = undefined;
      render();
      document.querySelector("#new-order h2").focus();
    };
  }
  for (const button of app.querySelectorAll("[data-status]")) {
    button.onclick = async () => {
      const card = button.closest(".order-card");
      const actions = card.querySelectorAll("[data-status]");
      actions.forEach(action => { action.disabled = true; });
      try {
        await api("status", button.dataset);
        await load();
        notice.textContent = t(button.dataset.status) + " · " + button.dataset.number;
      }
      catch (error) {
        if (error.status === 409) {
          notice.textContent = t("status_changed");
          await load();
          notice.scrollIntoView({block:"nearest"});
        } else {
          fail(error, card.querySelector("[data-order-feedback]"));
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
    if (!draft.length && editingOrder) populateEdit(editingOrder, setClientMode);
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
function clientsMarkup() {
  return `<section id="clients-panel" aria-labelledby="clients-title">
    <h2 id="clients-title">${t("client_database")}</h2>
    <p class="hint">${t("excel_hint")}</p>
    ${demo ? `<p class="hint">${t("excel_demo")}</p>` : ""}
    <div class="form-actions">
      <input type="file" id="clients-file" accept=".xlsx" hidden>
      <button type="button" id="clients-upload">${t("excel_upload")}</button>
      <button type="button" class="secondary" id="clients-download">${t("excel_download")}</button>
    </div>
    <p id="clients-feedback" class="hint" role="status"></p>
  </section>`;
}

function renderExcelFeedback() {
  const feedback = document.querySelector("#clients-feedback");
  if (!feedback) return;
  document.querySelector("#clients-upload").disabled = excelBusy;
  document.querySelector("#clients-download").disabled = excelBusy;
  const result = excelFeedback;
  feedback.classList.toggle("error", Boolean(result?.error));
  if (!result) feedback.textContent = "";
  else if (result.counts) {
    const {companies, projects} = result.counts;
    feedback.textContent = `${t(result.key)}. ${t("excel_company_count")} — ${companies}, ${t("excel_project_count")} — ${projects}.`;
  } else {
    feedback.textContent = t(result.key) + (result.row ? ` ${result.row}.` : "");
  }
}

function bindClients() {
  renderExcelFeedback();
  const input = document.querySelector("#clients-file");
  document.querySelector("#clients-upload").onclick = () => input.click();
  input.onchange = () => {
    const file = input.files[0];
    input.value = "";
    if (!file) return;
    runExcelAction(async () => {
      const rows = await readClients(file);
      const counts = await api("clients", {rows});
      return {key: "excel_imported", counts};
    });
  };
  document.querySelector("#clients-download").onclick = () => runExcelAction(async () => {
    const {companies} = await api("clients");
    await downloadClients(companies);
  });
}

async function runExcelAction(action) {
  if (excelBusy) return;
  excelBusy = true;
  excelFeedback = {key: "excel_working"};
  renderExcelFeedback();
  try {
    excelFeedback = await action();
  } catch (error) {
    const key = error.status === 401 || error.status === 403 ? "excel_session"
      : error.status === 413 ? "excel_size"
      : Object.hasOwn(words, error.message) ? error.message : "error";
    excelFeedback = {key, row: error.row, error: true};
  } finally {
    excelBusy = false;
    renderExcelFeedback();
  }
}

function bindFilters(orders) {
  const form = document.querySelector("#order-filters");
  for (const [name, value] of Object.entries(filters)) form.elements[name].value = value;
  const update = () => {
    filters = Object.fromEntries(new FormData(form));
    const query = filters.find_orders.trim().toLowerCase().split(/\s+/);
    let count = 0;
    const cards = app.querySelectorAll(".order-card");
    for (const [index, row] of orders.entries()) {
      const {data} = row;
      const text = [row.number, data.company, data.inn, data.project, data.address, data.contact,
        data.phone, String(data.phone || "").replace(/\D/g, "")].join(" ").toLowerCase();
      const matches = query.every(word => text.includes(word)) &&
        (!filters.plant || String(row.plant) === filters.plant) &&
        (!filters.status || row.status === filters.status) &&
        (!filters.grade || data.grade === filters.grade) &&
        (!filters.method || data.method === filters.method) &&
        (!filters.delivery_from || row.delivery >= filters.delivery_from) &&
        (!filters.delivery_to || (row.delivery && row.delivery <= filters.delivery_to));
      cards[index].hidden = !matches;
      if (matches) count++;
    }
    document.querySelector("#no-results").hidden = !orders.length || count > 0;
    form.querySelector("button").disabled = !Object.values(filters).some(Boolean);
  };
  form.oninput = update;
  form.onchange = update;
  form.onsubmit = event => event.preventDefault();
  form.onreset = () => queueMicrotask(update);
  update();
}

function populateEdit(row, setClientMode) {
  const form = document.querySelector("#order");
  const {data} = row;
  const contract = form.elements.contract;
  contract.value = data.contract || "no";
  contract.onchange();
  const catalogClient = contract.value === "yes";
  setClientMode(!catalogClient);
  if (catalogClient) {
    const company = form.querySelector('#lookup [name="company"]');
    company.value = data.inn;
    company.onchange();
    form.elements.contract_project.value = data.project;
  } else {
    for (const key of ["company", "inn", "project"]) {
      form.querySelector(`#manual-company [name="${key}"]`).value = data[key] ?? "";
    }
  }
  const skip = new Set(["company", "inn", "project", "contract", "contract_project", "special", "manager", "search"]);
  for (const control of form.elements) {
    if (control.name && !skip.has(control.name)) control.value = data[control.name] ?? "";
  }
  form.elements.method.onchange();
  form.querySelectorAll('[name="special"]').forEach(control => {
    control.checked = (data.special || []).includes(control.value);
  });
}

function formMarkup() {
  const {catalog, today, user} = state;
  const productOptions = key => catalog[key].map(value => [value, productLabel(key, value)]);
  return `<section id="new-order"><h2 tabindex="-1">${editingOrder ? t("editing") + " · " + esc(editingOrder.number) : t("create")}</h2><form id="order"${demo ? " novalidate" : ""}>
    <fieldset class="form-block"><legend>${t("client_block")}</legend>
    <div class="grid">${select("plant", [[1,1],[2,2]])}${select("contract", ["no","yes"])}
    ${field("request_date","date",`required value="${today}"`)}${field("delivery","date",`required min="${today}"`)}
    ${field("manager","text",`disabled value="${esc(profileName(user))}"`)}</div>
    <fieldset id="lookup" class="grid" hidden disabled>
    <div id="company-lookup">${field("search","search",'autocomplete="off" aria-controls="company-matches"')}
    <ul id="company-matches" aria-label="${t("company_matches")}" hidden></ul></div>
    ${select("company", [])}${field("inn","text","readonly")}${field("project","text",'required list="client-projects"')}${select("contract_project", [])}<datalist id="client-projects"></datalist><small id="lookup-feedback" role="status"></small></fieldset>
    <fieldset id="manual-company" class="grid">${field("company")}${field("inn","text",'required inputmode="numeric" maxlength="14" pattern="(?:[0-9]{9}|[0-9]{14})"')}${field("project")}<small>${t("save_client")}</small></fieldset>
    <p id="contract-hint" class="hint" hidden>${t("catalog_hint")}</p><p><button type="button" id="client-mode">${t("pick_client")}</button></p></fieldset>
    <fieldset class="form-block"><legend>${t("concrete_block")}</legend>
    <div class="grid">${select("grade",productOptions("grade"))}${select("additive",productOptions("additive"),"")}
    <details id="special-picker"><summary><span>${t("special")}<small id="special-caption">${t("special_choose")}</small></span></summary>
    <fieldset id="special-options" aria-label="${t("special")}">${productOptions("special").map(([value,label]) => `<label><input type="checkbox" name="special" value="${esc(value)}"><span>${esc(label)}</span></label>`).join("")}</fieldset></details>
    ${field("volume","number",'required min="0.001" step="any"')}${select("method",["manual","pump"])}
    ${field("pour_location")}${field("slump")}</div>
    <fieldset id="pump" class="grid" hidden disabled>${select("boom",catalog.boom)}${select("pump_provider",["client","plant"])}${field("pump_time","time")}</fieldset></fieldset>
    <fieldset class="form-block"><legend>${t("delivery_block")}</legend>
    <div class="grid">${field("address")}${field("first_truck","time")}${field("interval","number",'required min="1"')}
    ${field("distance_km","text",'required inputmode="decimal" pattern="[0-9]+([.,][0-9]+)?" placeholder="17"')}
    ${field("contact")}${field("phone","tel")}
    ${field("map_url","url",'maxlength="500" pattern="https://.+" placeholder="https://yandex.com/maps/..."')}
    <label>${t("notes")}<textarea name="notes" maxlength="2000"></textarea></label></div>
    </fieldset>
    <p id="order-feedback" class="hint" role="status"></p><div class="form-actions"><button type="submit" ${submitting ? "disabled" : ""}>${t(editingOrder ? "save_changes" : "save")}</button>${editingOrder ? `<button type="button" id="cancel-edit" class="secondary">${t("cancel")}</button>` : ""}</div></form></section>`;
}
const cyrillicCompanyLetters = {
  а:"a", б:"b", в:"v", г:"g", д:"d", е:"e", ё:"e", ж:"j", з:"z", и:"i", й:"y",
  к:"k", л:"l", м:"m", н:"n", о:"o", п:"p", р:"r", с:"s", т:"t", у:"u", ф:"f",
  х:"x", ц:"ts", ч:"ch", ш:"sh", щ:"shch", ъ:"", ы:"y", ь:"", э:"e", ю:"yu",
  я:"ya", ў:"o", қ:"q", ғ:"g", ҳ:"h",
};
function companySearchKey(value) {
  return String(value ?? "").normalize("NFKC").toLowerCase()
    .replace(/[а-яёўқғҳ]/g, letter => cyrillicCompanyLetters[letter])
    .replace(/[^\p{L}\p{N}]+/gu, "");
}

function bindForm() {
  const form = document.querySelector("#order");
  if (demo) for (const control of form.querySelectorAll("[required]")) control.required = false;
  const cancelEdit = form.querySelector("#cancel-edit");
  if (cancelEdit) cancelEdit.onclick = () => {
    if (submitting) return;
    const number = editingOrder.number;
    editingOrder = undefined;
    pendingOrderId = undefined;
    render();
    app.querySelector(`[data-edit="${CSS.escape(number)}"]`)?.focus();
  };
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
  const matchesList = document.querySelector("#company-matches");
  const searchGroup = document.querySelector("#company-lookup");
  const lookupFeedback = document.querySelector("#lookup-feedback");
  const companies = state.catalog.companies;
  const indexedCompanies = companies.map(item => ({item, key: companySearchKey(item.name)}));
  let suggestionsOpen = false;
  const closeSuggestions = () => {
    suggestionsOpen = false;
    matchesList.hidden = true;
  };
  function setClientMode(manualEntry, focus = false) {
    const withContract = contract.value === "yes";
    const adding = manualEntry && !withContract;
    if (adding) closeSuggestions();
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
    setClientMode(!manual.hidden);
    company.onchange();
  };
  company.onchange = () => {
    const selected = companies.find(item => item.inn === company.value);
    inn.value = selected?.inn || "";
    const projects = selected?.projects || [];
    projectList.innerHTML = projects.map(v => option(v)).join("");
    project.value = projects.length === 1 ? projects[0] : "";
    contractProject.innerHTML = option("", "—") + projectList.innerHTML;
    contractProject.value = project.value;
    lookupFeedback.textContent = company.options.length === 1 ? t("no_matches") :
      selected && !projects.length && contract.value === "yes" ? t("no_projects") : "";
  };
  function updateCompanyMatches() {
    const query = companySearchKey(search.value);
    const taxId = /^[0-9]+$/.test(query);
    const prefix = [];
    const other = [];
    for (const {item, key} of indexedCompanies) {
      const value = taxId ? String(item.inn) : key;
      if (value.startsWith(query)) prefix.push(item);
      else if (value.includes(query)) other.push(item);
    }
    const matches = [...prefix, ...other];
    const selected = company.value;
    company.innerHTML = option("", "—") + matches.map(item => option(item.inn, item.name)).join("");
    if (matches.some(item => String(item.inn) === selected)) company.value = selected;
    if (company.value !== selected) company.onchange();
    else if (!selected) lookupFeedback.textContent = matches.length ? "" : t("no_matches");
    matchesList.innerHTML = "";
    if (suggestionsOpen && query) {
      for (const item of matches.slice(0, 8)) {
        const li = document.createElement("li");
        const button = document.createElement("button");
        button.type = "button";
        button.className = "secondary";
        button.textContent = item.name;
        const innLabel = document.createElement("small");
        innLabel.textContent = item.inn;
        button.append(innLabel);
        button.onclick = () => {
          company.value = item.inn;
          company.onchange();
          closeSuggestions();
          company.focus();
        };
        li.append(button);
        matchesList.append(li);
      }
    }
    matchesList.hidden = !matchesList.children.length;
  }
  search.oninput = event => {
    suggestionsOpen = Boolean(event);
    updateCompanyMatches();
  };
  search.onfocus = () => {
    suggestionsOpen = true;
    updateCompanyMatches();
  };
  searchGroup.onfocusout = event => {
    if (!searchGroup.contains(event.relatedTarget)) closeSuggestions();
  };
  searchGroup.onkeydown = event => {
    if (event.key === "Enter" && event.target === search && !event.isComposing) {
      matchesList.querySelector("button")?.click();
      event.preventDefault();
    } else if (event.key === "Escape" && !matchesList.hidden) {
      search.focus();
      closeSuggestions();
      event.preventDefault();
    } else if (event.key === "ArrowDown" || event.key === "ArrowUp") {
      if (matchesList.hidden && event.target === search && event.key === "ArrowDown") {
        suggestionsOpen = true;
        updateCompanyMatches();
      }
      if (matchesList.hidden) return;
      const buttons = [...matchesList.querySelectorAll("button")];
      const index = buttons.indexOf(event.target);
      const target = event.key === "ArrowDown" ? buttons[Math.min(index + 1, buttons.length - 1)] :
        buttons[index - 1] || search;
      target.focus();
      event.preventDefault();
    }
  };
  updateCompanyMatches();
  setClientMode(!companies.length);
  form.onsubmit = async event => {
    event.preventDefault();
    if (submitting) return;
    const values = new FormData(form);
    const data = Object.fromEntries(values);
    if (demo && manual.hidden) {
      data.company = state.catalog.companies.find(item => item.inn === data.inn)?.name || "";
    }
    delete data.search;
    if (data.contract === "yes") data.project = data.contract_project;
    delete data.contract_project;
    data.special = values.getAll("special").filter(Boolean);
    if (demo && (!Number.isFinite(Number(data.volume)) || Number(data.volume) < 0)) {
      return fail({status: 400, message: "volume"}, document.querySelector("#order-feedback"));
    }
    pendingOrderId ||= crypto.randomUUID?.();
    if (pendingOrderId) data.request_id = pendingOrderId;
    submitting = true;
    event.submitter.disabled = true;
    document.querySelector("#order-feedback").textContent = "";
    try {
      const editing = editingOrder;
      if (editing) data.number = editing.number;
      const {number} = await api(editing ? "edit" : "orders", data);
      pendingOrderId = undefined;
      editingOrder = undefined;
      notice.textContent = t(editing ? "updated" : "saved") + " · " + number;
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
function updateLanguageAttributes() {
  document.documentElement.lang = locales[Number(language.value)];
  language.setAttribute("aria-label", t("interface_language"));
}

language.onchange = () => {
  localStorage.setItem("language", language.value);
  updateLanguageAttributes();
  if (authNotice) showAuthNotice(authNotice);
  if (state && !authBusy) render(true);
  else if (!state) renderLogin();
};
updateLanguageAttributes();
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
