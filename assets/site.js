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
  /* Each topic: [keywords, answer, buttons]. Buttons: "mail" | "quote" | "products" | "kits". */
  var KB = {
    en: { hello: "Hi! I'm the Merchbridge assistant. I can tell you about our products, prices, minimum orders, delivery and design. What would you like to know?",
      chips: ["Prices", "Minimum order", "Delivery time", "Design help", "Gift kits", "Talk to a person"],
      fallback: "Good question. Our team can answer it by email, usually within 24 hours.",
      btn: { mail: "Email us", quote: "Get a quote", products: "See products", kits: "See gift kits" },
      mailSubject: "Question from the website",
      topics: [
        [["price", "cost", "how much", "€", "eur", "cheap", "budget", "quote", "offer"], "Prices depend on the product, the quantity and the logo method. Send a request and you get an exact price and a free mockup within 24 hours.", ["quote", "mail"]],
        [["minimum", "min ", "moq", "how many", "small order", "quantity", "pieces", "units"], "Minimums depend on the product: from 25 embroidered caps or 50 towels or pins. Each product shows its minimum on the products page.", ["products", "quote"]],
        [["deliver", "shipping", "ship", "how long", "time", "when", "weeks", "days", "fast", "urgent", "deadline"], "Up to 3 weeks after you approve the order. It ships directly from the factory to your address anywhere in the world.", ["quote"]],
        [["design", "logo", "mockup", "file", "artwork", "vector", "png", "pdf"], "We prepare a free mockup before production. A vector logo (AI, SVG, PDF) is best, but a good PNG works too. No logo file? We help with the design.", ["quote"]],
        [["kit", "gift", "box", "set", "christmas", "new year", "welcome", "onboarding"], "We put together gift kits: corporate gift sets, promo packs and welcome kits. Every item can be swapped.", ["kits", "quote"]],
        [["customs", "vat", "tax", "import", "duty", "duties"], "Shipping and import are arranged by us. The team confirms the exact costs for your country in the quote.", ["quote", "mail"]],
        [["country", "europe", "world", "where do you", "international", "usa", "uk", "spain", "germany", "poland", "cyprus", "greece", "italy", "france", "uae", "abroad", "canada", "australia", "ship to", "deliver to", "send to", "shipping to", "delivery to"], "We deliver to businesses anywhere in the world.", ["quote"]],
        [["person", "human", "manager", "contact", "call", "phone", "email", "e-mail", "mail", "talk", "reach"], "You can write to the team at " + EM + ". We reply within 24 hours.", ["mail", "quote"]],
        [["product", "what do you", "what can", "catalog", "catalogue", "range", "items", "sell", "offer"], "Caps and hats, cups, bottles, tote bags, backpacks, T-shirts, hoodies, towels, umbrellas, keyrings, lanyards, pins and more, all with your logo.", ["products", "quote"]],
        [["cap", "hat", "beanie", "bucket"], "Caps, bucket hats and beanies with an embroidered or printed logo. Embroidered caps start from 25 pieces.", ["products", "quote"]],
        [["cup", "mug", "tumbler", "bottle", "drink"], "Branded cups, light-up tumblers, mugs and drinking bottles, including collapsible ones.", ["products", "quote"]],
        [["shirt", "t shirt", "tshirt", "tee", "hoodie", "sweat", "cloth", "apparel", "socks", "bandana"], "T-shirts, sweatshirts, hoodies, socks and bandanas with your print or embroidery.", ["products", "quote"]],
        [["bag", "tote", "backpack", "belt bag", "duffel", "pouch", "luggage"], "Tote bags, laptop backpacks, work bags, travel duffels, crossbody bags, tech pouches and waterproof bags, all with your logo.", ["products", "quote"]],
        [["sample", "test", "prototype"], "Samples depend on the product. Our team can answer this by email and tell you what is possible for your order.", ["mail"]],
        [["pay", "payment", "invoice", "card", "transfer", "deposit", "prepay"], "Payment terms are agreed for each order. Our team can answer this by email.", ["mail", "quote"]],
        [["print", "embroider", "engrav", "method", "technique", "colour", "color", "pantone"], "The logo method depends on the product: embroidery for caps and textiles, printing for cups and bags, engraving for metal. We suggest the best option in your free mockup.", ["quote"]],
        [["quality", "return", "refund", "defect", "guarantee", "warranty"], "You approve a mockup before production starts. For quality and returns, our team can answer by email.", ["mail"]],
        [["who are you", "about", "company", "based", "located", "office"], "Merchbridge makes branded merch for businesses and delivers it worldwide. For anything about the company, write to us.", ["mail", "products"]],
        [["event", "festival", "conference", "fair", "expo", "giveaway"], "Merch for events and conferences works well: lanyards, bags, cups and more. Tell us your date and we check the timing.", ["quote", "products"]],
        [["custom", "special", "can you make", "can you produce", "own design", "unique", "something else", "not on the list", "other product"], "We can produce many other items with your logo or to your own design. Our team can answer by email whether your idea is possible and what it costs.", ["mail", "quote"]],
        [["hello", "hi ", "hey", "good morning", "good afternoon"], "Hi! Ask me anything about our products, prices or delivery, or pick a topic below.", []],
        [["thank", "thanks", "great", "perfect"], "You're welcome! If you need anything else, just ask.", ["quote"]]
      ] },
    ru: { hello: "Привет! Я ассистент Merchbridge. Расскажу о товарах, ценах, минимальном заказе, доставке и дизайне. Что вас интересует?",
      chips: ["Цены", "Минимальный заказ", "Сроки доставки", "Помощь с дизайном", "Наборы", "Связаться с менеджером"],
      fallback: "Хороший вопрос. Наша команда может ответить на него по почте, обычно в течение 24 часов.",
      btn: { mail: "Написать на почту", quote: "Получить цену", products: "Смотреть товары", kits: "Смотреть наборы" },
      mailSubject: "Вопрос с сайта",
      topics: [
        [["цен", "стоим", "сколько стоит", "€", "евро", "дешев", "бюджет", "прайс", "предложен"], "Цена зависит от товара, тиража и способа нанесения. Оставьте запрос и получите точную цену и бесплатный макет в течение 24 часов.", ["quote", "mail"]],
        [["миним", "тираж", "сколько штук", "мало", "количеств", "штук"], "Минимум зависит от товара: от 25 кепок или 50 полотенец или значков. Он указан у каждого товара на странице товаров.", ["products", "quote"]],
        [["достав", "срок", "сколько ждать", "когда", "недел", "дней", "быстр", "срочн", "дедлайн"], "До 3 недель после утверждения заказа. Товар едет напрямую с фабрики на ваш адрес в любой стране мира.", ["quote"]],
        [["дизайн", "логотип", "лого", "макет", "файл", "вектор"], "Перед производством мы делаем бесплатный макет. Лучше логотип в векторе (AI, SVG, PDF), но подойдёт и хороший PNG. Нет файла? Поможем с дизайном.", ["quote"]],
        [["набор", "подар", "бокс", "коробк", "новый год", "рождеств", "welcome"], "Собираем подарочные наборы: корпоративные, промо и welcome. Любой товар можно заменить.", ["kits", "quote"]],
        [["тамож", "ндс", "налог", "импорт", "пошлин"], "Доставку и импорт организуем мы. Точные расходы для вашей страны команда укажет в предложении.", ["quote", "mail"]],
        [["стран", "европ", "мир", "сша", "англ", "оаэ", "куда", "испан", "герман", "польш", "кипр", "грец", "итал", "франц", "заграниц", "канад", "доставляете в", "доставка в", "отправ"], "Доставляем компаниям в любую страну мира.", ["quote"]],
        [["менеджер", "человек", "связ", "звон", "телефон", "почт", "email", "напис"], "Напишите команде на " + EM + ". Ответим в течение 24 часов.", ["mail", "quote"]],
        [["товар", "что вы", "что есть", "каталог", "ассортимент", "продаете", "продаёте"], "Кепки и панамы, стаканы, бутылки, шопперы, футболки, худи, полотенца, зонты, брелоки, ланъярды, значки и другое, всё с вашим логотипом.", ["products", "quote"]],
        [["кепк", "панам", "шапк", "бейсболк"], "Кепки, панамы и шапки с вышитым или напечатанным логотипом. Кепки с вышивкой от 25 штук.", ["products", "quote"]],
        [["стакан", "кружк", "чашк", "бутыл", "термос"], "Стаканы с логотипом, светящиеся стаканы, кружки и бутылки для воды, в том числе складные.", ["products", "quote"]],
        [["футбол", "худи", "свитшот", "одежд", "носк", "бандан"], "Футболки, свитшоты, худи, носки и банданы с вашим принтом или вышивкой.", ["products", "quote"]],
        [["сумк", "шоппер", "рюкзак"], "Шопперы, рюкзаки для ноутбука, деловые и дорожные сумки, сумки через плечо, органайзеры и водонепроницаемые сумки с вашим логотипом.", ["products", "quote"]],
        [["образ", "пробн", "тестов"], "Образцы зависят от товара. Наша команда может ответить по почте и подскажет, что возможно для вашего заказа.", ["mail"]],
        [["оплат", "плат", "счет", "счёт", "карт", "перевод", "предоплат"], "Условия оплаты согласуем под каждый заказ. Наша команда может ответить на это по почте.", ["mail", "quote"]],
        [["печат", "вышив", "гравир", "нанесен", "метод", "цвет", "пантон"], "Способ нанесения зависит от товара: вышивка для кепок и текстиля, печать для стаканов и сумок, гравировка для металла. Лучший вариант покажем в бесплатном макете.", ["quote"]],
        [["качеств", "возврат", "брак", "гаранти"], "Перед производством вы утверждаете макет. По качеству и возвратам наша команда ответит по почте.", ["mail"]],
        [["кто вы", "о вас", "компани", "где вы", "офис"], "Merchbridge делает брендированный мерч для компаний и доставляет по всему миру. По вопросам о компании напишите нам.", ["mail", "products"]],
        [["мероприят", "фестивал", "конференц", "выставк", "раздат"], "Мерч для мероприятий и конференций: ланъярды, сумки, стаканы и другое. Напишите дату, и мы проверим сроки.", ["quote", "products"]],
        [["индивидуал", "свой товар", "свой дизайн", "можете сделать", "сделать ли", "делаете ли", "вы делаете", "другой товар", "нет в списке", "особ"], "Мы можем произвести и другие товары с вашим логотипом или по вашему дизайну. Наша команда ответит по почте, возможно ли это и сколько стоит.", ["mail", "quote"]],
        [["привет", "здравств", "добрый"], "Привет! Спрашивайте о товарах, ценах или доставке, или выберите тему ниже.", []],
        [["спасиб", "отлично", "супер"], "Пожалуйста! Если будут ещё вопросы, пишите.", ["quote"]]
      ] },
    uk: { hello: "Привіт! Я асистент Merchbridge. Розповім про товари, ціни, мінімальне замовлення, доставку й дизайн. Що вас цікавить?",
      chips: ["Ціни", "Мінімальне замовлення", "Терміни доставки", "Допомога з дизайном", "Набори", "Звʼязатися з менеджером"],
      fallback: "Гарне питання. Наша команда може відповісти на нього поштою, зазвичай протягом 24 годин.",
      btn: { mail: "Написати на пошту", quote: "Отримати ціну", products: "Дивитися товари", kits: "Дивитися набори" },
      mailSubject: "Питання з сайту",
      topics: [
        [["цін", "варт", "скільки кошт", "€", "євро", "дешев", "бюджет", "прайс", "пропозиц"], "Ціна залежить від товару, тиражу та способу нанесення. Залиште запит і отримайте точну ціну й безкоштовний макет протягом 24 годин.", ["quote", "mail"]],
        [["мінім", "тираж", "скільки штук", "мало", "кількіст", "штук"], "Мінімум залежить від товару: від 25 кепок або 50 рушників чи значків. Його вказано біля кожного товару на сторінці товарів.", ["products", "quote"]],
        [["достав", "термін", "скільки чекати", "коли", "тиж", "днів", "швидк", "терміново", "дедлайн"], "До 3 тижнів після затвердження замовлення. Товар їде напряму з фабрики на вашу адресу в будь-якій країні світу.", ["quote"]],
        [["дизайн", "логотип", "лого", "макет", "файл", "вектор"], "Перед виробництвом ми робимо безкоштовний макет. Найкраще логотип у векторі (AI, SVG, PDF), але підійде й гарний PNG. Немає файлу? Допоможемо з дизайном.", ["quote"]],
        [["набір", "набор", "подар", "бокс", "коробк", "новий рік", "різдв", "welcome"], "Збираємо подарункові набори: корпоративні, промо й welcome. Будь-який товар можна замінити.", ["kits", "quote"]],
        [["мит", "пдв", "податк", "імпорт"], "Доставку й імпорт організовуємо ми. Точні витрати для вашої країни команда вкаже в пропозиції.", ["quote", "mail"]],
        [["країн", "європ", "світ", "сша", "англ", "оае", "куди", "іспан", "німеч", "польщ", "кіпр", "грец", "італ", "франц", "кордон", "канад", "доставляєте в", "доставка в", "відправ"], "Доставляємо компаніям у будь-яку країну світу.", ["quote"]],
        [["менеджер", "людин", "звʼяз", "зв'яз", "дзвін", "телефон", "пошт", "email", "напис"], "Напишіть команді на " + EM + ". Відповімо протягом 24 годин.", ["mail", "quote"]],
        [["товар", "що ви", "що є", "каталог", "асортимент", "продаєте"], "Кепки й панами, стакани, пляшки, шопери, футболки, худі, рушники, парасолі, брелоки, ланʼярди, значки та інше, усе з вашим логотипом.", ["products", "quote"]],
        [["кепк", "панам", "шапк", "бейсболк"], "Кепки, панами й шапки з вишитим або надрукованим логотипом. Кепки з вишивкою від 25 штук.", ["products", "quote"]],
        [["стакан", "кружк", "чашк", "пляш", "термос"], "Стакани з логотипом, стакани з підсвіткою, кружки й пляшки для води, зокрема складні.", ["products", "quote"]],
        [["футбол", "худі", "світшот", "одяг", "шкарпет", "бандан"], "Футболки, світшоти, худі, шкарпетки й бандани з вашим принтом або вишивкою.", ["products", "quote"]],
        [["сумк", "шопер", "рюкзак"], "Шопери, рюкзаки для ноутбука, ділові й дорожні сумки, сумки через плече, органайзери та водонепроникні сумки з вашим логотипом.", ["products", "quote"]],
        [["зраз", "пробн", "тестов"], "Зразки залежать від товару. Наша команда може відповісти поштою й підкаже, що можливо для вашого замовлення.", ["mail"]],
        [["оплат", "плат", "рахун", "карт", "переказ", "передоплат"], "Умови оплати погоджуємо під кожне замовлення. Наша команда може відповісти на це поштою.", ["mail", "quote"]],
        [["друк", "вишив", "гравір", "нанесен", "метод", "колір", "кольор", "пантон"], "Спосіб нанесення залежить від товару: вишивка для кепок і текстилю, друк для стаканів і сумок, гравіювання для металу. Найкращий варіант покажемо в безкоштовному макеті.", ["quote"]],
        [["якіст", "поверн", "брак", "гаранті"], "Перед виробництвом ви затверджуєте макет. Щодо якості й повернень наша команда відповість поштою.", ["mail"]],
        [["хто ви", "про вас", "компані", "де ви", "офіс"], "Merchbridge робить брендований мерч для компаній і доставляє по всьому світу. З питань про компанію напишіть нам.", ["mail", "products"]],
        [["захід", "заход", "фестивал", "конференц", "виставк", "роздат"], "Мерч для заходів і конференцій: ланʼярди, сумки, стакани та інше. Напишіть дату, і ми перевіримо терміни.", ["quote", "products"]],
        [["індивідуал", "свій товар", "свій дизайн", "можете зробити", "чи робите", "ви робите", "інший товар", "немає в списку", "особлив"], "Ми можемо виготовити й інші товари з вашим логотипом або за вашим дизайном. Наша команда відповість поштою, чи це можливо і скільки коштує.", ["mail", "quote"]],
        [["привіт", "вітаю", "добр"], "Привіт! Питайте про товари, ціни чи доставку, або оберіть тему нижче.", []],
        [["дякую", "чудово", "супер"], "Будь ласка! Якщо будуть ще питання, пишіть.", ["quote"]]
      ] }
  }[LANG];
  var CHIP_TOPIC = [0, 1, 2, 3, 4, 7];
  var chat = document.getElementById("chat"), fab = document.querySelector(".chat-fab");
  var log = chat && chat.querySelector(".chat-log"), chips = chat && chat.querySelector(".chat-chips"), started = false;
  function add(who, html) { var d = document.createElement("div"); d.className = "msg " + who; if (who === "me") d.textContent = html; else d.innerHTML = html; log.appendChild(d); log.scrollTop = log.scrollHeight; return d; }
  function esc(s) { return String(s).replace(/[&<>"]/g, function (c) { return { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" }[c]; }); }
  function buttons(list, question) {
    if (!list || !list.length) return "";
    var href = { quote: Q, products: PR, kits: KI,
      mail: "mailto:" + EM + "?subject=" + encodeURIComponent(KB.mailSubject) + (question ? "&body=" + encodeURIComponent(question + "\n\n") : "") };
    return '<div class="msg-acts">' + list.map(function (k) {
      return '<a class="' + (k === list[0] ? "act act-main" : "act") + '" href="' + esc(href[k]) + '">' + (k === "mail" ? "✉ " : "") + KB.btn[k] + (k === "mail" ? '<small>' + esc(EM) + "</small>" : "") + "</a>";
    }).join("") + "</div>";
  }
  function match(q) {
    q = " " + q.toLowerCase().replace(/[?!.,;:()"«»\/]/g, " ").replace(/-/g, " ") + " ";
    var best = -1, score = 0;
    for (var i = 0; i < KB.topics.length; i++) {
      var s = 0; KB.topics[i][0].forEach(function (k) { var kk = k.trim(); if (q.indexOf(/^[\wа-яёіїєґʼ']/i.test(kk) ? " " + kk : kk) > -1) s += kk.length; });
      if (s > score) { score = s; best = i; }
    }
    return best;
  }
  function answer(text, topic) {
    var i = topic != null ? topic : match(text), html;
    if (i > -1) html = esc(KB.topics[i][1]) + buttons(KB.topics[i][2], null);
    else html = esc(KB.fallback) + buttons(["mail", "quote"], topic == null ? text : null);
    var t = add("bot typing", "…");
    setTimeout(function () { t.classList.remove("typing"); t.innerHTML = html; log.scrollTop = log.scrollHeight; }, 550);
    track("chat_question", { answered: i > -1 });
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
