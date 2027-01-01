import {demoApi} from "./demo.js?v=yandex-maps1";
import {downloadClients, readClients} from "./clients-excel.js";
import {bindLocation, coordinates, yandexFrame, yandexMapUrls, bindOverview} from "./location.js?v=yandex-maps1";

const words = {
  overview_journal: ["Журнал · исходный", "Журнал · аввалги", "原始日志"],
  overview_objects: ["Карта объектов", "Объектлар харитаси", "项目地图"],
  overview_logistics: ["Логистика", "Логистика", "物流"],
  overview_mapped: ["с геолокацией", "жойлашув билан", "已定位"],
  overview_fit: ["Показать все", "Барчасини кўрсатиш", "显示全部"],
  overview_basemap: ["Вариант карты", "Харита тури", "地图类型"],
  overview_osm: ["OpenStreetMap", "OpenStreetMap", "OpenStreetMap"],
  overview_yandex: ["Яндекс · схема", "Яндекс · схема", "Yandex · 地图"],
  overview_satellite: ["Яндекс · спутник", "Яндекс · сунъий йўлдош", "Yandex · 卫星"],
  overview_yandex_route: ["Яндекс · по дорогам", "Яндекс · йўл бўйлаб", "Yandex · 道路路线"],
  overview_yandex_selected: ["Выберите заявку с координатами для просмотра объекта.", "Объектни кўриш учун координатали буюртмани танланг.", "请选择带坐标的订单查看项目。"],
  overview_yandex_origin: ["Укажите координаты завода для построения маршрута.", "Йўналиш тузиш учун завод координаталарини киритинг.", "请输入工厂坐标以规划路线。"],
  overview_yandex_limit: ["На карте первые 30 объектов. Выберите любую заявку из списка или уточните фильтры.", "Харитада дастлабки 30 та объект. Рўйхатдан буюртмани танланг ёки фильтрларни аниқлаштиринг.", "地图显示前 30 个项目。请从列表选择订单或调整筛选条件。"],
  overview_yandex_routes_hint: ["Широта, долгота. Яндекс строит автомобильный маршрут от завода до объекта.", "Кенглик, узунлик. Яндекс заводдан объектга автомобиль йўналишини тузади.", "纬度、经度。Yandex 规划从工厂到项目的驾车路线。"],
  overview_no_point: ["Нет координат", "Координаталар йўқ", "无坐标"],
  overview_select: ["Выберите заявку на карте или в списке.", "Харита ёки рўйхатдан буюртмани танланг.", "从地图或列表选择订单。"],
  overview_open: ["Открыть заявку", "Буюртмани очиш", "打开订单"],
  overview_direct: ["По прямой", "Тўғри чизиқ бўйича", "直线距离"],
  overview_declared: ["Расстояние в заявке", "Буюртмадаги масофа", "订单距离"],
  overview_km: ["км", "км", "公里"],
  overview_sample: ["учебная точка", "ўқув нуқтаси", "示例点"],
  overview_demo: ["Учебные заявки и условные координаты заводов. Рабочая база не используется.", "Ўқув буюртмалари, заводларнинг шартли координаталари.", "示例订单和工厂示例坐标，不使用生产数据库。"],
  overview_plants: ["Координаты заводов", "Завод координаталари", "工厂坐标"],
  overview_plants_hint: ["Широта, долгота. Линия на карте — по прямой; автомобильный маршрут открывается в Яндекс Картах.", "Кенглик, узунлик. Чизиқ тўғри масофани кўрсатади; йўл Яндекс Хариталарда очилади.", "纬度, 经度。地图显示直线；驾车路线在 Yandex 地图打开。"],
  overview_coordinate_error: ["Введите широту и долготу через запятую.", "Кенглик ва узунликни вергул билан киритинг.", "请输入逗号分隔的纬度和经度。"],
  overview_tiles_error: ["Фон карты недоступен. Точки и список остаются доступными.", "Харита фони мавжуд эмас. Нуқталар ва рўйхат ишлайди.", "底图不可用，点位和列表仍可用。"],
  overview_summary: ["Показать сводку", "Жамланмани кўрсатиш", "显示汇总"],
  overview_hide_summary: ["Скрыть сводку", "Жамланмани яшириш", "隐藏汇总"],
  manager_role: ["Менеджер", "Менежер", "经理"],
  permissions: ["Роль и права", "Вазифа ва ҳуқуқлар", "角色与权限"],
  defaults: ["Вернуть права роли", "Вазифа ҳуқуқларини тиклаш", "恢复角色默认权限"],
  own: ["Видеть свои заявки", "Ўз буюртмаларини кўриш", "查看本人订单"],
  others: ["Видеть заявки коллег", "Бошқа буюртмаларни кўриш", "查看他人订单"],
  statistics: ["Сводка по обоим заводам", "Иккала завод бўйича жамланма", "两厂汇总"],
  history: ["История изменений", "Ўзгаришлар тарихи", "变更记录"],
  edit_own: ["Изменять свои заявки", "Ўз буюртмаларини таҳрирлаш", "编辑本人订单"],
  edit_others: ["Изменять заявки коллег", "Бошқа буюртмаларни таҳрирлаш", "编辑他人订单"],
  edit_accepted: ["Изменять также принятые", "Қабул қилинганларни ҳам таҳрирлаш", "允许编辑已接受订单"],
  reopen: ["Вернуть в обработку", "Қайта кўриб чиқишга қайтариш", "退回处理中"],
  cancelled: ["Отменено", "Бекор қилинди", "已取消"],
  void_order: ["Отменить заявку", "Буюртмани бекор қилиш", "取消订单"],
  comment: ["Комментарий к решению", "Қарорга изоҳ", "处理意见"],
  edit_client: ["Изменять данные клиента", "Мижоз маълумотларини таҳрирлаш", "编辑客户资料"],
  review_group: ["Решения по заявкам", "Буюртмалар бўйича қарорлар", "订单审批"],
  visible_group: ["Просмотр и создание по заводам", "Заводлар бўйича кўриш ва яратиш", "各厂查看与创建"],
  review_scope: ["Рассмотрение по заводам", "Заводлар бўйича кўриб чиқиш", "各厂审批"],
  all_orders: ["Все заявки", "Барча буюртмалар", "全部订单"],
  mine: ["Мои заявки", "Менинг буюртмаларим", "我的订单"],
  today_label: ["Сегодня", "Бугун", "今天"],
  next_day: ["Завтра", "Эртага", "明天"],
  five: ["5 дней", "5 кун", "五天"],
  date_choice: ["Дата", "Сана", "日期"],
  total: ["Всего", "Жами", "合计"],
  plants_summary: ["Объёмы по заводам", "Заводлар бўйича ҳажмлар", "各厂方量"],
  synced: ["Обновлено", "Янгиланди", "已更新"],
  offline: ["Нет связи. Повторяем обновление…", "Алоқа йўқ. Қайта уринилмоқда…", "连接中断，正在重试…"],
  scoped: ["В сводке оба завода. В списке только доступные вам заявки.", "Жамланмада иккала завод, рўйхатда фақат сизга очиқ буюртмалар.", "汇总包含两厂，列表仅显示可查看的订单。"],
  optional_note: ["Комментарий (необязательно)", "Изоҳ (ихтиёрий)", "备注（选填）"],
  interface_language: ["Язык интерфейса", "Интерфейс тили", "界面语言"],
  workspace: ["Рабочая область", "Иш майдони", "工作区"],
  journal: ["Журнал заявок", "Буюртмалар журнали", "订单日志"],
  overview_hint: ["План поставок и текущие решения по заявкам", "Етказиб бериш режаси ва буюртмалар ҳолати", "配送计划与当前订单状态"],
  filter_options: ["Фильтры", "Фильтрлар", "筛选"],
  order_search: ["Поиск", "Қидирув", "搜索"],
  search_placeholder: ["Номер, компания, проект или телефон", "Рақам, компания, лойиҳа ёки телефон", "订单号、公司、项目或电话"],
  all_plants: ["Все заводы", "Барча заводлар", "所有工厂"],
  all_statuses: ["Все статусы", "Барча ҳолатлар", "所有状态"],
  order_count: ["Заявок", "Буюртмалар", "订单数"],
  empty_manager: ["Создайте заявку, чтобы запланировать поставку бетона.", "Бетон етказиб беришни режалаштириш учун буюртма яратинг.", "创建订单以安排混凝土配送。"],
  empty_other: ["Новые заявки появятся здесь после отправки менеджером.", "Менежер юборган янги буюртмалар шу ерда кўринади.", "经理提交新订单后，订单将在这里显示。"],
  filter_empty: ["Измените параметры поиска или сбросьте фильтры.", "Қидирув шартларини ўзгартиринг ёки фильтрларни тозаланг.", "请更改搜索条件或清除筛选。"],
  back_to_orders: ["К списку заявок", "Буюртмалар рўйхатига", "返回订单列表"],
  loading_workspace: ["Загружаем приложение…", "Илова юкланмоқда…", "正在加载应用…"],
  client_block: ["Клиент и проект", "Мижоз ва лойиҳа", "客户与项目"],
  concrete_block: ["Бетон и подача", "Бетон ва қуйиш", "混凝土与浇筑"],
  delivery_block: ["Доставка и контакты", "Етказиб бериш ва алоқа", "配送与联系"],
  order_list: ["Список заявок", "Буюртмалар рўйхати", "订单列表"],
  password: ["Демо-пароль", "Демо пароли", "演示密码"],
  title: ["Заявки на бетон", "Бетон буюртмалари", "混凝土订单"],
  login: ["Войти", "Кириш", "登录"],
  logout: ["Выйти", "Чиқиш", "退出"], create: ["Новая заявка", "Янги буюртма", "新订单"],
  plant: ["Завод", "Завод", "工厂"], manager: ["Ответственный менеджер", "Масъул менежер", "负责经理"],
  contract: ["Тип заявки", "Буюртма тури", "订单类型"], yes: ["Есть контракт", "Шартнома бор", "有合同"], no: ["Нет контракта", "Шартнома йўқ", "无合同"],
  request_date: ["Дата заявки", "Буюртма санаси", "申请日期"], delivery: ["Дата поставки", "Етказиб бериш санаси", "交付日期"],
  company: ["Компания", "Компания", "公司"], inn: ["ИНН", "СТИР", "税号"], project: ["Проект", "Лойиҳа", "项目"],
  address: ["Адрес поставки", "Етказиб бериш манзили", "交付地址"], grade: ["Марка бетона", "Бетон маркаси", "混凝土等级"],
  special: ["Специальные марки", "Махсус маркалар", "特殊要求"], additive: ["Хим. добавка", "Кимёвий қўшимча", "外加剂"],
  option_search: ["Поиск по списку", "Рўйхатдан қидириш", "搜索选项"],
  option_empty: ["Ничего не найдено", "Ҳеч нарса топилмади", "未找到选项"],
  option_clear: ["Без выбора", "Танланмаган", "不选择"],
  option_selected: ["Выбрано", "Танланган", "已选"],
  use_project_name: ["Указать проект", "Лойиҳани кўрсатиш", "填写项目"],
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
  location: ["Точка доставки", "Етказиб бериш нуқтаси", "配送位置"],
  location_choose: ["Найти адрес или выбрать на карте", "Манзилни қидириш ёки харитадан танлаш", "搜索地址或在地图上选择"],
  location_change: ["Изменить точку", "Нуқтани ўзгартириш", "更改位置"],
  location_remove: ["Убрать точку", "Нуқтани олиб ташлаш", "移除位置"],
  location_optional: ["Можно указать точное место разгрузки.", "Юк тушириш жойини аниқ кўрсатиш мумкин.", "可标记准确的卸货地点。"],
  location_attached: ["Точка доставки добавлена", "Етказиб бериш нуқтаси қўшилди", "已添加配送位置"],
  location_device: ["Моё местоположение", "Жойлашувим", "我的位置"],
  location_search: ["Найти", "Қидириш", "搜索"],
  location_search_input: ["Введите или вставьте адрес", "Манзилни киритинг ёки жойланг", "输入或粘贴地址"],
  location_search_short: ["Введите хотя бы три символа.", "Камида учта белги киритинг.", "请输入至少三个字符。"],
  location_search_empty: ["Адрес не найден. Уточните город или улицу либо поставьте метку на карте.", "Манзил топилмади. Шаҳар ёки кўчани аниқланг ёки харитага белги қўйинг.", "未找到地址。请补充城市或街道，也可直接在地图上标记。"],
  location_search_error: ["Поиск адреса недоступен. Попробуйте ещё раз или поставьте метку на карте.", "Манзил қидируви ишламаяпти. Қайта уриниб кўринг ёки харитага белги қўйинг.", "地址搜索暂不可用。请重试或直接在地图上标记。"],
  location_search_results: ["Найденные адреса", "Топилган манзиллар", "地址搜索结果"],
  location_center: ["Выбрать центр карты", "Харита марказини танлаш", "选择地图中心"],
  location_confirm: ["Сохранить точку", "Нуқтани сақлаш", "保存位置"],
  location_loading: ["Подождите…", "Кутинг…", "请稍候…"],
  location_hint: ["Выберите адрес из результатов или нажмите на место разгрузки на карте.", "Натижалардан манзилни танланг ёки харитадаги юк тушириш жойини босинг.", "从搜索结果中选择地址，或点击地图上的卸货点。"],
  location_selected: ["Точка выбрана. При необходимости уточните въезд на карте и сохраните.", "Нуқта танланди. Керак бўлса, харитада кириш жойини аниқлаб, сақланг.", "已选定位置。可在地图上微调入口，然后保存。"],
  location_map_error: ["Карта не загрузилась. Попробуйте «Моё местоположение» или откройте карту снова.", "Харита юкланмади. «Жойлашувим»ни босинг ёки харитани қайта очинг.", "地图加载失败。请尝试“我的位置”或重新打开地图。"],
  location_device_error: ["Не удалось получить местоположение. Проверьте разрешения или выберите точку на карте.", "Жойлашувни аниқлаб бўлмади. Рухсатларни текширинг ёки харитадан нуқтани танланг.", "无法获取位置。请检查权限或在地图上选择位置。"],
  telegram: ["Текст для Telegram", "Telegram учун матн", "Telegram 消息"],
  copied: ["Текст скопирован", "Матн нусхаланди", "已复制"],
  copy_manual: ["Текст выделен. Скопируйте его вручную.", "Матн белгиланди. Уни қўлда нусхаланг.", "文本已选中，请手动复制。"],
  add_client: ["Добавить клиента", "Мижоз қўшиш", "添加客户"],
  pick_client: ["Выбрать из списка", "Рўйхатдан танлаш", "从列表选择"],
  save_client: ["Клиент появится в списке после отправки заявки.", "Буюртма юборилгач, мижоз рўйхатга қўшилади.", "提交订单后，客户将加入列表。"],
  catalog_hint: ["Выберите компанию и проект из справочника.", "Компания ва лойиҳани маълумотномадан танланг.", "从名录中选择公司和项目。"],
  no_projects: ["У компании нет проектов в справочнике", "Компаниянинг лойиҳалари маълумотномада йўқ", "该公司在名录中没有项目"],
  work_access: ["Рабочий вход", "Иш аккаунтига кириш", "正式登录"],
  demo_access: ["Вход в демо", "Демога кириш", "演示登录"],
  open_demo: ["Открыть демо", "Демони очиш", "打开演示"],
  demo_help: ["Тестовые пароли: manager1, dispatcher или owner.", "Синов пароллари: manager1, dispatcher ёки owner.", "演示密码：manager1、dispatcher 或 owner。"],
  telegram_login: ["Первый вход через Telegram. Если вы уже задали логин и пароль в профиле, введите их здесь.", "Биринчи марта Telegram орқали киринг. Профилда логин ва парол ўрнатган бўлсангиз, шу ерда киритинг.", "首次登录请使用 Telegram。如已在个人资料中设置登录名和密码，可在此输入。"],
  telegram_continue: ["Открыть @sinoma_bot", "@sinoma_bot ни очиш", "打开 @sinoma_bot"],
  telegram_signin: ["Войти через Telegram", "Telegram орқали кириш", "通过 Telegram 登录"],
  not_listed: ["Запросите доступ. Администратор увидит ваши имя и @username из Telegram.", "Кириш учун сўров юборинг. Администратор Telegram даги исмингиз ва @username ни кўради.", "请申请访问权限。管理员将看到您的 Telegram 姓名和用户名。"],
  handle_missing: ["Можно запросить доступ без @username. Администратор увидит ваше имя из Telegram.", "Сўровни @username сиз ҳам юбориш мумкин. Администратор Telegram даги исмингизни кўради.", "没有用户名也可以申请，管理员会看到您的 Telegram 姓名。"],
  handle_expired: ["Срок первого входа истёк. Запросите доступ.", "Биринчи кириш муддати тугади. Сўров юборинг.", "首次登录已过期，请申请访问权限。"],
  request_access: ["Запросить доступ", "Кириш учун сўров юбориш", "申请访问"],
  request_pending: ["Запрос отправлен. После одобрения нажмите «Проверить доступ» или откройте приложение заново.", "Сўров юборилди. Тасдиқлангач «Киришни текшириш»ни босинг ёки иловани қайта очинг.", "申请已发送。获批后点击“检查权限”或重新打开应用。"],
  request_rejected: ["Запрос отклонён. Обратитесь к администратору или попробуйте через сутки.", "Сўров рад этилди. Администраторга мурожаат қилинг ёки бир кундан кейин қайта урининг.", "申请已被拒绝，请联系管理员或在 24 小时后重试。"],
  check_access: ["Проверить доступ", "Киришни текшириш", "检查权限"],
  requests: ["Запросы на доступ", "Кириш сўровлари", "访问申请"],
  review: ["Назначить роль", "Вазифа бериш", "分配角色"],
  approve: ["Предоставить доступ", "Киришга рухсат бериш", "批准访问"],
  approved: ["Доступ предоставлен.", "Киришга рухсат берилди.", "已批准访问。"],
  declined: ["Запрос отклонён.", "Сўров рад этилди.", "已拒绝申请。"],
  decline_prompt: ["Отклонить запрос на доступ", "Кириш сўровини рад этиш", "拒绝访问申请"],
  request_closed: ["Запрос уже обработан. Обновите список.", "Сўров кўриб чиқилган. Рўйхатни янгиланг.", "该申请已处理，请刷新列表。"],
  new_account: ["Новая учётная запись", "Янги ҳисоб", "新账号"],
  existing: ["Сотрудник из списка", "Рўйхатдаги ходим", "现有员工"],
  choose_access: ["Роль или сотрудник из списка", "Вазифа ёки рўйхатдаги ходим", "角色或现有员工"],
  verify_person: ["Проверьте личность заявителя. Для сотрудника из списка сохранится его текущая роль.", "Ариза берувчини текширинг. Рўйхатдаги ходимнинг жорий вазифаси сақланади.", "请确认申请人身份。选择现有员工会保留其角色。"],
  no_username: ["Без @username", "@username йўқ", "无用户名"],
  handle_invalid: ["Проверьте @username в Telegram.", "Telegram даги @username ни текширинг.", "请检查 Telegram 用户名。"],
  handle_taken: ["Этот @username уже добавлен.", "Бу @username аллақачон қўшилган.", "该用户名已添加。"],
  profile: ["Профиль", "Профиль", "个人资料"],
  profile_hint: ["В Telegram вход автоматический. Логин и пароль нужны для входа через браузер.", "Telegram орқали автоматик кирасиз. Логин ва парол браузер орқали кириш учун керак.", "Telegram 会自动登录。登录名和密码用于浏览器登录。"],
  profile_web: ["Изменить данные входа можно в Telegram.", "Кириш маълумотларини Telegram орқали ўзгартиринг.", "请在 Telegram 中修改登录信息。"],
  profile_saved: ["Логин и пароль сохранены. Другие сеансы завершены.", "Логин ва парол сақланди. Бошқа сеанслар ёпилди.", "登录名和密码已保存，其他会话已退出。"],
  login_invalid: ["Логин от 3 до 64 символов. Используйте латинские буквы, цифры, точку, дефис или подчёркивание.", "Логин 3–64 белгидан иборат бўлсин. Лотин ҳарфлари, рақамлар, нуқта, чизиқча ёки пастки чизиқдан фойдаланинг.", "登录名长度为 3–64 个字符，可用英文字母、数字、点、连字符和下划线。"],
  login_taken: ["Логин уже занят.", "Логин банд.", "该登录名已被使用。"],
  telegram_required: ["Откройте приложение через @sinoma_bot.", "Иловани @sinoma_bot орқали очинг.", "请通过 @sinoma_bot 打开应用。"],
  username: ["Логин", "Логин", "登录名"],
  work_password: ["Пароль приложения", "Илова пароли", "应用密码"],
  new_password: ["Новый пароль · от 10 символов", "Янги парол · камида 10 белги", "新密码 · 至少 10 个字符"],
  repeat_password: ["Повторите пароль", "Паролни такрорланг", "确认密码"],
  password_weak: ["Придумайте пароль от 10 символов, отличный от логина.", "Логиндан фарқли камида 10 белгили парол танланг.", "密码至少 10 个字符，且应与登录名不同。"],
  password_mismatch: ["Пароли не совпадают.", "Пароллар мос келмади.", "两次密码不一致。"],
  login_limited: ["Слишком много попыток. Повторите через 5 минут.", "Уринишлар кўп. 5 дақиқадан кейин қайта киринг.", "尝试次数过多，请在 5 分钟后重试。"],
  add_staff: ["Добавить сотрудника", "Ходим қўшиш", "添加员工"],
  add_handle: ["Указать @username", "@username киритиш", "填写用户名"],
  handle: ["Имя в Telegram", "Telegram даги ном", "Telegram 用户名"],
  staff_name: ["ФИО (необязательно)", "Ф.И.Ш. (ихтиёрий)", "姓名（选填）"],
  lead: ["Администратор", "Администратор", "管理员"],
  promote: ["Сделать администратором", "Администратор қилиш", "设为管理员"],
  demote: ["Снять права администратора", "Администратор ҳуқуқини олиб ташлаш", "撤销管理员权限"],
  admin_confirm: ["Предоставить права администратора?", "Администратор ҳуқуқи берилсинми?", "授予管理员权限？"],
  admin_rights: ["Будут доступны заявки обоих заводов, изменение базы клиентов и управление доступом, включая назначение других администраторов. Вход только через Telegram.", "Иккала завод буюртмаларини кўриш, мижозлар базасини ўзгартириш ва бошқа администраторларни тайинлаш мумкин бўлади. Кириш фақат Telegram орқали.", "可查看两家工厂的订单、修改客户库、管理权限并任命其他管理员。仅可通过 Telegram 登录。"],
  admin_invite: ["Проверьте @username. Владелец этого имени получит права при первом входе в течение 24 часов.", "@username ни текширинг. Унинг эгаси 24 соат ичида биринчи марта кирганда ҳуқуқларни олади.", "请核对用户名。该用户名的持有者在 24 小时内首次登录即可获得权限。"],
  restore_role: ["После повторного входа вернётся роль", "Қайта кирилганда аввалги вазифа тикланади", "重新登录后将恢复原角色"],
  admin_granted: ["Права администратора выданы. Попросите сотрудника заново открыть приложение в Telegram.", "Администратор ҳуқуқи берилди. Ходим Telegram да иловани қайта очиши керак.", "已授予管理员权限。请员工在 Telegram 中重新打开应用。"],
  admin_removed: ["Права администратора сняты. Сеансы завершены.", "Администратор ҳуқуқи олиб ташланди. Сеанслар ёпилди.", "已撤销管理员权限，并结束所有会话。"],
  staff_changed: ["Доступ уже изменён. Обновите список.", "Рухсат ўзгарган. Рўйхатни янгиланг.", "权限已变更，请刷新列表。"],
  you: ["Вы", "Сиз", "您"],
  staff_role: ["Роль", "Вазифа", "角色"],
  staff_hint: ["Сверьте @username с сотрудником. Для первого входа через @sinoma_bot есть 7 дней, для администратора — 24 часа.", "Ходимнинг @username номини текширинг. @sinoma_bot орқали биринчи кириш учун 7 кун, администратор учун 24 соат бор.", "请与员工核对 @username。首次登录需在 7 天内通过 @sinoma_bot 完成，管理员为 24 小时。"],
  staff_saved: ["Доступ настроен. Сотрудник может открыть @sinoma_bot.", "Кириш созланди. Ходим @sinoma_bot ни очиши мумкин.", "访问权限已设置。员工可打开 @sinoma_bot。"],
  no_handle: ["Нет привязки", "Боғланмаган", "未绑定"],
  revoke: ["Отключить", "Узиб қўйиш", "停用"],
  revoke_warning: ["Закрыть доступ, завершить сеансы и удалить пароль сотрудника", "Ходимнинг киришини тўхтатиш, сеансларини ёпиш ва паролини ўчириш", "停用此员工的访问权限、注销会话并移除密码"],
  revoked: ["Доступ закрыт.", "Кириш ёпилди.", "已停用。"],
  order_locked: ["Заявка уже изменена. Вернитесь в журнал и обновите его.", "Буюртма ўзгарган. Журнални янгиланг.", "订单已更改，请刷新列表。"],
  staff: ["Сотрудники", "Ходимлар", "员工"],
  active: ["Активирован", "Фаол", "已激活"],
  expired: ["Срок входа истёк", "Кириш муддати тугади", "已过期"],
  waiting: ["Ожидает входа", "Кириш кутилмоқда", "等待登录"],
  viewer: ["Только просмотр", "Фақат кўриш", "仅查看"],
  dispatcher: ["Диспетчер", "Диспетчер", "调度员"],
  telegram_expired: ["Проверка Telegram устарела. Закройте мини‑апп и откройте его заново через бота.", "Telegram текширувининг муддати тугади. Мини иловани ёпинг ва бот орқали қайта очинг.", "Telegram 验证已过期。请关闭小程序并通过机器人重新打开。"],
  telegram_invalid: ["Не удалось подтвердить аккаунт Telegram. Закройте мини‑апп и откройте его заново через бота.", "Telegram ҳисобини тасдиқлаб бўлмади. Мини иловани ёпинг ва бот орқали қайта очинг.", "无法验证 Telegram 账号。请关闭小程序并通过机器人重新打开。"],
  telegram_linked: ["Аккаунт уже привязан. Обновите список.", "Ҳисоб боғланган. Рўйхатни янгиланг.", "账号已绑定，请刷新列表。"],
  signed_out: ["Вы вышли из аккаунта.", "Ҳисобдан чиқдингиз.", "您已退出登录。"],
  invalid_field: ["Проверьте поле", "Майдонни текширинг", "请检查字段"],
  invalid_login: ["Не удалось войти. Проверьте логин и пароль.", "Кириб бўлмади. Логин ва паролни текширинг.", "登录失败，请检查登录名和密码。"],
  status_changed: ["Заявка уже изменилась. Проверьте обновлённые данные.", "Буюртма ўзгарган. Янгиланган маълумотларни текширинг.", "订单已更改，请核对最新信息。"],
  map: ["Открыть на карте", "Харитада очиш", "在地图中打开"],
  yandex_map: ["Яндекс Карты", "Яндекс Хариталари", "Yandex 地图"],
  show_map: ["Показать на карте", "Харитада кўрсатиш", "在地图上查看"],
  hide_map: ["Скрыть карту", "Харитани яшириш", "隐藏地图"],
  open_yandex_map: ["Открыть в Яндекс Картах", "Яндекс Хариталарида очиш", "在 Yandex 地图中打开"],
  build_route: ["Построить маршрут", "Йўналишни тузиш", "规划路线"],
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
  excel_session: ["Проверьте доступ к базе клиентов.", "Мижозлар базасига кириш ҳуқуқини текширинг.", "请检查客户库权限。"],
};
const app = document.querySelector("#app");
const notice = document.querySelector("#notice");
let demo = new URLSearchParams(location.search).get("demo") === "1";
const mapPreview = demo && new URLSearchParams(location.search).get("mapPreview") === "1";
let overviewMode = mapPreview ? "map" : "journal";
const overviewMapViews = {map:"osm", logistics:"osm"};
let overviewController, overviewRows = [];
let overviewPlants = mapPreview ? {1:[41.263,69.212],2:[41.351,69.367]} : {1:null,2:null};
const demoLabel = document.querySelector(".demo-label");

const manualLogoutKey = "sinoma-work-signed-out";
demoLabel.hidden = !demo;
const language = document.querySelector("#language");
language.value = localStorage.getItem("language") || "0";
if (!language.value) language.value = "0";
const locales = ["ru", "uz-Cyrl-UZ", "zh"];
let state;
let pendingOrderId;
let editingOrder;
let workspaceView = "journal";
let filtersExpanded = false;
let filters = {};
let excelBusy = false;
let excelFeedback;
let submitting = false;
let stateRequest = 0;
let authBusy = false;
let authNotice;
const t = key => words[key]?.[Number(language.value)] || key;
const productLabel = (key, value) =>
  state.catalog[["ru", "uz", "zh"][Number(language.value)]]?.[key]?.[value] ?? value;
const esc = value => String(value ?? "").replace(/[&<>"']/g, ch => ({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"})[ch]);
const option = (value, label = value) => `<option value="${esc(value)}">${esc(label)}</option>`;
const options = values => values.map(v => Array.isArray(v) ? option(...v) : option(v, t(v))).join("");
const field = (key, type = "text", attrs = "required") => `<label>${t(key)}<input name="${key}" type="${type}" ${attrs}></label>`;
const select = (key, values, attrs = "required", empty) => `<label>${t(key)}<select name="${key}" ${attrs}>${option("", empty ? t(empty) : "—")}${options(values)}</select></label>`;
const profileName = user => language.value === "2" && user.name_zh ? user.name_zh : user.name;

function orderFieldLabel(key, value, data) {
  if (key === "manager") return profileName({name: value, name_zh: data.manager_zh});
  if (Array.isArray(value)) return value.map(item => productLabel(key, item)).join(", ");
  if (key === "grade" || key === "additive") return productLabel(key, value);
  return t(value);
}

function mapUrl(data) {
  const point = coordinates(data.lat, data.lon);
  if (point) return yandexMapUrls(point).map;
  if (data.map_url) {
    try {
      const url = new URL(data.map_url);
      return url.protocol === "https:" && !url.username && !url.password ? url.href : "";
    } catch {
      return "";
    }
  }
  return "";
}

function orderMapMarkup({data, number}) {
  const point = coordinates(data.lat, data.lon);
  if (!point) {
    const link = mapUrl(data);
    return link ? `<p><a href="${esc(link)}" target="_blank" rel="noopener noreferrer">${t("map")}</a></p>` : "";
  }
  const urls = yandexMapUrls(point);
  const previewId = `order-map-${number}`;
  return `<div class="order-map">
    <div class="order-map-actions">
      <button type="button" class="secondary" data-map-widget="${esc(urls.widget)}" aria-controls="${esc(previewId)}" aria-expanded="false">${t("show_map")}</button>
      <a href="${esc(urls.map)}" target="_blank" rel="noopener noreferrer">${t("open_yandex_map")}</a>
      <a href="${esc(urls.route)}" target="_blank" rel="noopener noreferrer">${t("build_route")}</a>
    </div>
    <div id="${esc(previewId)}" class="order-map-preview" hidden></div>
  </div>`;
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
    line("外加剂 / Хим. добавка", [d.additive].flat().filter(Boolean).join(", ")),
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

async function api(path, data, verifyTelegram = false) {
  if (demo) return demoApi(path, data);
  const response = await fetch("/api/" + path, data === undefined ? (verifyTelegram && init() ? {headers: {"X-Telegram-Init": init()}} : {}) : {
    method: "POST", headers: {"Content-Type": "application/json", ...(path === "profile" && init() ? {"X-Telegram-Init": init()} : {})},
    body: JSON.stringify(data),
  });
  const result = await response.json().catch(() => ({}));
  if (!response.ok) throw Object.assign(new Error(result.error), {status: response.status});
  return result;
}
const init = () => window.Telegram?.WebApp?.initData || "";
function showAuthNotice(key) {
  authNotice = key;
  notice.textContent = key ? t(key) : "";
  notice.classList.toggle("auth-error", Boolean(key && !["signed_out","request_pending","not_listed","handle_missing"].includes(key)));
}
function setMode(demoMode) {
  overviewController?.dispose();
  overviewController = undefined;
  overviewMode = "journal";
  overviewPlants = {1:null,2:null};
  demo = demoMode;
  state = null;
  pendingOrderId = undefined;
  editingOrder = undefined;
  workspaceView = "journal";
  filtersExpanded = false;
  filters = {};
  excelFeedback = undefined;
  showAuthNotice();
  const url = new URL(location.href);
  if (demo) url.searchParams.set("demo", "1");
  else url.searchParams.delete("demo");
  history.replaceState(history.state, "", url);
  demoLabel.hidden = !demo;
}
function fail(error, target = notice) {
  if (error.status === 401 && state) {
    setMode(demo);
    renderLogin();
    showAuthNotice("signed_out");
    return;
  }
  if (error.message === "order_locked") { target.textContent = t("order_locked"); return; }
  const fieldName = error.status === 400 && words[error.message] ? t(error.message) : "";
  target.textContent = fieldName ? `${t("invalid_field")} «${fieldName}»` : t("error");
}
async function load(auto = false, preserve = false) {
  const request = ++stateRequest;
  try {
    const result = await api("state", undefined, auto);
    if (request !== stateRequest) return;
    if (!state && result.user.login === "" && init() && !demo) workspaceView = "profile";
    state = result;
    lastSync = new Date();
    if (authNotice) showAuthNotice();
    render(preserve);
  } catch (error) {
    if (request !== stateRequest) return;
    if (error.status !== 401) { if (!state) renderLogin(); return fail(error); }
    if (state) setMode(demo);
    if (!demo && auto && init() && localStorage.getItem(manualLogoutKey) !== "1") {
      try {
        await api("login", {init: init()});
        if (request !== stateRequest) return;
        showAuthNotice();
        return load();
      } catch (error) {
        if (request !== stateRequest) return;
        showAuthNotice(words[error.message] ? error.message : "error");
      }
    }
    renderLogin();
  }
}
function renderLogin() {
  const telegram = !demo && !!init();
  const canRequest = ["not_listed", "handle_missing", "handle_expired"].includes(authNotice);
  const checking = canRequest || ["request_pending","request_rejected"].includes(authNotice);
  const credentials = demo ? field("password", "password", 'required autocomplete="off"') :
    field("username", "text", 'required maxlength="64" autocomplete="username" autocapitalize="none" spellcheck="false"') +
    field("work_password", "password", 'required maxlength="256" autocomplete="current-password"');
  app.innerHTML = `<section class="login-panel"><h1>${t(demo ? "demo_access" : "work_access")}</h1>
    ${telegram && canRequest ? `<button id="request-access" type="button">${t("request_access")}</button>` : ""}
    ${telegram ? `<button id="telegram-login" type="button" class="${canRequest ? "secondary" : ""}">${t(checking ? "check_access" : "telegram_signin")}</button>` :
      `<p class="hint">${t(demo ? "demo_help" : "telegram_login")}</p>
      ${!demo ? botLink() : ""}
      <form class="grid">${credentials}<button>${t("login")}</button></form>`}
    <button id="switch-mode" class="secondary" type="button">${t(demo ? "work_access" : "open_demo")}</button></section>`;
  app.querySelectorAll("button").forEach(button => { button.disabled = authBusy; });
  document.querySelector("#switch-mode").onclick = async () => {
    if (authBusy) return;
    setMode(!demo);
    authBusy = true;
    renderLogin();
    try {
      await load(!demo);
    } finally {
      authBusy = false;
      app.querySelectorAll(".login-panel button").forEach(button => { button.disabled = false; });
    }
  };
  const requestButton = document.querySelector("#request-access");
  if (requestButton) requestButton.onclick = async () => {
    if (authBusy) return;
    authBusy = true;
    app.querySelectorAll("button").forEach(button => { button.disabled = true; });
    try {
      const {status} = await api("request-access", {init: init()});
      showAuthNotice(status === "already_linked" ? null : status);
    } catch (error) {
      showAuthNotice(words[error.message] ? error.message : "error");
    } finally {
      authBusy = false;
      renderLogin();
    }
  };
  const telegramButton = document.querySelector("#telegram-login");
  if (telegramButton) telegramButton.onclick = () => signIn({});
  else app.querySelector("form").onsubmit = async event => {
    event.preventDefault();
    const values = Object.fromEntries(new FormData(event.currentTarget));
    await signIn(demo ? {invite: values.password.trim()} : {login: values.username, password: values.work_password});
  };
}
function botLink() {
  return `<a class="bot-link" href="https://t.me/sinoma_bot" target="_blank" rel="noopener">${t("telegram_continue")}</a>`;
}
async function signIn(credentials) {
  if (authBusy) return;
  authBusy = true;
  app.querySelectorAll("button").forEach(button => { button.disabled = true; });
  try {
    await api("login", {init: demo ? "" : init(), ...credentials});
    if (!demo) localStorage.removeItem(manualLogoutKey);
    showAuthNotice();
    await load();
  } catch (error) {
    showAuthNotice(words[error.message] ? error.message : "invalid_login");
    renderLogin();
  } finally {
    authBusy = false;
    app.querySelectorAll(".login-panel button").forEach(button => { button.disabled = false; });
  }
}
function render(preserve = false) {
  overviewController?.dispose();
  overviewController = undefined;
  const previous = document.querySelector("#order");
  const draft = preserve && previous ? Array.from(previous.elements)
    .filter(control => control.name && !control.readOnly)
    .map(control => [control.closest("fieldset[id]")?.id, control.name, control.value,
      control.type === "checkbox" ? control.checked : undefined]) : [];
  const addingClient = !document.querySelector("#manual-company")?.hidden;
  const opened = new Set(Array.from(app.querySelectorAll("details[data-order][open]"), detail => detail.dataset.order));
  const {user, orders, dashboard} = state;
  const plants = [1, 2].filter(p => can("see" + p));
  const locale = locales[Number(language.value)];
  const manager = can("create") && plants.length > 0;
  const clients = can("import_clients") || can("export_clients") || can("edit_client");
  if (editingOrder && !orders.some(row => row.number === editingOrder.number && row.actions.includes("edit"))) {
    editingOrder = pendingOrderId = undefined;
    draft.length = 0;
    workspaceView = "journal";
    notice.textContent = t("status_changed");
  }
  const hasForm = manager || editingOrder;
  const lead = user.role === "lead";
  const nav = (view, key) => `<button type="button" class="nav-item" data-view="${view}">${t(key)}${view === "staff" ? `<span id="request-count">${user.requests ? " · " + user.requests : ""}</span>` : ""}</button>`;
  app.innerHTML = `<div class="workspace">
    <aside class="workspace-sidebar">
      <nav class="workspace-nav" aria-label="${t("workspace")}">
        ${nav("journal", "journal")}${manager ? nav("create", "create") : ""}${clients ? nav("clients", "client_database") : ""}${lead && !demo ? nav("staff", "staff") : ""}${!demo && !lead ? nav("profile", "profile") : ""}
      </nav>
      <div class="workspace-account">
        <div class="account-name"><span aria-hidden="true">${esc(profileName(user).trim().charAt(0).toUpperCase())}</span><strong>${esc(profileName(user))}</strong></div>
        <div class="toolbar"><button type="button" class="secondary" id="refresh">${t("refresh")}</button><button type="button" class="secondary" id="logout">${t("logout")}</button></div>
      </div>
    </aside>
    <div class="workspace-content">
    <dialog id="decision-dialog" class="decision">
      <form method="dialog">
        <h2></h2><p class="hint"></p>
        <label ${can("comment") ? "" : "hidden"}>${t("optional_note")}<textarea name="comment" maxlength="500" rows="3"></textarea></label>
        <div class="form-actions"><button class="secondary" value="cancel" autofocus>${t("cancel")}</button><button value="confirm"></button></div>
      </form>
    </dialog>
    <div id="journal-view">
    <div class="page-heading"><div><h1 tabindex="-1">${t("journal")}</h1><p>${t("overview_hint")} · <span id="sync-time"></span></p></div>
      ${manager ? `<button type="button" class="primary-action" data-view="create"><span aria-hidden="true">+</span> ${t("create")}</button>` : ""}</div>
    <div class="overview-toolbar"><div class="overview-switch" role="group" aria-label="${t("overview_objects")}">
      ${[["journal","overview_journal"],["map","overview_objects"],["logistics","overview_logistics"]].map(([mode,key])=>`<button type="button" class="secondary" data-overview="${mode}">${t(key)}</button>`).join("")}
    </div><button type="button" class="secondary overview-summary-toggle" hidden aria-expanded="false">${t("overview_summary")}</button></div>
    ${mapPreview && demo ? `<p class="overview-demo-note">${t("overview_demo")}</p>` : ""}
    ${dashboardMarkup(dashboard, plants, locale)}
    <section class="journal" aria-labelledby="journal-title">
    <div class="panel-heading"><h2 id="journal-title">${t("order_list")}</h2><span id="order-count" class="record-count" aria-live="polite"></span></div>
    <form id="order-filters">${can("own") && can("others") ? `<div class="period scope"><button type="button" class="secondary" data-scope="">${t("all_orders")}</button><button type="button" class="secondary" data-scope="mine">${t("mine")}</button></div>` : ""}<input type="hidden" name="scope" value=""><div class="filter-main">
      <label class="search-label">${t("order_search")}<input name="find_orders" type="search" placeholder="${esc(t("search_placeholder"))}"></label>
      ${select("plant", plants.map(plant => [plant, `${t("plant")} №${plant}`]), "", "all_plants")}
      ${select("status", ["pending", "accepted", "rejected", "cancelled"], "", "all_statuses")}
    </div><details id="advanced-filters"${filtersExpanded ? " open" : ""}><summary>${t("filter_options")}</summary><div class="grid">
      ${select("grade", [...new Set(orders.map(row => row.data.grade).filter(Boolean))].sort()
        .map(value => [value, productLabel("grade", value)]), "")}
      ${select("method", ["manual", "pump"], "")}
      ${field("delivery_from", "date", "")}${field("delivery_to", "date", "")}
    </div></details><button id="reset-filters" type="button" class="secondary" hidden>${t("reset_filters")}</button></form>
    <div id="overview-pane" hidden></div>
    <div class="order-list">
    ${orders.length ? orders.map(row => `<article class="order-card"><details data-order="${esc(row.number)}" ${opened.has(row.number) ? "open" : ""}><summary><span><span class="order-company">${esc(row.data.company || row.number)}</span><span class="order-meta">${esc([row.data.project, row.data.company && row.number].filter(Boolean).join(" · "))}</span></span><span class="order-delivery"><strong>${esc(row.volume.toLocaleString(locale))} m³</strong><span class="order-meta">${esc(row.delivery || "—")} · ${t("plant")} №${esc(row.plant)}</span></span><span class="status ${esc(row.status)}">${t(row.status)}</span><i class="chevron" aria-hidden="true"></i></summary>
      <dl>${Object.entries(row.data).filter(([key, v]) => !["lat","lon","map_url","manager_zh"].includes(key) && !(key === "distance" && row.data.distance_km != null && row.data.distance_km !== "") && v != null && v !== "" && (!Array.isArray(v) || v.length)).map(([k,v]) => `<div class="order-field"><dt>${esc(t(k))}</dt><dd>${esc(orderFieldLabel(k, v, row.data))}</dd></div>`).join("")}</dl>
      ${historyMarkup(row)}${orderMapMarkup(row)}
      <textarea rows="5" readonly hidden aria-label="${t("telegram")}">${esc(telegramText(row))}</textarea>
      <p><button type="button" data-copy>${t("copy_telegram")}</button></p>
      </details>
      ${actionsMarkup(row)}
    </article>`).join("") : `<div class="empty"><strong>${t("empty")}</strong><p>${t(manager ? "empty_manager" : "empty_other")}</p></div>`}
    <div id="no-results" class="empty" hidden><strong>${t("no_results")}</strong><p>${t("filter_empty")}</p></div>
    </div></section></div>
    ${hasForm ? formMarkup() : ""}${clients ? clientsMarkup() : ""}${lead && !demo ? staffMarkup() : ""}${!demo && !lead ? profileMarkup(user) : ""}
    </div></div>`;
  syncLabel();
  bindFilters(orders);
  for(const button of app.querySelectorAll("[data-overview]")) button.onclick=()=>setOverview(button.dataset.overview);
  setOverview(overviewMode);
  bindDashboard();
  if (clients) bindClients();
  if (!demo && !lead) bindProfile();
  for (const button of app.querySelectorAll("[data-view]")) {
    button.onclick = () => {
      if (button.dataset.view === "create" && editingOrder) {
        editingOrder = pendingOrderId = undefined;
        render();
      }
      showWorkspace(button.dataset.view, true);
    };
  }
  showWorkspace(workspaceView);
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
      overviewController?.dispose();
      overviewController = undefined;
      state = null;
      pendingOrderId = undefined;
      editingOrder = undefined;
      workspaceView = "journal";
      filtersExpanded = false;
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
      workspaceView = "create";
      render();
      showWorkspace("create", true);
    };
  }
  for (const button of app.querySelectorAll("[data-status]")) {
    button.onclick = async () => {
      const card = button.closest(".order-card");
      const actions = card.querySelectorAll("[data-status]");
      actions.forEach(action => { action.disabled = true; });
      try {
        const dialog = document.querySelector("#decision-dialog");
        const row = orders.find(row => row.number === button.dataset.number);
        const title = t(actionNames[button.dataset.status]);
        dialog.querySelector("h2").textContent = title + " · " + row.number;
        dialog.querySelector("p").textContent = [row.data.company, row.delivery, volumeText(row.volume)+" "+units()].join(" · ");
        dialog.querySelector("[value=confirm]").textContent = title;
        dialog.returnValue = "";
        dialog.querySelector("form").reset();
        const comment = await new Promise(resolve => {
          dialog.onclose = () => resolve(dialog.returnValue === "confirm" ? dialog.querySelector("textarea").value : null);
          dialog.showModal();
        });
        if (comment === null) {
          actions.forEach(action => { action.disabled = false; });
          return;
        }
        await api("status", {...button.dataset, comment});
        await load(false, true);
        notice.textContent = t(button.dataset.status) + " · " + button.dataset.number;
      }
      catch (error) {
        if (error.status === 409) {
          notice.textContent = t("status_changed");
          await load(false, true);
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
  for (const button of app.querySelectorAll("[data-map-widget]")) {
    button.onclick = () => {
      const preview = document.getElementById(button.getAttribute("aria-controls"));
      if (!preview.firstElementChild) {
        preview.append(yandexFrame(button.dataset.mapWidget, t("yandex_map")));
      }
      preview.hidden = !preview.hidden;
      button.setAttribute("aria-expanded", String(!preview.hidden));
      button.textContent = t(preview.hidden ? "show_map" : "hide_map");
    };
  }
  if (hasForm) {
    const {setClientMode, refreshLocation} = bindForm();
    if (editingOrder) populateEdit(editingOrder, setClientMode);
    for (const [group, name, value, checked] of draft) {
      const container = group ? document.getElementById(group) : document.querySelector("#order");
      const controls = container.querySelectorAll(`[name="${CSS.escape(name)}"]`);
      const control = checked === undefined ? controls[0] : Array.from(controls).find(input => input.value === value);
      if (!control) continue;
      if (checked === undefined) control.value = value;
      else control.checked = checked;
      control.onchange?.();
    }
    if (draft.length) setClientMode(addingClient);
    for (const picker of productPickers()) updateProductPicker(picker);
    refreshLocation();
  }
}

let period = "five", customDay = "", lastSync;
const can = key => state.user.rights.includes(key);
const volumeText = n => n.toLocaleString(locales[Number(language.value)], {maximumFractionDigits: 3});
const units = () => language.value === "0" ? "м³" : "m³";

function dashboardMarkup(dashboard, plants, locale) {
  if (!dashboard) return "";
  const days = Object.entries(dashboard.days);
  const peak = Math.max(1, ...Object.values(dashboard.days));
  const shortDate = new Intl.DateTimeFormat(locale, {day:"numeric", month:"short", timeZone:"UTC"});
  const dayTiles = days.map(([day, volume]) => `<button type="button" class="day-tile" data-day="${day}">
    <span>${esc(shortDate.format(new Date(day)))}</span><strong>${volumeText(volume)}</strong>
    <span class="day-track" aria-hidden="true"><span style="--fill:${Math.round(volume / peak * 100)}%"></span></span></button>`).join("");
  const total = days.reduce((sum, [,n]) => sum+n, 0);
  const scoped = plants.length < 2 || !can("others") || !can("own");
  return `<div class="dashboard"><section class="summary-card"><h2>${t("days")} · ${units()}</h2>
    <div class="days">${dayTiles}</div><p class="sum-line">${t("total")} <strong>${volumeText(total)} ${units()}</strong></p>
    ${scoped ? `<small>${t("scoped")}</small>` : ""}</section>
    <section class="summary-card"><h2>${t("plants_summary")}</h2>
    <div class="period">${["today_label","next_day","five","date_choice"].map(key =>
      `<button type="button" class="secondary" data-period="${key}">${t(key)}</button>`).join("")}</div>
    <input type="date" id="period-day" aria-label="${t("delivery")}" value="${customDay || state.today}" hidden>
    <div class="plant-columns"></div></section></div>`;
}

function bindDashboard() {
  const {dashboard, today} = state;
  if (!dashboard) return;
  const date = document.querySelector("#period-day");
  const days = Object.keys(dashboard.days);
  function update() {
    date.hidden = period !== "date_choice";
    const dates = {five: days, today_label:[today], next_day:[days[0]], date_choice:[date.value]}[period];
    for (const b of app.querySelectorAll("[data-period]")) b.setAttribute("aria-pressed", b.dataset.period === period);
    document.querySelector(".plant-columns").innerHTML = [1,2].map(plant => {
      const amounts = {accepted:0, pending:0, rejected:0, total:0};
      for (const [day, id, status, volume] of dashboard.totals) {
        if (id !== plant || !dates.includes(day) || status === "cancelled") continue;
        amounts[status] += volume;
        amounts.total += volume;
      }
      return `<div class="plant-column"><h3>${t("plant")} №${plant}</h3>
        ${Object.entries(amounts).map(([key,n]) => `<div class="metric ${key}"><span>${t(key)}</span><strong>${volumeText(n)} ${units()}</strong></div>`).join("")}</div>`;
    }).join("");
  }
  date.onchange = () => { customDay = date.value || today; date.value = customDay; update(); };
  for (const b of app.querySelectorAll("[data-period]")) b.onclick = () => { period = b.dataset.period; update(); };
  for (const b of app.querySelectorAll("[data-day]")) b.onclick = () => {
    const form = document.querySelector("#order-filters");
    form.reset();
    form.elements.scope.value = "";
    form.elements.status.value = "accepted";
    form.elements.delivery_from.value = form.elements.delivery_to.value = b.dataset.day;
    document.querySelector("#advanced-filters").open = true;
    form.onchange();
    document.querySelector("#journal-title").scrollIntoView({block:"start"});
  };
  update();
}

const actionNames = {accepted:"accept", rejected:"reject", pending:"reopen", cancelled:"void_order", edit:"edit"};
function actionsMarkup(row) {
  const actions = row.actions || [];
  if (!actions.length) return "";
  return `<div class="order-actions">${actions.map(action => action === "edit"
    ? `<button type="button" class="secondary" data-edit="${esc(row.number)}">${t("edit")}</button>`
    : `<button type="button" class="${action === "accepted" || action === "pending" ? "" : "secondary"}" data-number="${esc(row.number)}" data-version="${esc(row.version)}" data-status="${action}">${t(actionNames[action])}</button>`).join("")}</div><p class="hint" data-order-feedback role="status"></p>`;
}

function historyMarkup(row) {
  if (!row.history?.length) return "";
  return `<details class="history"><summary>${t("history")} · ${row.history.length}</summary>
    ${row.history.map(e => `<p><strong>${esc(e.actor)} · ${t(e.action === "pending" ? "reopen" : e.action)}</strong>
    <small>${new Date(e.created * 1000).toLocaleString(locales[Number(language.value)], {timeZone:"Asia/Tashkent"})}</small>
    ${e.comment ? `<br>${esc(e.comment)}` : ""}
    ${Object.entries(e.changes || {}).map(([k, pair]) => `<br>${esc(t(k))} · ${pair.map(v => esc(v || "—")).join(" → ")}`).join("")}</p>`).join("")}</details>`;
}

function showWorkspace(view, focus = false) {
  const views = {journal: "journal-view", create: "new-order", clients: "clients-panel", staff: "staff-panel", profile: "profile-panel"};
  if (!document.getElementById(views[view])) view = "journal";
  workspaceView = view;
  if (view === "journal" && focus) refreshJournal();
  if (view === "staff") loadStaff();
  else document.getElementById("staff-list")?.replaceChildren();
  if (view !== "profile") document.getElementById("profile-form")?.reset();
  for (const [name, id] of Object.entries(views)) {
    const pane = document.getElementById(id);
    if (pane) pane.hidden = name !== view;
  }
  if(view==="journal")requestAnimationFrame(()=>overviewController?.resize());
  for (const button of app.querySelectorAll(".nav-item")) {
    if (button.dataset.view === view) button.setAttribute("aria-current", "page");
    else button.removeAttribute("aria-current");
  }
  if (focus) {
    document.getElementById(views[view]).querySelector("h1, h2").focus({preventScroll: true});
    window.scrollTo(0, 0);
    document.querySelector("main").scrollTo(0, 0);
  }
}
function profileMarkup(user) {
  return `<section id="profile-panel">
    <div class="page-heading"><h1 tabindex="-1">${t("profile")}</h1></div>
    <div class="client-tools profile-box">
      <h2>${esc(profileName(user))}</h2>
      <p class="hint">${t(init() ? "profile_hint" : "profile_web")}</p>
      ${init() ? `<form id="profile-form">
        ${field("username", "text", `required value="${esc(user.login)}" maxlength="64" autocomplete="username" autocapitalize="none" spellcheck="false"`)}
        ${field("new_password", "password", 'required minlength="10" maxlength="256" autocomplete="new-password"')}
        ${field("repeat_password", "password", 'required maxlength="256" autocomplete="new-password"')}
        <button>${t("save_changes")}</button><p role="status" class="hint"></p>
      </form>` : botLink()}
    </div></section>`;
}
function accountError(error, target) {
  if (error.status === 401 && error.message !== "telegram_expired") return fail(error, target);
  target.classList.add("error");
  target.textContent = t(words[error.message] ? error.message : "error");
}
function bindProfile() {
  const form = document.getElementById("profile-form");
  if (!form) return;
  form.onsubmit = async event => {
    event.preventDefault();
    const feedback = form.querySelector("[role=status]");
    const submit = form.querySelector("button");
    const {username, new_password, repeat_password} = Object.fromEntries(new FormData(form));
    if (new_password !== repeat_password) return accountError({message: "password_mismatch"}, feedback);
    submit.disabled = true;
    feedback.textContent = "";
    try {
      const result = await api("profile", {login: username, password: new_password});
      if (!form.isConnected) return;
      state.user.login = result.login;
      form.elements.username.defaultValue = result.login;
      form.reset();
      feedback.classList.remove("error");
      feedback.textContent = t("profile_saved");
    } catch (error) {
      accountError(error, feedback);
    } finally {
      submit.disabled = false;
    }
  };
}
function staffMarkup() {
  return `<section id="staff-panel"><div class="page-heading"><h1 tabindex="-1">${t("staff")}</h1>
    <button type="button" id="add-staff">+ ${t("add_staff")}</button></div>
    <div class="client-tools" id="staff-editor" hidden></div>
    <p class="hint" role="status" id="staff-feedback"></p>
    <div id="requests-list"></div>
    <div class="journal" id="staff-list"></div>
    <dialog id="admin-dialog" aria-labelledby="admin-title">
      <h2 id="admin-title"></h2><strong></strong><p></p>
      <form method="dialog" class="form-actions"><button value="cancel" class="secondary" autofocus>${t("cancel")}</button><button value="confirm"></button></form>
    </dialog></section>`;
}
function staffRole(person) {
  return person.role === "plant" ? `${t("dispatcher")} · ${t("plant")} №${person.plant}` : t(person.role);
}
async function loadStaff() {
  const list = document.getElementById("staff-list");
  const editor = document.getElementById("staff-editor");
  const feedback = document.getElementById("staff-feedback");
  const add = document.getElementById("add-staff");
  add.disabled = true;
  editor.hidden = true;
  list.textContent = t("loading_workspace");
  try {
    const {staff, requests, defaults} = await api("staff");
    if (!list.isConnected) return;
    const inbox = document.getElementById("requests-list");
    state.user.requests = requests.length;
    document.getElementById("request-count").textContent = requests.length ? " · " + requests.length : "";
    inbox.innerHTML = requests.length ? `<h2>${t("requests")} · ${requests.length}</h2><div class="journal">
      ${requests.map(r => `<div class="staff-row"><div><strong>${esc(r.name)}</strong>
        <p>${r.handle ? "@" + esc(r.handle) : t("no_username")}</p>
        <small>${esc(new Date(r.created * 1000).toLocaleString(locales[Number(language.value)]))}</small></div>
        <button type="button" data-approve>${t("review")}</button>
        <button type="button" data-revoke>${t("reject")}</button></div>`).join("")}</div>` : "";
    inbox.querySelectorAll(".staff-row").forEach((row, i) => {
      const request = requests[i];
      row.querySelector("[data-approve]").onclick = () => review(request);
      row.querySelector("[data-revoke]").onclick = () => {
        if (confirm(`${t("decline_prompt")} · ${request.name}?`)) save({action:"reject",request:request.request_id}, feedback);
      };
    });
    list.innerHTML = staff.map(person => {
      const status = person.active ? "active" : !person.handle ? "no_handle" :
        person.expires * 1000 > Date.now() ? "waiting" : "expired";
      return `<div class="staff-row"><div><strong>${esc(person.name)}</strong>
        <p class="hint">${person.admin ? t("lead") : staffRole(person)} · <span>${t(person.self ? "you" : status)}</span></p>
        ${person.handle ? `<p>@${esc(person.handle)}</p>` : ""}</div>
        ${!person.admin && !person.self ? `<button type="button" data-rights>${t("permissions")}</button>` : ""}
        ${person.active && !person.self ? `<button type="button" class="secondary" data-admin>${t(person.admin ? "demote" : "promote")}</button>` : ""}
        ${!person.active && !person.admin ? `<button type="button" class="secondary" data-assign>${t(person.handle ? "edit" : "add_handle")}</button>` : ""}
        ${(!person.admin || !person.active) && (person.handle || person.active) ? `<button type="button" class="secondary" data-revoke>${t("revoke")}</button>` : ""}
        </div>`;
    }).join("");
    const plants = staff.filter(p => p.role === "plant" && !p.active && (!p.handle || p.expires * 1000 <= Date.now()));
    const roleOptions = [["manager",t("manager_role")], ["viewer",t("viewer")],
      ...[1,2].map(plant => ["plant"+plant, staffRole({role:"plant", plant})])];
    const position = role => role.startsWith("plant") ? {role:"plant", plant:Number(role.at(-1))} : {role};
    function configure(person) {
      feedback.textContent = "";
      editor.hidden = false;
      const groups = [
        ["visible_group", ["see1","see2","own","others","statistics","history"]],
        ["order_list", ["create","edit_own","edit_others","edit_accepted"]],
        ["review_scope", ["review1","review2"]],
        ["review_group", ["accepted","rejected","pending","cancelled","comment"]],
        ["client_database", ["add_client","edit_client","import_clients","export_clients"]],
      ];
      const labels = {...actionNames, import_clients:"excel_upload", export_clients:"excel_download"};
      const label = key => /^(see|review)[12]$/.test(key) ? t("plant")+" №"+key.at(-1) : t(labels[key] || key);
      editor.innerHTML = `<h2>${esc(person.name)} · ${t("permissions")}</h2>
        <form class="rights"><div class="form-actions"><label>${t("staff_role")}<select name="role">${options(roleOptions)}</select></label>
        <button type="button" class="secondary" data-defaults>${t("defaults")}</button></div>
        <div class="rights-grid">${groups.map(([name,keys])=>`<fieldset><legend>${t(name)}</legend>
          ${keys.map(k=>`<label><input type="checkbox" name="flags" value="${k}">${label(k)}</label>`).join("")}</fieldset>`).join("")}</div>
        <div class="form-actions"><button>${t("save_changes")}</button>
        <button type="button" class="secondary" data-cancel>${t("cancel")}</button></div><p role="status"></p></form>`;
      const form = editor.querySelector("form");
      const role = form.elements.role;
      role.value = person.role === "plant" ? "plant"+person.plant : person.role;
      const apply = flags => { for (const input of form.elements.flags) input.checked = flags.includes(input.value); };
      apply(person.flags);
      role.onchange = form.querySelector("[data-defaults]").onclick = () => apply(defaults[role.value]);
      form.querySelector("[data-cancel]").onclick = () => { editor.hidden = true; };
      form.onsubmit = event => {
        event.preventDefault();
        save({action:"configure", id:person.id, ...position(role.value), flags:new FormData(form).getAll("flags")}, form.querySelector("[role=status]"));
      };
      editor.scrollIntoView({block:"start"});
    }
    function confirmAdmin(payload, target, recipient, previousRole) {
      const dialog = document.getElementById("admin-dialog");
      const removing = payload.action === "demote";
      dialog.querySelector("h2").textContent = t(removing ? "demote" : "admin_confirm");
      dialog.querySelector("strong").textContent = recipient;
      dialog.querySelector("p").textContent = removing ? t("restore_role") + " · " + previousRole :
        t("admin_rights") + (payload.action === "create" ? " " + t("admin_invite") : "");
      dialog.querySelector('[value="confirm"]').textContent = t(removing ? "demote" : "approve");
      dialog.returnValue = "";
      dialog.onclose = () => {
        if (dialog.returnValue === "confirm") save({...payload, confirmed:true}, target);
      };
      dialog.showModal();
    }
    async function save(payload, target) {
      for (const b of list.closest("section").querySelectorAll("button")) b.disabled = true;
      try {
        await api("staff", payload);
        if (!list.isConnected) return;
        feedback.classList.remove("error");
        feedback.textContent = t(payload.role === "lead" && payload.action === "approve" ? "admin_granted" :
          ({revoke:"revoked",approve:"approved",reject:"declined",promote:"admin_granted",demote:"admin_removed"})[payload.action] || "staff_saved");
        await loadStaff();
      } catch (error) {
        accountError(error, target);
      } finally {
        for (const b of list.closest("section").querySelectorAll("button")) b.disabled = false;
      }
    }
    function review(request) {
      feedback.textContent = "";
      const available = staff.filter(p => !p.admin && !p.active && (!p.handle || p.expires * 1000 <= Date.now()));
      editor.hidden = false;
      editor.innerHTML = `<h2>${esc(request.name)} · ${request.handle ? "@" + esc(request.handle) : t("no_username")}</h2>
        <p class="hint">${t("verify_person")}</p>
        <form><label>${t("choose_access")}<select name="target" required>
          ${option("", t("staff_role"))}
          <optgroup label="${t("existing")}">${available.map(p => option(p.id, p.name + " · " + staffRole(p))).join("")}</optgroup>
          <optgroup label="${t("new_account")}">${options(roleOptions)}${option("lead",t("lead"))}</optgroup>
        </select></label>
        <div class="form-actions"><button>${t("approve")}</button><button type="button" class="secondary">${t("cancel")}</button></div>
        <p class="hint" role="status"></p></form>`;
      const form = editor.querySelector("form");
      form.querySelector("[type=button]").onclick = () => { editor.hidden = true; };
      form.onsubmit = event => {
        event.preventDefault();
        const value = form.elements.target.value;
        const selection = Number(value) ? {id: Number(value)} : position(value);
        const payload = {action:"approve", request:request.request_id, ...selection};
        const target = form.querySelector("[role=status]");
        if (value === "lead") confirmAdmin(payload, target, editor.querySelector("h2").textContent);
        else save(payload, target);
      };
      form.elements.target.focus();
      editor.scrollIntoView({block:"nearest"});
    }
    function edit(person) {
      feedback.textContent = "";
      editor.hidden = false;
      editor.innerHTML = `<h2>${person ? esc(person.name) : t("add_staff")}</h2>
        <p class="hint">${t("staff_hint")}</p>
        <form><div class="grid">
        ${field("handle", "text", `required autocapitalize="none" spellcheck="false" autocomplete="off" placeholder="@username" value="${person?.handle ? "@" + esc(person.handle) : ""}"`)}
        ${person ? "" : select("staff_role", [...plants.map(p=>[p.id,p.name+" · "+staffRole(p)]),...roleOptions,["lead",t("lead")]]) + field("staff_name","text",'maxlength="100"')}
        </div>
        <div class="form-actions"><button>${t("save_changes")}</button><button type="button" class="secondary">${t("cancel")}</button></div>
        <p class="hint" role="status"></p></form>`;
      const form = editor.querySelector("form");
      const role = form.elements.staff_role;
      if (role) role.onchange = () => { form.elements.staff_name.closest("label").hidden = !!Number(role.value); };
      form.querySelector("[type=button]").onclick = () => { editor.hidden = true; };
      form.onsubmit = event => {
        event.preventDefault();
        const {handle,staff_role,staff_name} = Object.fromEntries(new FormData(form));
        const id = person?.id || Number(staff_role);
        const payload = id ? {action:"assign",id,handle} : {action:"create",...position(staff_role),handle,name:staff_name};
        const target = form.querySelector("[role=status]");
        if (staff_role === "lead") confirmAdmin(payload, target, [staff_name, handle].filter(Boolean).join(" · "));
        else save(payload, target);
      };
      form.elements.handle.focus();
      editor.scrollIntoView({block:"nearest"});
    }
    add.disabled = false;
    add.onclick = () => edit();
    list.querySelectorAll(".staff-row").forEach((row, index) => {
      const person = staff[index];
      const rights = row.querySelector("[data-rights]");
      if (rights) rights.onclick = () => configure(person);
      const admin = row.querySelector("[data-admin]");
      if (admin) admin.onclick = () => {
        const recipient = person.name + (person.handle ? " · @" + person.handle : "");
        confirmAdmin({action:person.admin ? "demote" : "promote",id:person.id}, feedback, recipient, person.role === "lead" ? t("viewer") : staffRole(person));
      };
      const assign = row.querySelector("[data-assign]");
      if (assign) assign.onclick = () => edit(person);
      const revoke = row.querySelector("[data-revoke]");
      if (revoke) revoke.onclick = () => {
        if (confirm(`${t("revoke_warning")} ${person.name}?`)) save({action:"revoke",id:person.id,confirmed:true},feedback);
      };
    });
  } catch (error) {
    fail(error, list);
  }
}
function clientsMarkup() {
  return `<section id="clients-panel" aria-labelledby="clients-title">
    <div class="page-heading"><h1 id="clients-title" tabindex="-1">${t("client_database")}</h1></div>
    <div class="client-tools">
    <p class="hint">${t("excel_hint")}</p>
    ${demo ? `<p class="hint">${t("excel_demo")}</p>` : ""}
    <div class="form-actions">
      <input type="file" id="clients-file" accept=".xlsx" hidden>
      <button type="button" id="clients-upload" ${can("import_clients") ? "" : "hidden"}>${t("excel_upload")}</button>
      <button type="button" class="secondary" id="clients-download" ${can("export_clients") ? "" : "hidden"}>${t("excel_download")}</button>
    </div>
    ${can("edit_client") ? `<form id="client-update" class="grid">
    ${pickerMarkup("company", state.catalog.companies.map(c => [c.inn,c.name,c.inn]), {prefix:"client-"})}
    <label>${t("company")}<input name="company_name" required maxlength="500"></label>
    <label>${t("project")} (+)<input name="project" maxlength="500"></label>
    <button>${t("save_changes")}</button></form>` : ""}
    <p id="clients-feedback" class="hint" role="status"></p></div>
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
  const update = document.querySelector("#client-update");
  if (update) {
    bindProductPickers(update.querySelectorAll(".product-picker"));
    const fields = update.elements;
    fields.company.onchange = () => {
      fields.company_name.value = state.catalog.companies.find(c => c.inn === fields.company.value)?.name || "";
      fields.project.value = "";
    };
    update.onsubmit = event => {
      event.preventDefault();
      runExcelAction(async () => {
        await api("clients", {customer:{inn:fields.company.value, name:fields.company_name.value, project:fields.project.value}});
        return {key:"updated"};
      });
    };
  }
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
    if (excelFeedback && !demo) await load(false, true);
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
  const advanced = document.querySelector("#advanced-filters");
  const reset = document.querySelector("#reset-filters");
  advanced.ontoggle = () => { filtersExpanded = advanced.open; };
  for (const [name, value] of Object.entries(filters)) form.elements[name].value = value;
  const update = () => {
    filters = Object.fromEntries(new FormData(form));
    const query = filters.find_orders.trim().toLowerCase().split(/\s+/);
    let count = 0;
    const visible = [];
    const cards = app.querySelectorAll(".order-card");
    for (const [index, row] of orders.entries()) {
      const {data} = row;
      const text = [row.number, data.company, data.inn, data.manager, data.manager_zh, data.project, data.address, data.contact,
        data.phone, String(data.phone || "").replace(/\D/g, "")].join(" ").toLowerCase();
      const matches = (!filters.scope || row.mine) && query.every(word => text.includes(word)) &&
        (!filters.plant || String(row.plant) === filters.plant) &&
        (!filters.status || row.status === filters.status) &&
        (!filters.grade || data.grade === filters.grade) &&
        (!filters.method || data.method === filters.method) &&
        (!filters.delivery_from || row.delivery >= filters.delivery_from) &&
        (!filters.delivery_to || (row.delivery && row.delivery <= filters.delivery_to));
      cards[index].hidden = !matches;
      if (matches) {count++; visible.push(row);}
    }
    document.querySelector("#no-results").hidden = !orders.length || count > 0;
    document.querySelector("#order-count").textContent = `${t("order_count")} · ${count}`;
    for (const b of form.querySelectorAll("[data-scope]")) b.setAttribute("aria-pressed", b.dataset.scope === filters.scope);
    reset.hidden = !Object.values(filters).some(Boolean);
    overviewRows = visible;
    overviewController?.update(visible);
  };
  for (const b of form.querySelectorAll("[data-scope]")) b.onclick = () => {
    form.elements.scope.value = b.dataset.scope;
    update();
  };
  form.oninput = update;
  form.onchange = update;
  form.onsubmit = event => event.preventDefault();
  reset.onclick = () => {
    form.reset();
    form.elements.scope.value = "";
    update();
    form.elements.find_orders.focus();
  };
  update();
}

function setOverview(mode) {
  const selectedOrder = mode === overviewMode ? overviewController?.selectedOrder : undefined;
  overviewController?.dispose();
  overviewController = undefined;
  overviewMode = mode;
  const pane = document.querySelector("#overview-pane");
  if(!pane)return;
  const journal = mode === "journal";
  const dashboard=document.querySelector("#journal-view .dashboard");
  const summaryToggle=document.querySelector(".overview-summary-toggle");
  if(dashboard)dashboard.hidden=!journal;
  if(summaryToggle){
    summaryToggle.hidden=journal||!dashboard;
    summaryToggle.setAttribute("aria-expanded",String(journal));
    summaryToggle.textContent=t("overview_summary");
    summaryToggle.onclick=()=>{
      dashboard.hidden=!dashboard.hidden;
      summaryToggle.setAttribute("aria-expanded",String(!dashboard.hidden));
      summaryToggle.textContent=t(dashboard.hidden?"overview_summary":"overview_hide_summary");
      requestAnimationFrame(()=>overviewController?.resize());
    };
  }
  document.querySelector(".order-list").hidden = !journal;
  pane.hidden = journal;
  pane.replaceChildren();
  for(const b of document.querySelectorAll("[data-overview]")) b.setAttribute("aria-pressed",String(b.dataset.overview===mode));
  if(journal)return;
  const logistics = mode==="logistics";
  const views = logistics ? [["osm","overview_osm"],["roads","overview_yandex_route"]]
    : [["osm","overview_osm"],["scheme","overview_yandex"],["satellite","overview_satellite"]];
  const view = overviewMapViews[mode];
  pane.innerHTML = `<div class="overview-tools"><div class="overview-switch" role="group" aria-label="${t("overview_basemap")}">${views.map(([id,label])=>`<button class="secondary" type="button" data-map-view="${id}" aria-pressed="${id===view}">${t(label)}</button>`).join("")}</div><button class="secondary" type="button" data-fit-overview ${view==="roads"?"hidden":""}>${t("overview_fit")}</button></div>
    <p class="overview-count" aria-live="polite"></p>
    ${logistics?`<details class="overview-plants"><summary>${t("overview_plants")}</summary><div class="overview-plant-grid">${[1,2].map(n=>`<label>${t("plant")} №${n}<input data-plant-point="${n}" placeholder="41.3111, 69.2797" inputmode="text"></label>`).join("")}</div><p class="hint">${t(view==="roads"?"overview_yandex_routes_hint":"overview_plants_hint")}</p></details>`:""}
    ${view==="osm"?`<div class="overview-legend">${["accepted","pending","rejected","cancelled"].map(s=>`<span class="status ${s}">${t(s)}</span>`).join("")}</div>`:""}
    <div class="overview-grid"><div class="overview-map-wrap"><div class="overview-map" role="region" aria-label="${t("overview_objects")}"></div><p class="overview-map-status hint" role="status"></p></div>
    <div class="overview-side"><div class="overview-detail"></div><div class="overview-objects"></div></div></div>`;
  pane.querySelectorAll("[data-map-view]").forEach(button=>{
    button.onclick=()=>{
      if(button.dataset.mapView===view)return;
      overviewMapViews[mode]=button.dataset.mapView;
      setOverview(mode);
      pane.querySelector(`[data-map-view="${overviewMapViews[mode]}"]`)?.focus({preventScroll:true});
    };
  });
  overviewController=bindOverview(pane,{t,mode,view,selectedOrder,plantPoints:overviewPlants,locale:locales[Number(language.value)],onOpen(number){
    setOverview("journal");
    const card=Array.from(document.querySelectorAll("details[data-order]")).find(el=>el.dataset.order===number);
    if(card){card.open=true;card.scrollIntoView({block:"center",behavior:"smooth"});card.querySelector("summary")?.focus({preventScroll:true});}
  }});
  overviewController.update(overviewRows);
}

function populateEdit(row, setClientMode) {
  const form = document.querySelector("#order");
  const {data} = row;
  const contract = form.elements.contract;
  contract.value = data.contract || "no";
  contract.onchange();
  const catalogClient = state.catalog.companies.some(item => item.inn === data.inn);
  setClientMode(!catalogClient);
  if (catalogClient) {
    const company = form.querySelector('#lookup [name="company"]');
    company.value = data.inn;
    company.onchange();
    form.querySelector('#lookup [name="project"]').value = data.project || "";
  } else {
    for (const key of ["company", "inn", "project"]) {
      form.querySelector(`#manual-company [name="${key}"]`).value = data[key] ?? "";
    }
  }
  const skip = new Set(["company", "inn", "project", "contract", "special", "additive", "manager"]);
  for (const control of form.elements) {
    if (control.name && !skip.has(control.name)) control.value = data[control.name] ?? "";
  }
  form.elements.method.onchange();
  for (const key of ["special", "additive"]) {
    const values = [data[key]].flat();
    form.querySelectorAll(`[name="${key}"]`).forEach(control => { control.checked = values.includes(control.value); });
  }
}

function productPickerMarkup(key, multiple = false) {
  const values = state.catalog[key].map(value => [value, productLabel(key, value)]);
  return pickerMarkup(key, values, {multiple});
}

function pickerOptionsMarkup(values, multiple) {
  const choices = multiple ? values : [["", t("option_clear")], ...values];
  return choices.map(([value, name, hint]) => `<li><button type="button" class="product-option" data-value="${esc(value)}" aria-pressed="false"><span>${esc(name)}</span>${hint ? `<small>${esc(hint)}</small>` : ""}</button></li>`).join("");
}

function pickerMarkup(key, values, {multiple = false, custom = false, prefix = "product-"} = {}) {
  const id = prefix + key;
  const searchLabel = t(key === "company" ? "search" : "option_search");
  const controls = multiple
    ? values.map(([value]) => `<input type="checkbox" name="${key}" value="${esc(value)}">`).join("")
    : custom ? `<input type="hidden" name="${key}">`
    : `<select name="${key}">${option("")}${options(values)}</select>`;
  return `<div class="product-field">
    <span class="product-label" id="${id}-label">${t(key)}</span>
    <div hidden>${controls}</div>
    <details class="product-picker" data-product="${key}"${multiple ? " data-multiple" : ""}>
      <summary aria-labelledby="${id}-label ${id}-value" aria-controls="${id}-menu">
        <span class="product-value" id="${id}-value">—</span>
      </summary>
      <div class="product-menu" id="${id}-menu">
        <input type="search" class="product-search" autocomplete="off" maxlength="500" placeholder="${searchLabel}"
          aria-label="${searchLabel} · ${t(key)}" aria-controls="${id}-options">
        <ul class="product-options" id="${id}-options" aria-labelledby="${id}-label">
          ${pickerOptionsMarkup(values, multiple)}
        </ul>
        ${custom ? '<button type="button" class="product-option product-custom" hidden></button>' : ""}
        <p class="product-empty" role="status" hidden>${t("option_empty")}</p>
      </div>
    </details>
  </div>`;
}

function productPickers() {
  return document.querySelectorAll("#order .product-picker");
}

function updateProductPicker(picker) {
  const field = picker.closest(".product-field");
  const key = picker.dataset.product;
  const multiple = picker.hasAttribute("data-multiple");
  const control = field.querySelector(`[name="${key}"]`);
  const selected = multiple
    ? [...field.querySelectorAll("input:checked")].map(input => input.value)
    : [control.value];
  const summary = picker.querySelector(".product-value");
  const visible = selected.filter(Boolean).map(value => control.type === "select-one"
    ? control.selectedOptions[0].label : productLabel(key, value));
  summary.textContent = visible.length > 1 ? `${t("option_selected")} · ${visible.length}` : visible[0] || "—";
  summary.title = visible.join(", ");
  for (const button of picker.querySelectorAll("[data-value]")) {
    button.setAttribute("aria-pressed", String(selected.includes(button.dataset.value)));
  }
}

function bindProductPickers(pickers = productPickers()) {
  for (const picker of pickers) {
    const trigger = picker.querySelector("summary");
    const search = picker.querySelector(".product-search");
    const empty = picker.querySelector(".product-empty");
    const field = picker.closest(".product-field");
    const multiple = picker.hasAttribute("data-multiple");
    const custom = picker.querySelector(".product-custom");
    const key = picker.dataset.product;
    function filter() {
      const query = companySearchKey(search.value);
      const customValue = search.value.trim();
      let count = 0;
      let exact = false;
      for (const button of picker.querySelectorAll("[data-value]")) {
        const label = button.firstElementChild.textContent;
        const name = companySearchKey(label);
        const value = companySearchKey(button.dataset.value);
        const show = !query || Boolean(value && (name.includes(query) || value.includes(query)));
        exact ||= Boolean(value && label.toLocaleLowerCase() === customValue.toLocaleLowerCase());
        button.closest("li").hidden = !show;
        if (show) count++;
      }
      if (custom) {
        custom.hidden = !can("add_client") || !customValue || exact || field.closest("form").elements.contract.value === "yes";
        custom.textContent = `${t("use_project_name")} «${customValue}»`;
      }
      empty.hidden = count > 0 || (custom && !custom.hidden);
    }
    trigger.onclick = event => {
      event.preventDefault();
      const open = !picker.open;
      for (const other of pickers) other.open = false;
      if (!open) return;
      search.value = "";
      filter();
      picker.open = true;
      if (event.detail === 0 || !matchMedia("(pointer: coarse)").matches) {
        search.focus({preventScroll: true});
      }
      picker.querySelector(".product-menu").scrollIntoView({block: "nearest", inline: "nearest"});
    };
    search.oninput = filter;
    picker.onfocusout = event => {
      if (event.relatedTarget && !picker.contains(event.relatedTarget)) picker.open = false;
    };
    picker.onkeydown = event => {
      if (!picker.open || event.isComposing) return;
      if (event.key === "Escape") {
        picker.open = false;
        trigger.focus({preventScroll: true});
        event.preventDefault();
        return;
      }
      const available = [...picker.querySelectorAll(".product-option")].filter(button => !button.closest("[hidden]"));
      if (event.key === "Enter" && event.target === search) {
        available[0]?.click();
        event.preventDefault();
      } else if (event.key === "ArrowDown" || event.key === "ArrowUp") {
        const current = available.indexOf(event.target);
        const next = event.key === "ArrowDown" ? available[current + 1] : available[current - 1] || search;
        next?.focus();
        event.preventDefault();
      }
    };
    picker.querySelector(".product-menu").onclick = event => {
      const choice = event.target.closest(".product-option");
      if (!choice) return;
      if (multiple) {
        const control = [...field.querySelectorAll("input[type=checkbox]")].find(input => input.value === choice.dataset.value);
        control.checked = !control.checked;
      } else {
        const control = field.querySelector(`[name="${key}"]`);
        const value = choice === custom ? search.value.trim() : choice.dataset.value;
        if (control.value !== value) {
          control.value = value;
          control.onchange?.();
        }
        trigger.removeAttribute("aria-invalid");
        picker.open = false;
        trigger.focus({preventScroll: true});
      }
      updateProductPicker(picker);
    };
  }
}

document.addEventListener("click", event => {
  const picker = document.querySelector("#order .product-picker[open]");
  if (picker && !picker.contains(event.target)) picker.open = false;
});

function formMarkup() {
  const {catalog, today, user} = state;
  return `<section id="new-order"><button type="button" class="back-link" data-view="journal"><span aria-hidden="true">←</span> ${t("back_to_orders")}</button>
    <div class="page-heading"><h1 tabindex="-1">${t(editingOrder ? "editing" : "create")}</h1>${editingOrder ? `<span class="record-count">${esc(editingOrder.number)}</span>` : ""}</div>
    <form id="order"${demo ? " novalidate" : ""}>
    <fieldset class="form-block"><legend>${t("client_block")}</legend>
    <div class="grid">${select("plant", [1,2].filter(p => can("see"+p)).map(p=>[p,p]))}${select("contract", ["no","yes"])}
    ${field("request_date","date",`required value="${today}"`)}${field("delivery","date",`required min="${today}"`)}
    ${field("manager","text",`disabled value="${esc(editingOrder?.data.manager || profileName(user))}"`)}</div>
    <fieldset id="lookup" class="grid" hidden disabled>
    ${pickerMarkup("company", catalog.companies.map(item => [item.inn, item.name, item.inn]))}
    ${field("inn","text","readonly")}${pickerMarkup("project", [], {custom: true})}<small id="lookup-feedback" role="status"></small></fieldset>
    <fieldset id="manual-company" class="grid">${field("company")}${field("inn","text",'required inputmode="numeric" maxlength="14" pattern="(?:[0-9]{9}|[0-9]{14})"')}${field("project")}<small>${t("save_client")}</small></fieldset>
    <p id="contract-hint" class="hint" hidden>${t("catalog_hint")}</p><p><button type="button" id="client-mode">${t("pick_client")}</button></p></fieldset>
    <fieldset class="form-block"><legend>${t("concrete_block")}</legend>
    <div class="product-grid">${productPickerMarkup("grade")}${productPickerMarkup("additive", true)}${productPickerMarkup("special", true)}</div>
    <div class="grid">
    ${field("volume","number",'required min="0.001" step="any"')}${select("method",["manual","pump"])}
    ${field("pour_location")}${field("slump")}</div>
    <fieldset id="pump" class="grid" hidden disabled>${select("boom",catalog.boom)}${select("pump_provider",["client","plant"])}${field("pump_time","time")}</fieldset></fieldset>
    <fieldset class="form-block"><legend>${t("delivery_block")}</legend>
    <div class="grid">${field("address")}${field("first_truck","time")}${field("interval","number",'required min="1"')}
    ${field("distance_km","text",'required inputmode="decimal" pattern="[0-9]+([.,][0-9]+)?" placeholder="17"')}
    ${field("contact")}${field("phone","tel")}
    <div class="location-field">
      <strong>${t("location")}</strong><span class="hint location-summary" aria-live="polite"></span>
      <div class="location-actions"><button type="button" class="secondary" data-location-open></button>
        <button type="button" class="secondary" data-location-remove hidden>${t("location_remove")}</button></div>
      <input type="hidden" name="lat"><input type="hidden" name="lon"><input type="hidden" name="map_url">
      <dialog class="location-dialog" aria-labelledby="location-title">
        <h2 id="location-title" tabindex="-1" autofocus>${t("location")}</h2>
        <div class="location-search">
          <label for="location-query">${t("address")}</label>
          <div class="location-search-controls">
            <input type="search" id="location-query" maxlength="240" autocomplete="off" enterkeyhint="search"
              placeholder="${t("location_search_input")}" aria-controls="location-results">
            <button type="button" class="secondary" data-location-search>${t("location_search")}</button>
          </div>
          <p class="hint location-search-status" role="status"></p>
          <ul id="location-results" class="location-results" aria-label="${t("location_search_results")}" hidden></ul>
        </div>
        <p class="hint location-message" role="status"></p>
        <div class="location-map" aria-label="${t("location")}" role="region"></div>
        <div class="location-actions">
          <button type="button" class="secondary" data-location-device>${t("location_device")}</button>
          <button type="button" class="secondary" data-location-center disabled>${t("location_center")}</button>
        </div>
        <div class="location-actions location-footer">
          <button type="button" class="secondary" data-location-close>${t("cancel")}</button>
          <button type="button" data-location-confirm disabled>${t("location_confirm")}</button>
        </div>
      </dialog>
    </div>
    <label>${t("notes")}<textarea name="notes" maxlength="2000"></textarea></label></div>
    </fieldset>
    <p id="order-feedback" class="hint" role="status"></p><div class="form-actions order-submit"><button type="submit" ${submitting ? "disabled" : ""}>${t(editingOrder ? "save_changes" : "save")}</button>${editingOrder ? `<button type="button" id="cancel-edit" class="secondary">${t("cancel")}</button>` : ""}</div></form></section>`;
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
  const refreshLocation = bindLocation(form, t);
  if (editingOrder && !demo) {
    form.elements.plant.disabled = true;
    form.elements.request_date.readOnly = true;
  }
  if (demo) for (const control of form.querySelectorAll("[required]")) control.required = false;
  const cancelEdit = form.querySelector("#cancel-edit");
  if (cancelEdit) cancelEdit.onclick = () => {
    if (submitting) return;
    const number = editingOrder.number;
    editingOrder = undefined;
    pendingOrderId = undefined;
    workspaceView = "journal";
    render();
    app.querySelector(`[data-edit="${CSS.escape(number)}"]`)?.focus();
  };
  form.elements.contract.value = "no";
  const lookup = document.querySelector("#lookup");
  const manual = document.querySelector("#manual-company");
  const pump = document.querySelector("#pump");
  bindProductPickers();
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
  const companyPicker = lookup.querySelector('[data-product="company"]');
  const projectPicker = lookup.querySelector('[data-product="project"]');
  const projectOptions = projectPicker.querySelector(".product-options");
  const lookupFeedback = document.querySelector("#lookup-feedback");
  const companies = state.catalog.companies;
  function setClientMode(manualEntry, focus = false) {
    const withContract = contract.value === "yes";
    const adding = manualEntry && !withContract && can("add_client");
    if (adding) companyPicker.open = projectPicker.open = false;
    toggle(lookup, !adding);
    toggle(manual, adding);
    document.querySelector("#contract-hint").hidden = !withContract;
    clientMode.hidden = withContract || !can("add_client");
    clientMode.textContent = t(adding ? "pick_client" : "add_client");
    if (focus) (adding ? manual.querySelector("input") : companyPicker.querySelector("summary")).focus();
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
    projectOptions.innerHTML = pickerOptionsMarkup(projects.map(name => [name, name]), false);
    if (!projects.includes(project.value)) project.value = projects.length === 1 ? projects[0] : "";
    projectPicker.querySelector("summary").removeAttribute("aria-invalid");
    updateProductPicker(projectPicker);
    lookupFeedback.textContent = selected && !projects.length && contract.value === "yes" ? t("no_projects") : "";
  };
  setClientMode(!companies.length);
  form.onsubmit = async event => {
    event.preventDefault();
    if (submitting || form.querySelector(".location-dialog").open) return;
    const values = new FormData(form);
    const data = Object.fromEntries(values);
    if (manual.hidden) {
      const selected = companies.find(item => item.inn === data.inn);
      data.company = selected?.name || "";
      if (!demo) {
        const invalid = !selected ? "company" :
          !data.project || (data.contract === "yes" && !selected.projects.includes(data.project)) ? "project" : "";
        if (invalid) {
          const trigger = lookup.querySelector(`[data-product="${invalid}"] summary`);
          trigger.setAttribute("aria-invalid", "true");
          trigger.focus();
          return fail({status: 400, message: invalid}, document.querySelector("#order-feedback"));
        }
      }
    }
    data.additive = values.getAll("additive").filter(Boolean);
    data.special = values.getAll("special").filter(Boolean);
    if (!demo && !data.grade) {
      const grade = form.querySelector('[data-product="grade"] summary');
      grade.setAttribute("aria-invalid", "true");
      grade.focus();
      return fail({status: 400, message: "grade"}, document.querySelector("#order-feedback"));
    }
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
      if (editing) {
        data.number = editing.number;
        if (!demo) { data.plant = editing.plant; data.version = editing.version; }
      }
      const {number} = await api(editing ? "edit" : "orders", data);
      pendingOrderId = undefined;
      editingOrder = undefined;
      workspaceView = "journal";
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
  return {setClientMode, refreshLocation};
}
function syncLabel(failed = false) {
  const label = document.getElementById("sync-time");
  if (label) label.textContent = failed ? t("offline") : t("synced") + " " + lastSync.toLocaleTimeString(locales[Number(language.value)]);
}

let syncing = false;
function idleJournal() {
  return state && !demo && !document.hidden && workspaceView === "journal" &&
    !authBusy && !submitting && !excelBusy && !app.querySelector("[data-status]:disabled");
}
async function refreshJournal() {
  if (syncing || !idleJournal()) return;
  const request = stateRequest;
  syncing = true;
  try {
    const result = await api("state");
    if (request !== stateRequest || !idleJournal()) return;
    lastSync = new Date();
    if (JSON.stringify(result) !== JSON.stringify(state)) {
      const focus = document.activeElement;
      const control = focus?.closest("#order-filters") && focus.name;
      const pos = control && focus.selectionStart;
      const scroller = document.querySelector("main");
      const top = scroller.scrollTop;
      state = result;
      render(true);
      scroller.scrollTop = top;
      if (control) {
        const field = document.querySelector("#order-filters").elements[control];
        field?.focus({preventScroll:true});
        if (pos != null) field?.setSelectionRange(pos, pos);
      }
    }
    syncLabel();
  } catch (error) {
    if (request !== stateRequest || !idleJournal()) return;
    if (error.status === 401) await load();
    else syncLabel(true);
  } finally {
    syncing = false;
  }
}
setInterval(refreshJournal, 10000);
document.addEventListener("visibilitychange", refreshJournal);
window.addEventListener("focus", refreshJournal);
window.Telegram?.WebApp?.onEvent?.("activated", refreshJournal);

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
app.innerHTML = `<p class="loading" role="status">${t("loading_workspace")}</p>`;
if(mapPreview && !sessionStorage.getItem("sinoma-map-preview-started")){
  sessionStorage.setItem("sinoma-map-preview-started","1");
  demoApi("login",{invite:"manager1"}).then(()=>load(true)).catch(()=>load(true));
}else load(true);
