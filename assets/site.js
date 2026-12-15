(function () {
  "use strict";
  var C = window.MB_CONFIG || {};
  var LANG = document.body.getAttribute("data-lang") || "en";
  var PFX = { en: "", ru: "/ru", uk: "/ua" }[LANG] || "";
  var T = {
    en: { added: "Added to your quote", view: "View quote", removed: "Removed from your quote", inQuote: "In your quote ✓",
      required: "Please fill in this field.", email: "Please enter a valid email.", choose: "Choose at least one product or kit.",
      consent: "Please accept to send the request.", fix: "Please check the highlighted fields.",
      notConnected: "The form is not connected yet. Please write to us directly for now.",
      failed: "Something went wrong. Please try again or contact us directly.", sending: "Sending…" },
    ru: { added: "Добавлено в запрос", view: "Открыть запрос", removed: "Удалено из запроса", inQuote: "В запросе ✓",
      required: "Заполните это поле.", email: "Укажите корректный email.", choose: "Выберите хотя бы один товар или набор.",
      consent: "Подтвердите согласие, чтобы отправить запрос.", fix: "Проверьте выделенные поля.",
      notConnected: "Форма ещё не подключена. Пока напишите нам напрямую.",
      failed: "Что-то пошло не так. Попробуйте ещё раз или напишите нам напрямую.", sending: "Отправляем…" },
    uk: { added: "Додано в запит", view: "Відкрити запит", removed: "Видалено із запиту", inQuote: "У запиті ✓",
      required: "Заповніть це поле.", email: "Вкажіть коректний email.", choose: "Оберіть хоча б один товар або набір.",
      consent: "Підтвердьте згоду, щоб надіслати запит.", fix: "Перевірте виділені поля.",
      notConnected: "Форма ще не підключена. Поки що напишіть нам напряму.",
      failed: "Щось пішло не так. Спробуйте ще раз або напишіть нам напряму.", sending: "Надсилаємо…" }
  }[LANG];

  function get(k) { try { return localStorage.getItem(k); } catch (e) { return null; } }
  function set(k, v) { try { localStorage.setItem(k, v); } catch (e) {} }
  function del(k) { try { localStorage.removeItem(k); } catch (e) {} }
  var reduce = window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)").matches;

  /* ---------- page transition ---------- */
  var wipe = null; /* page wipe removed: links open instantly */
  document.addEventListener("click", function (e) {
    var a = e.target.closest && e.target.closest("a[href]");
    if (!a || !wipe || reduce || e.defaultPrevented || e.metaKey || e.ctrlKey || e.shiftKey || a.target) return;
    var u = new URL(a.href, location.href);
    if (u.origin !== location.origin || u.hash && u.pathname === location.pathname || /\.(pdf|png|jpg|zip)$/i.test(u.pathname)) return;
    e.preventDefault();
    wipe.classList.add("in");
    setTimeout(function () { location.href = a.href; }, 420);
  });
  window.addEventListener("pageshow", function (e) { if (e.persisted && wipe) wipe.classList.remove("in"); });

  /* ---------- menu, header, progress, parallax ---------- */
  var btn = document.querySelector(".menu-btn"), nav = document.getElementById("main-nav");
  function setMenu(o) { nav.classList.toggle("open", o); btn.setAttribute("aria-expanded", o ? "true" : "false"); document.body.classList.toggle("menu-open", o); }
  if (btn && nav) {
    btn.addEventListener("click", function () { setMenu(!nav.classList.contains("open")); });
    document.addEventListener("keydown", function (e) { if (e.key === "Escape") { setMenu(false); closeChat(); } });
  }
  var header = document.querySelector("header.site"), mcta = document.querySelector(".mcta");
  var bar = document.createElement("div"); bar.className = "scroll-progress"; document.body.appendChild(bar);
  var floaters = []; /* scroll parallax removed */
  var ticking = false;
  function onScroll() {
    var y = window.scrollY, h = document.documentElement.scrollHeight - window.innerHeight;
    bar.style.setProperty("--p", h > 0 ? (y / h).toFixed(4) : 0);
    if (header) header.classList.toggle("shrink", y > 40);
    if (mcta) mcta.classList.toggle("show", y > 380);
    if (!reduce && y < 1200) floaters.forEach(function (f, i) { f.style.setProperty("--py", (-y * (0.12 + (i % 4) * 0.07)).toFixed(1) + "px"); });
    ticking = false;
  }
  window.addEventListener("scroll", function () { if (!ticking) { ticking = true; requestAnimationFrame(onScroll); } }, { passive: true });
  onScroll();

  /* ---------- reveal ---------- */
  var rev = [].slice.call(document.querySelectorAll(".reveal"));
  if ("IntersectionObserver" in window && !reduce) {
    var io = new IntersectionObserver(function (es) {
      es.forEach(function (e) { if (e.isIntersecting) { e.target.classList.add("in"); io.unobserve(e.target); } });
    }, { rootMargin: "0px 0px -6% 0px" });
    rev.forEach(function (el) { io.observe(el); });
  } else rev.forEach(function (el) { el.classList.add("in"); });

  /* ---------- carousels ---------- */
  document.querySelectorAll("[data-carousel]").forEach(function (c) {
    var tr = c.querySelector(".track"), prev = c.querySelector("[data-prev]"), next = c.querySelector("[data-next]");
    function step() { var s = tr.querySelector(".slide"); return s ? s.getBoundingClientRect().width + 22 : 300; }
    function upd() { if (!prev) return; prev.disabled = tr.scrollLeft < 8; next.disabled = tr.scrollLeft + tr.clientWidth >= tr.scrollWidth - 8; }
    if (prev) prev.addEventListener("click", function () { tr.scrollBy({ left: -step(), behavior: "smooth" }); });
    if (next) next.addEventListener("click", function () { tr.scrollBy({ left: step(), behavior: "smooth" }); });
    tr.addEventListener("scroll", upd, { passive: true }); window.addEventListener("resize", upd); upd();
    var down = false, sx = 0, sl = 0, moved = false;
    tr.addEventListener("pointerdown", function (e) { if (e.pointerType !== "mouse" || e.target.closest("button")) return; down = true; moved = false; sx = e.clientX; sl = tr.scrollLeft; });
    window.addEventListener("pointermove", function (e) { if (!down) return; var dx = e.clientX - sx; if (Math.abs(dx) > 4) { moved = true; tr.classList.add("drag"); } tr.scrollLeft = sl - dx; });
    window.addEventListener("pointerup", function () { if (!down) return; down = false; tr.classList.remove("drag"); if (moved) { var w = step(); tr.scrollTo({ left: Math.round(tr.scrollLeft / w) * w, behavior: "smooth" }); } });
    tr.addEventListener("keydown", function (e) { if (e.key === "ArrowRight") next && next.click(); if (e.key === "ArrowLeft") prev && prev.click(); });
    tr.tabIndex = 0;
  });

  /* ---------- toast ---------- */
  var toast = document.createElement("div"); toast.className = "toast"; toast.setAttribute("role", "status"); document.body.appendChild(toast);
  var tt;
  function showToast(html) { toast.innerHTML = html; toast.classList.add("show"); clearTimeout(tt); tt = setTimeout(function () { toast.classList.remove("show"); }, 3200); }

  /* ---------- quote list ---------- */
  var KEY = "mb_quote";
  function list() { try { return JSON.parse(get(KEY) || "[]"); } catch (e) { return []; } }
  function save(l) { set(KEY, JSON.stringify(l)); paint(); }
  var quoteHref = (document.querySelector("a[data-quote-link]") || {}).href || PFX + "/quote/";
  function paint() {
    var l = list();
    document.querySelectorAll(".qcount").forEach(function (b) { b.textContent = l.length; b.hidden = !l.length; });
    document.querySelectorAll("[data-add]").forEach(function (b) {
      if (!b.hasAttribute("data-off")) b.setAttribute("data-off", b.textContent);
      var on = l.indexOf(b.getAttribute("data-add")) > -1;
      b.classList.toggle("added", on); b.textContent = on ? T.inQuote : b.getAttribute("data-off");
      b.setAttribute("aria-pressed", on ? "true" : "false");
    });
  }
  document.addEventListener("click", function (e) {
    var b = e.target.closest && e.target.closest("[data-add]"); if (!b) return;
    e.preventDefault();
    var id = b.getAttribute("data-add"), l = list(), i = l.indexOf(id);
    if (i > -1) { l.splice(i, 1); save(l); showToast(T.removed); }
    else { l.push(id); save(l); showToast(T.added + ' · <a href="' + quoteHref + '">' + T.view + " →</a>"); track("add_to_quote", { item: id }); }
  });
  paint();

  /* ---------- consent + tracking ---------- */
  var CK = "mb_consent", hasTracking = !!(C.ga4Id || C.googleAdsId || C.metaPixelId), loaded = false;
  function loadScript(src) { var s = document.createElement("script"); s.async = true; s.src = src; document.head.appendChild(s); }
  function loadTracking() {
    if (loaded || !hasTracking) return; loaded = true;
    if (C.ga4Id || C.googleAdsId) {
      window.dataLayer = window.dataLayer || [];
      window.gtag = function () { window.dataLayer.push(arguments); };
      gtag("consent", "default", { ad_storage: "granted", analytics_storage: "granted", ad_user_data: "granted", ad_personalization: "granted" });
      gtag("js", new Date());
      loadScript("https://www.googletagmanager.com/gtag/js?id=" + (C.ga4Id || C.googleAdsId));
      if (C.ga4Id) gtag("config", C.ga4Id);
      if (C.googleAdsId) gtag("config", C.googleAdsId);
    }
    if (C.metaPixelId) {
      !function (f, b, e, v, n, t, s) { if (f.fbq) return; n = f.fbq = function () { n.callMethod ? n.callMethod.apply(n, arguments) : n.queue.push(arguments); }; if (!f._fbq) f._fbq = n; n.push = n; n.loaded = !0; n.version = "2.0"; n.queue = []; t = b.createElement(e); t.async = !0; t.src = v; s = b.getElementsByTagName(e)[0]; s.parentNode.insertBefore(t, s); }(window, document, "script", "https://connect.facebook.net/en_US/fbevents.js");
      fbq("init", C.metaPixelId); fbq("track", "PageView");
    }
  }
  function track(name, params) {
    if (!loaded) return;
    if (window.gtag) gtag("event", name, params || {});
    if (name === "generate_lead") {
      if (window.gtag && C.googleAdsId && C.googleAdsLeadLabel) gtag("event", "conversion", { send_to: C.googleAdsId + "/" + C.googleAdsLeadLabel });
      if (window.fbq) fbq("track", "Lead");
    }
  }
  var banner = document.getElementById("cookie");
  function decide(v) { set(CK, v); if (banner) banner.classList.remove("show"); if (v === "granted") loadTracking(); }
  function showBanner() { banner.hidden = false; requestAnimationFrame(function () { banner.classList.add("show"); }); }
  if (banner && hasTracking) {
    banner.querySelector("[data-accept]").addEventListener("click", function () { decide("granted"); });
    banner.querySelector("[data-decline]").addEventListener("click", function () { decide("denied"); });
    var c = get(CK);
    if (c === "granted") loadTracking(); else if (!c) setTimeout(showBanner, 1200);
  }
  document.querySelectorAll("[data-cookie-settings]").forEach(function (b) {
    if (!hasTracking) { b.hidden = true; return; }
    b.addEventListener("click", function () { del(CK); showBanner(); });
  });

  /* ---------- assistant chat ---------- */
  function navHref(part, fb) { var l = document.querySelector('nav.main a[href*="' + part + '"], footer a[href*="' + part + '"]'); return l ? l.getAttribute("href") : fb; }
  var Q = navHref("quote", PFX + "/quote/"), PR = navHref("products", PFX + "/products/"), KI = navHref("corporate-gifts", PFX + "/corporate-gifts/");
  var EM = C.email || "hello@example.com", ML = '<a href="mailto:' + EM + '">' + EM + '</a>';
  var KB = {
    en: { hello: "Hi! I can answer quick questions about prices, minimum orders, delivery and design. What would you like to know?",
      chips: ["Prices", "Minimum order", "Delivery time", "Design help", "Gift kits", "Talk to a person"],
      fallback: 'I don\'t have an answer to that one. Please email us at ' + ML + ' and the team will reply within 24 hours. You can also <a href="' + Q + '">send a request</a> here.',
      topics: [
        [["price", "cost", "how much", "€", "eur", "cheap", "budget"], 'Prices depend on the product, quantity and logo method. <a href="' + Q + '">Send a request</a> and you get an exact price and a free mockup within 24 hours.'],
        [["minimum", "min", "moq", "how many", "small order", "quantity"], 'Minimums depend on the product: from 25 embroidered caps, 50 towels or pins, 100 wristbands. Each product shows its minimum on the <a href="' + PR + '">products page</a>.'],
        [["deliver", "shipping", "ship", "how long", "time", "when", "weeks", "days", "fast", "urgent"], "Up to 3 weeks after you approve the order. It ships directly from the factory in China to your address anywhere in the world."],
        [["design", "logo", "mockup", "file", "artwork", "vector"], "We prepare a free mockup before production. A vector logo (AI, SVG, PDF) is best, but a good PNG works too. No logo file? We help with the design."],
        [["kit", "gift", "box", "set", "christmas", "welcome"], 'We put together gift kits: corporate gift sets, promo packs and welcome kits. Every item can be swapped. <a href="' + KI + '">See the kits</a>.'],
        [["custom", "vat", "tax", "import"], "Shipping, customs and import are handled by us and included in your quote."],
        [["country", "europe", "world", "where", "international", "usa", "uk", "spain", "germany", "poland", "cyprus", "greece", "italy", "france", "uae"], "We deliver to businesses anywhere in the world."],
        [["person", "human", "manager", "contact", "call", "phone", "email", "talk"], 'Email the team at ' + ML + ' or use the <a href="' + Q + '">quote form</a>. We reply within 24 hours.'],
        [["product", "what do you", "catalog", "cap", "cup", "towel", "tote", "pin", "keyring", "lanyard"], 'Caps, cups, tote bags, towels, pins, keyrings, lanyards, wristbands and more. See all on the <a href="' + PR + '">products page</a>, or ask us about anything else.']
      ] },
    ru: { hello: "Привет! Отвечу на быстрые вопросы о ценах, минимальном заказе, доставке и дизайне. Что вас интересует?",
      chips: ["Цены", "Минимальный заказ", "Сроки доставки", "Помощь с дизайном", "Наборы", "Связаться с менеджером"],
      fallback: 'На этот вопрос у меня нет ответа. Напишите нам на ' + ML + ', и команда ответит в течение 24 часов. Или <a href="' + Q + '">оставьте запрос</a> на сайте.',
      topics: [
        [["цен", "стоим", "сколько стоит", "€", "евро", "дешев", "бюджет", "прайс"], 'Цена зависит от товара, тиража и способа нанесения. <a href="' + Q + '">Оставьте запрос</a> и получите точную цену и бесплатный макет в течение 24 часов.'],
        [["миним", "тираж", "сколько штук", "мало", "количеств"], 'Минимум зависит от товара: от 25 кепок, 50 полотенец или значков, 100 браслетов. Он указан у каждого товара на <a href="' + PR + '">странице товаров</a>.'],
        [["достав", "срок", "сколько ждать", "когда", "недел", "дней", "быстр", "срочн"], "До 3 недель после утверждения заказа. Товар едет напрямую с фабрики в Китае на ваш адрес в любой стране мира."],
        [["дизайн", "логотип", "лого", "макет", "файл", "вектор"], "Перед производством мы делаем бесплатный макет. Лучше логотип в векторе (AI, SVG, PDF), но подойдёт и хороший PNG. Нет файла? Поможем с дизайном."],
        [["набор", "подар", "бокс", "коробк", "новый год", "рождеств", "welcome"], 'Собираем подарочные наборы: корпоративные, промо и welcome. Любой товар можно заменить. <a href="' + KI + '">Посмотреть наборы</a>.'],
        [["тамож", "ндс", "налог", "импорт"], "Доставку, таможню и импорт берём на себя, всё включено в предложение."],
        [["стран", "европ", "мир", "сша", "англ", "оаэ", "куда", "испан", "герман", "польш", "кипр", "грец", "итал", "франц"], "Доставляем компаниям в любую страну мира."],
        [["менеджер", "человек", "связ", "звон", "телефон", "почт", "email"], 'Напишите команде на ' + ML + ' или через <a href="' + Q + '">форму запроса</a>. Ответим в течение 24 часов.'],
        [["товар", "что вы", "каталог", "кепк", "стакан", "полотен", "шоппер", "значк", "брелок", "ланъярд"], 'Кепки, стаканы, шопперы, полотенца, значки, брелоки, ланъярды, браслеты и другое. Всё на <a href="' + PR + '">странице товаров</a>, или спросите о чём-то ещё.']
      ] },
    uk: { hello: "Привіт! Відповім на швидкі питання про ціни, мінімальне замовлення, доставку й дизайн. Що вас цікавить?",
      chips: ["Ціни", "Мінімальне замовлення", "Терміни доставки", "Допомога з дизайном", "Набори", "Звʼязатися з менеджером"],
      fallback: 'На це питання в мене немає відповіді. Напишіть нам на ' + ML + ', і команда відповість протягом 24 годин. Або <a href="' + Q + '">залиште запит</a> на сайті.',
      topics: [
        [["цін", "варт", "скільки кошт", "€", "євро", "дешев", "бюджет", "прайс"], 'Ціна залежить від товару, тиражу та способу нанесення. <a href="' + Q + '">Залиште запит</a> і отримайте точну ціну й безкоштовний макет протягом 24 годин.'],
        [["мінім", "тираж", "скільки штук", "мало", "кількіст"], 'Мінімум залежить від товару: від 25 кепок, 50 рушників чи значків, 100 браслетів. Його вказано біля кожного товару на <a href="' + PR + '">сторінці товарів</a>.'],
        [["достав", "термін", "скільки чекати", "коли", "тиж", "днів", "швидк", "терміново"], "До 3 тижнів після затвердження замовлення. Товар їде напряму з фабрики в Китаї на вашу адресу в будь-якій країні світу."],
        [["дизайн", "логотип", "лого", "макет", "файл", "вектор"], "Перед виробництвом ми робимо безкоштовний макет. Найкраще логотип у векторі (AI, SVG, PDF), але підійде й гарний PNG. Немає файлу? Допоможемо з дизайном."],
        [["набір", "набор", "подар", "бокс", "коробк", "новий рік", "різдв", "welcome"], 'Збираємо подарункові набори: корпоративні, промо й welcome. Будь-який товар можна замінити. <a href="' + KI + '">Переглянути набори</a>.'],
        [["мит", "пдв", "податк", "імпорт"], "Доставку, митницю й імпорт беремо на себе, усе включено в пропозицію."],
        [["країн", "європ", "світ", "сша", "англ", "оае", "куди", "іспан", "німеч", "польщ", "кіпр", "грец", "італ", "франц"], "Доставляємо компаніям у будь-яку країну світу."],
        [["менеджер", "людин", "звʼяз", "зв'яз", "дзвін", "телефон", "пошт", "email"], 'Напишіть команді на ' + ML + ' або через <a href="' + Q + '">форму запиту</a>. Відповімо протягом 24 годин.'],
        [["товар", "що ви", "каталог", "кепк", "стакан", "рушник", "шопер", "значк", "брелок", "ланʼярд"], 'Кепки, стакани, шопери, рушники, значки, брелоки, ланʼярди, браслети та інше. Усе на <a href="' + PR + '">сторінці товарів</a>, або запитайте про щось інше.']
      ] }
  }[LANG];
  var CHIP_TOPIC = [0, 1, 2, 3, 4, 7];
  var chat = document.getElementById("chat"), fab = document.querySelector(".chat-fab");
  var log = chat && chat.querySelector(".chat-log"), chips = chat && chat.querySelector(".chat-chips"), started = false;
  function add(who, html) { var d = document.createElement("div"); d.className = "msg " + who; if (who === "me") d.textContent = html; else d.innerHTML = html; log.appendChild(d); log.scrollTop = log.scrollHeight; return d; }
  function answer(text, topic) {
    var q = text.toLowerCase(), best = topic != null ? KB.topics[topic][1] : null;
    if (best == null) for (var i = 0; i < KB.topics.length && best == null; i++) for (var j = 0; j < KB.topics[i][0].length; j++) if (q.indexOf(KB.topics[i][0][j]) > -1) { best = KB.topics[i][1]; break; }
    var t = add("bot typing", "…");
    setTimeout(function () { t.classList.remove("typing"); t.innerHTML = best || KB.fallback; log.scrollTop = log.scrollHeight; }, 550);
    track("chat_question", {});
  }
  function openChat() {
    if (!chat) return;
    chat.hidden = false; requestAnimationFrame(function () { chat.classList.add("open"); });
    document.body.classList.add("chat-on"); fab.setAttribute("aria-expanded", "true");
    if (!started) {
      started = true; add("bot", KB.hello);
      KB.chips.forEach(function (c, i) { var b = document.createElement("button"); b.type = "button"; b.className = "chip-q"; b.textContent = c;
        b.addEventListener("click", function () { add("me", c); answer(c, CHIP_TOPIC[i]); }); chips.appendChild(b); });
    }
    setTimeout(function () { var inp = chat.querySelector("input"); if (inp && window.innerWidth > 620) inp.focus(); }, 300);
  }
  function closeChat() { if (!chat || !chat.classList.contains("open")) return; chat.classList.remove("open"); document.body.classList.remove("chat-on"); fab.setAttribute("aria-expanded", "false"); }
  if (chat) {
    fab.addEventListener("click", openChat);
    chat.querySelector(".chat-x").addEventListener("click", closeChat);
    chat.querySelector(".chat-form").addEventListener("submit", function (e) {
      e.preventDefault(); var inp = e.target.q, v = inp.value.trim(); if (!v) return; inp.value = ""; add("me", v); answer(v);
    });
  }

  /* ---------- quote form ---------- */
  var form = document.getElementById("quote-form");
  if (!form) return;
  var params = new URLSearchParams(location.search), pre = list();
  (params.get("items") || "").split(",").forEach(function (x) { if (x && pre.indexOf(x) < 0) pre.push(x); });
  pre.forEach(function (id) { var cb = form.querySelector('input[name="items"][value="' + id + '"]'); if (cb) cb.checked = true; });
  form.querySelectorAll('input[name="items"]').forEach(function (cb) {
    cb.addEventListener("change", function () { var l = list(), i = l.indexOf(cb.value); if (cb.checked && i < 0) l.push(cb.value); if (!cb.checked && i > -1) l.splice(i, 1); save(l); });
  });
  var other = form.querySelector('input[name="items"][value="other"]'), otherTxt = form.querySelector('[name="other"]');
  function syncOther() { if (otherTxt) otherTxt.closest(".field-other").hidden = !(other && other.checked); }
  if (other) other.addEventListener("change", syncOther); syncOther();
  function err(el, msg) { var f = el.closest(".field"); if (!f) return; var p = f.querySelector(".err"); if (!p) { p = document.createElement("p"); p.className = "err"; f.appendChild(p); } p.textContent = msg; el.setAttribute("aria-invalid", "true"); }
  function clear() { form.querySelectorAll(".err").forEach(function (e) { e.remove(); }); form.querySelectorAll("[aria-invalid]").forEach(function (e) { e.removeAttribute("aria-invalid"); }); var fe = form.querySelector(".form-err"); if (fe) fe.remove(); }
  function formErr(msg) { var d = document.createElement("div"); d.className = "form-err"; d.setAttribute("role", "alert"); d.textContent = msg; form.prepend(d); d.scrollIntoView({ behavior: "smooth", block: "center" }); }
  form.addEventListener("submit", function (e) {
    e.preventDefault(); clear();
    var ok = true, first = null;
    form.querySelectorAll("[data-required]").forEach(function (el) {
      var v = (el.value || "").trim();
      if (!v) { err(el, T.required); ok = false; first = first || el; }
      else if (el.type === "email" && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(v)) { err(el, T.email); ok = false; first = first || el; }
    });
    var checked = [].slice.call(form.querySelectorAll('input[name="items"]:checked'));
    if (!checked.length) { var fi = form.querySelector('input[name="items"]'); err(fi, T.choose); ok = false; first = first || fi; }
    var consent = form.querySelector('[name="consent"]');
    if (!consent.checked) { err(consent, T.consent); ok = false; first = first || consent; }
    if (!ok) { formErr(T.fix); if (first && first.focus) first.focus({ preventScroll: true }); return; }
    if (form.querySelector('[name="website"]').value) return;
    if (!C.quoteEndpoint) { formErr(T.notConnected); return; }
    var data = new URLSearchParams();
    ["company", "name", "email", "phone", "details", "needed_by", "delivery", "other"].forEach(function (n) { var el = form.querySelector('[name="' + n + '"]'); data.append(n, el ? el.value.trim() : ""); });
    data.append("items", checked.map(function (c) { return c.getAttribute("data-label"); }).join(", "));
    data.append("language", LANG); data.append("page", location.href);
    data.append("source", params.get("utm_source") || get("mb_src") || document.referrer || "direct");
    data.append("campaign", params.get("utm_campaign") || get("mb_cmp") || "");
    var sb = form.querySelector('button[type="submit"]'), label = sb.textContent;
    sb.disabled = true; sb.textContent = T.sending;
    fetch(C.quoteEndpoint, { method: "POST", mode: "no-cors", body: data })
      .then(function () { track("generate_lead", { items: checked.length }); del(KEY); paint(); form.hidden = true; var th = document.getElementById("thanks"); th.hidden = false; th.scrollIntoView({ behavior: "smooth", block: "center" }); })
      .catch(function () { formErr(T.failed); sb.disabled = false; sb.textContent = label; });
  });
})();

(function () {
  try {
    var p = new URLSearchParams(location.search);
    if (p.get("utm_source") && !localStorage.getItem("mb_src")) { localStorage.setItem("mb_src", p.get("utm_source")); localStorage.setItem("mb_cmp", p.get("utm_campaign") || ""); }
  } catch (e) {}
})();
