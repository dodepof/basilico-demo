(async function app() {
  const main = document.querySelector("main");
  const menu = await window.basilicoRequest("/api/menu").then((r) => r.json());
  function dish(id) {
    if (id !== "carbonara-large") return menu.find((d) => d[0] === id);
    const [key, name, category, desc, price, , available] = dish("carbonara");
    return [
      key,
      name + " · большая порция",
      category,
      desc,
      price + 250,
      "450 г",
      available,
    ];
  }
  const read = (key, fallback) =>
    JSON.parse(localStorage.getItem(key) || JSON.stringify(fallback));
  let cart = read("basilico-cart", {}),
    draft = {},
    editing = null,
    timer;
  const esc = (v) =>
    String(v ?? "").replace(
      /[&<>"']/g,
      (c) =>
        ({
          "&": "&amp;",
          "<": "&lt;",
          ">": "&gt;",
          '"': "&quot;",
          "'": "&#39;",
        })[c],
    );
  const link = (page, label, ghost = false) =>
    `<a class="btn ${ghost ? "ghost" : ""}" href="#${page}">${label}</a>`;
  const photo = (id, alt, cls = "wide") =>
    `<img class="${cls}" src="./assets/${id}.jpg" alt="${esc(alt)}">`;
  const section = (html, white = false) =>
    `<section class="section ${white ? "white" : ""}"><div class="wrap">${html}</div></section>`;
  const title = (name, sub = "") =>
    `<p class="crumb"><a href="#home">Главная</a> › ${name}</p><h1>${name}</h1><p>${sub}</p>`;
  const field = (label, name, type = "text", attrs = "") =>
    `<label>${label}<input name="${name}" type="${type}" required ${attrs}></label>`;
  const selectField = (label, name, options, required = false) =>
    `<label>${label}<span class="topic-select">` +
    `<select name="${name}" ${required ? "required" : ""}>${options}</select>${projectIcon("Chevron Down", 18)}</span>` +
    `</label>`;
  const select = (label, name, values) =>
    selectField(label, name, values.map((v) => `<option>${v}</option>`).join(""));
  const phonePattern = "[+]?(?:[ \\(\\)\\-]*[0-9]){10,15}[ \\(\\)\\-]*";
  const contacts = () =>
    field("Имя", "name", "text", 'maxlength="80" autocomplete="given-name"') +
    field(
      "Телефон",
      "phone",
      "tel",
      `minlength="10" maxlength="25" autocomplete="tel" pattern="${phonePattern}" title="Введите номер телефона"`,
    );
  const consent =
    '<label class="check">' +
    '<input type="checkbox" name="agree" required> Согласие на обработку данных</label>' +
    '<a href="#privacy" target="_blank">Политика конфиденциальности</a>';
  const form = (id, fields, btn) =>
    `<form data-form="${id}">${fields}<p class="error" role="alert"></p><button>${btn}</button></form>`;
  const notify = (msg) => {
    document.querySelector("#notice").textContent = msg;
    clearTimeout(timer);
    timer = setTimeout(() => (document.querySelector("#notice").textContent = ""), 2500);
  };
  const sum = () => Object.entries(cart).reduce((s, [id, q]) => s + dish(id)[4] * q, 0);
  function save() {
    localStorage.setItem("basilico-cart", JSON.stringify(cart));
    document.querySelector("#bag").textContent =
      "Корзина · " + Object.values(cart).reduce((a, b) => a + b, 0);
    const menuTotal = document.querySelector("[data-menu-cart-total]");
    if (menuTotal) menuTotal.textContent = "Корзина · " + sum() + " ₽";
  }
  const dishTags = {
    carbonara: "4,9 · хит недели",
    margherita: "4,8 · из дровяной печи",
    risotto: "4,8",
    tiramisu: "4,9 · десерт дня",
    burrata: "4,8",
    caprese: "4,7 · вегетарианское",
    bruschetta: "4,6 · вегетарианское",
    caesar: "4,8",
    tagliatelle: "4,8",
    lasagna: "4,7",
    gnocchi: "4,6 · вегетарианское",
    diavola: "4,8 · острое",
    oven2: "4,7",
  };
  function card(d, home = false) {
    const tag = home && d[0] === "burrata" ? "4,7" : dishTags[d[0]];
    return (
      `<article class="card dish-tile">` +
      `<a href="#dish/${d[0]}">${photo(d[0], d[1])}</a>` +
      `<div class="pad">${
        tag ? `<small class="dish-tag">${projectIcon("Star", 16)}${tag}</small>` : ""
      }<h3>` +
      `<a href="#dish/${d[0]}">${d[1]}</a>` +
      `</h3>` +
      `<p>${d[3]}</p>` +
      `<div class="line">` +
      `<div>` +
      `<b>${d[4]} ₽</b>` +
      `<small>${d[5]}</small>` +
      `</div>` +
      `<button data-add="${d[0]}" ${d[6] ? "" : "disabled"}>${d[6] ? "В корзину" : "Нет в наличии"}</button>` +
      `</div>` +
      `</div>` +
      `</article>`
    );
  }
  const grid = (ds) => `<div class="grid">${ds.map((d) => card(d)).join("")}</div>`;
  const promos = [
    [
      "minestrone",
      "Бизнес-ланч за 690 ₽",
      "По будням с 12:00 до 16:00. Салат или суп, паста дня и напиток.",
    ],
    [
      "diavola",
      "Скидка 10% на самовывоз",
      "Скидка рассчитывается при оформлении заказа.",
    ],
    ["wine", "Бокал вина к пасте", "По вторникам в ресторане."],
  ];
  const offers = () =>
    `<div class="grid three">${promos
      .map(
        ([id, n, t]) =>
          `<article class="card">${photo(
            id,
            {
              minestrone: "Тарелка минестроне",
              diavola: "Пицца Диавола",
              wine: "Бокал вина на столе",
            }[id],
          )}<div class="pad">` +
          `<small class="offer-label">${
            {
              minestrone: "АКЦИЯ · ПН–ПТ 12:00–16:00",
              diavola: "САМОВЫВОЗ",
              wine: "ПО ВТОРНИКАМ",
            }[id]
          }</small>` +
          `<h3>${n}</h3>` +
          `<p>${t}</p>` +
          `<a class="offer-detail" href="#offers/${id}">${projectIcon("Arrow Right", 16)} Подробнее</a>` +
          `</div>` +
          `</article>`,
      )
      .join("")}</div>`;
  const routeLink = "<small>Адрес приведён для учебного примера.</small>";
  const details =
    "<h3>Учебная, 10</h3>" +
    "<p>Москва · м. Лубянка, 3 минуты пешком</p>" +
    '<p>Пн–Чт и Вс 12:00–23:00<br>Пт–Сб 12:00–01:00</p>Учебный телефон <span class="demo-phone">+7 (000) 000-00-00</span>' +
    "<p>guest@example.invalid</p>" +
    routeLink;
  const message =
    '<label>Сообщение<textarea name="message" maxlength="1000" required></textarea></label>';
  const go = (page) => (location.hash = page);
  const today = () => new Date().toLocaleDateString("sv-SE");
  function home() {
    return (
      `<section class="hero">
  <div class="wrap">
    <small>Итальянский ресторан · Учебная, 10</small>
    <h1>Настоящая Италия<br>в центре Москвы</h1>
    <p>Домашняя паста, пицца из дровяной печи и вино из двенадцати регионов Италии. Стол можно забронировать на сайте за пару минут, звонить не нужно.</p>
    <p class="hero-rating">` +
      `<span class="vector-stars" aria-hidden="true">${projectIcon("Star", 20).repeat(5)}</span> 4,8 · 1 200 отзывов</p>
    <div class="actions">
      ${link("booking", "Забронировать стол")}
      ${link("delivery", "Заказать доставку", true)}
    </div>
  </div>
</section>` +
      `<div class="white">` +
      `<div class="wrap facts">${[
        ["Map Pin", "ул. Учебная, 10", "м. Лубянка, 3 минуты пешком"],
        ["Clock", "Ежедневно 12:00–23:00", "Кухня до 22:30"],
        ["Wallet", "Средний чек 2000–2500 ₽", "Бизнес-ланч 690 ₽ по будням"],
        [
          "Phone",
          '<span class="demo-phone">+7 (000) 000-00-00</span>',
          "Учебный телефон",
        ],
      ]
        .map(
          ([ic, title, sub]) =>
            `<div class="fact">` +
            `<span class="icon-disc">${projectIcon(ic, 22)}</span>` +
            `<div>` +
            `<b>${title}</b>` +
            `<small>${sub}</small>` +
            `</div>` +
            `</div>`,
        )
        .join("")}</div>` +
      `</div>` +
      section(
        `<div class="line popular-head">` +
          `<div>` +
          `<h2>Популярные блюда</h2>` +
          `<p>То, что гости заказывают чаще всего.</p>` +
          `</div>` +
          `<div class="slider-buttons">` +
          `<button type="button" data-slide="-1" aria-controls="popular" aria-label="Предыдущие блюда">${projectIcon("Chevron Down", 20)}</button>` +
          `<button type="button" data-slide="1" aria-controls="popular" aria-label="Следующие блюда">${projectIcon("Chevron Down", 20)}</button>` +
          `<a href="#menu">Всё меню ${projectIcon("Arrow Right", 18)}</a>` +
          `</div>` +
          `</div>` +
          `<div class="carousel" id="popular" role="region" aria-label="Популярные блюда">${[
            "carbonara",
            "margherita",
            "risotto",
            "tiramisu",
            "burrata",
          ]
            .map((id) => card(dish(id), true))
            .join("")}</div>`,
        true,
      ) +
      section(
        '<div class="line"><h2>Акции и предложения</h2><a href="#offers">Все акции ' +
          projectIcon("Arrow Right", 18) +
          "</a></div>" +
          offers(),
      ) +
      section(
        `<div class="banquet-feature">${photo(
          "banquet",
          "Сервировка праздничного стола в ресторане",
          "wide photo",
        )}<div>` +
          `<h2>Праздник под ключ до 60 гостей</h2>` +
          `<p>Дни рождения, свадьбы и корпоративы. Поможем составить меню, украсим зал и подготовим торт.</p>` +
          `<ul class="banquet-checks">` +
          `<li>` +
          `<span>${projectIcon("Check", 16)}</span>Банкетное меню от 4000 ₽ на гостя</li>` +
          `<li>` +
          `<span>${projectIcon("Check", 16)}</span>Отдельный VIP-зал на 8 человек</li>` +
          `<li>` +
          `<span>${projectIcon("Check", 16)}</span>Торт, декор и музыка по договорённости</li>` +
          `</ul>${link("banquet", "Оставить заявку")} <a class="offer-detail" href="#banquet/menu">Банкетное меню</a>` +
          `</div>` +
          `</div>`,
      )
    );
  }
  function catalogue(cat) {
    let categories = [
      "Все",
      "Салаты и закуски",
      "Супы",
      "Паста",
      "Ризотто",
      "Пицца",
      "Горячее",
      "Десерты",
      "Детское меню",
      "Напитки",
      "Винная карта",
    ];
    return section(
      title("Меню", "Все блюда с фото, составом и ценами за порцию.") +
        (`<label class="menu-search">${projectIcon("Search", 20)}<input id="search" type="search" aria-label="Найти блюдо или ингредиент" placeholder="Найти блюдо или ингредиент">` +
          `</label>` +
          `<div class="menu-controls">` +
          `<div class="chips">${categories
            .map(
              (c) =>
                `<a ${c === (cat || "Все") ? 'aria-current="page"' : ""} href="#menu/${encodeURIComponent(c)}">${c === "Винная карта" ? projectIcon("Wine", 18) : ""}${c}</a>`,
            )
            .join("")}</div>` +
          `<div class="catalog-tools">` +
          `<span>` +
          `<svg aria-hidden="true" width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">` +
          `<line x1="21" x2="14" y1="4" y2="4"/>` +
          `<line x1="10" x2="3" y1="4" y2="4"/>` +
          `<line x1="21" x2="12" y1="12" y2="12"/>` +
          `<line x1="8" x2="3" y1="12" y2="12"/>` +
          `<line x1="21" x2="16" y1="20" y2="20"/>` +
          `<line x1="12" x2="3" y1="20" y2="20"/>` +
          `<line x1="14" x2="14" y1="2" y2="6"/>` +
          `<line x1="8" x2="8" y1="10" y2="14"/>` +
          `<line x1="16" x2="16" y1="18" y2="22"/>` +
          `</svg> Фильтры</span>` +
          `<label class="food-chip">` +
          `<span class="food-check">${projectIcon("Check", 18)}</span>` +
          `<input type="checkbox" name="food" value="veg">` +
          `<svg aria-hidden="true" width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">` +
          `<path d="M11 20A7 7 0 0 1 9.8 6.1C15.5 5 17 4.48 19 2c1 2 2 4.18 2 8 0 5.5-4.78 10-10 10Z"/>` +
          `<path d="M2 21c0-3 1.85-5.36 5.08-6C9.5 14.52 12 13 13 12"/>` +
          `</svg>Вегетарианское</label>` +
          `<label class="food-chip">` +
          `<span class="food-check">${projectIcon("Check", 18)}</span>` +
          `<input type="checkbox" name="food" value="hot">` +
          `<svg aria-hidden="true" width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">` +
          `<path d="M8.5 14.5A2.5 2.5 0 0 0 11 12c0-1.38-.5-2-1-3-1.072-2.143-.224-4.054 2-6 .5 2.5 2 4.9 4 6.5 2 1.6 3 3.5 3 5.5a7 7 0 1 1-14 0c0-1.153.433-2.294 1-3a2.5 2.5 0 0 0 2.5 2.5z"/>` +
          `</svg>Острое</label>` +
          `<label class="food-chip">` +
          `<span class="food-check">${projectIcon("Check", 18)}</span>` +
          `<input type="checkbox" name="food" value="gluten">Без глютена</label>` +
          `<label class="food-chip">` +
          `<span class="food-check">${projectIcon("Check", 18)}</span>` +
          `<input type="checkbox" name="food" value="nut">Без орехов</label>` +
          `<button type="button" data-clear-food>Сбросить</button>` +
          `<label class="price-sort">Сортировка <span>` +
          `<select id="sort">` +
          `<option value="">По меню</option>` +
          `<option value="asc">Сначала дешевле</option>` +
          `<option value="desc">Сначала дороже</option>` +
          `</select>` +
          `<svg aria-hidden="true" width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">` +
          `<path d="m6 9 6 6 6-6"/>` +
          `</svg>` +
          `</span>` +
          `</label>` +
          `<a class="btn" href="#cart">` +
          `<svg aria-hidden="true" width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">` +
          `<path d="M6 2 3 6v14a2 2 0 0 0 2 2h14a2 2 0 0 0 2-2V6l-3-4Z"/>` +
          `<path d="M3 6h18"/>` +
          `<path d="M16 10a4 4 0 0 1-8 0"/>` +
          `</svg> <span data-menu-cart-total>Корзина · ${sum()} ₽</span>` +
          `</a>` +
          `</div>` +
          `</div>` +
          `<div id="dishes">` +
          `</div>`),
    );
  }
  function filter(cat, q = "") {
    const selected = [...document.querySelectorAll("[name=food]:checked")].map(
      (el) => el.value,
    );
    const order = document.querySelector("#sort").value;
    let ds = menu.filter(
      (d) =>
        (!cat || cat === "Все" || d[2] === cat) &&
        (d[1] + d[3]).toLowerCase().includes(q.toLowerCase()),
    );
    if (selected.some((v) => v === "nut" || v === "gluten")) {
      document.querySelector("#dishes").innerHTML =
        '<p role="status">Для выбранного фильтра нет блюд с подтверждёнными сведениями об аллергенах.</p>';
      return;
    }
    for (const diet of selected) {
      const keys =
        diet === "hot" ? ["diavola"] : ["caprese", "bruschetta", "gnocchi", "margherita"];
      ds = ds.filter((d) => keys.includes(d[0]));
    }
    if (order) ds.sort((a, b) => (a[4] - b[4]) * (order === "asc" ? 1 : -1));
    const preview = (!cat || cat === "Все") && !q && !selected.length && !order;
    if (order) {
      document.querySelector("#dishes").innerHTML = ds.length
        ? grid(ds)
        : "<p>Блюд не найдено.</p>";
      return;
    }
    document.querySelector("#dishes").innerHTML =
      [...new Set(ds.map((d) => d[2]))]
        .map(
          (c) =>
            `<h2>${c}</h2>${
              preview && c === "Пицца"
                ? '<div class="grid">' +
                  ds
                    .filter((d) => d[2] === c)
                    .map(card)
                    .join("") +
                  ('<article class="lunch-card">' +
                    "<small>Пн–Пт · 12:00–16:00</small>" +
                    "<h3>Бизнес-ланч за 690 ₽</h3>" +
                    "<p>Салат или суп, паста дня и напиток.</p>") +
                  link("offers", "Все акции", true) +
                  "</article></div>"
                : grid(ds.filter((d) => d[2] === c))
            }<br>`,
        )
        .join("") || "<p>Блюд не найдено.</p>";
  }
  function guestWord(n) {
    return n >= 2 && n <= 4 ? "человека" : "человек";
  }
  function formatDate(date) {
    return new Date(date + "T12:00:00").toLocaleDateString("ru", {
      weekday: "long",
      day: "numeric",
      month: "long",
    });
  }
  function progressSteps(n) {
    return (
      '<ol class="book-steps">' +
      ["Дата и гости", "Контакты", "Подтверждение"]
        .map(
          (v, i) =>
            '<li class="' +
            (i + 1 < n ? "complete" : i + 1 === n ? "current" : "") +
            '"><span>' +
            (i + 1 < n ? "✓" : i + 1) +
            "</span>" +
            v +
            "</li>",
        )
        .join("") +
      "</ol>"
    );
  }
  function booking(step) {
    const first = step !== "contacts" || !draft.date;
    const date = draft.date || today(),
      time = draft.time || "19:30",
      guests = draft.guests || 3,
      hall = draft.hall || "Основной зал";
    const rows = [
      ["Дата", formatDate(date)],
      ["Время", time],
      ["Гости", guests + " " + guestWord(guests)],
      ["Зал", hall],
    ];
    const summary =
      `<aside class="booking-side">` +
      `<div class="panel">` +
      `<h2 class="panel-heading">Ваша бронь</h2>` +
      `<dl>${rows
        .map(
          ([k, v], i) => `<div><dt>${k}</dt><dd data-summary="${i}">${esc(v)}</dd></div>`,
        )
        .join("")}</dl>` +
      `</div>${
        first
          ? `<figure class="hall-shot">` +
            `<img src="./assets/booking-hall.png" alt="Основной зал, 40 мест, окна на Никольскую">` +
            `<figcaption>` +
            `<strong>Основной зал</strong>` +
            `<span>40 мест · окна на Никольскую</span>` +
            `</figcaption>` +
            `</figure>` +
            `<div class="booking-rules">` +
            `<b>Правила бронирования</b>` +
            `<ul>` +
            `<li>Стол держим 15 минут после начала брони</li>` +
            `<li>Изменить или отменить бронь можно по ссылке подтверждения</li>` +
            `<li>Депозит и предоплата не нужны</li>` +
            `</ul>` +
            `</div>`
          : ""
      }</aside>`;
    const times = Array.from(
      { length: 22 },
      (_, i) => `${12 + Math.floor(i / 2)}:${i % 2 ? "30" : "00"}`,
    );
    const slot =
      `<form data-form="slot" class="reservation">` +
      `<div class="choose-slot">` +
      `<div>` +
      `<b>Дата</b> <small>не дальше 30 дней</small>` +
      `<input type="hidden" name="date" value="${esc(date)}">` +
      `<div id="calendar-picker">` +
      `</div>` +
      `</div>` +
      `<div>` +
      `<b>Время</b> <small data-date-label>${formatDate(date)}</small>` +
      `<select name="time" hidden>${times
        .map((t) => `<option ${t === time ? "selected" : ""}>${t}</option>`)
        .join("")}</select>` +
      `<div class="slot-picker" id="time-picker">` +
      `</div>` +
      `<small>Занятое время зачёркнуто и недоступно.</small>` +
      `</div>` +
      `</div>` +
      `<div class="choose-seats">` +
      `<div>` +
      `<b>Количество гостей</b> <small>от 1 до 12</small>` +
      `<div class="counter">` +
      `<button type="button" data-count="-1" aria-label="Уменьшить число гостей">−</button>` +
      `<output>${guests}</output>` +
      `<input type="hidden" name="guests" value="${guests}">` +
      `<button type="button" data-count="1" aria-label="Увеличить число гостей">+</button>` +
      `</div>` +
      `</div>` +
      `<fieldset>` +
      `<legend>Зал</legend>${["Основной зал", "Веранда", "VIP-зал"]
        .map(
          (h) =>
            `<label><input type="radio" name="hall" value="${h}" ${h === hall ? "checked" : ""}>${h}</label>`,
        )
        .join("")}</fieldset>` +
      `</div>` +
      `<div class="info-note">` +
      `<strong>Больше 12 гостей?</strong>` +
      `<br>` +
      `<a href="#banquet">Посмотрите учебную форму банкета</a>.</div>` +
      `<p class="error" role="alert">` +
      `</p>` +
      `<div class="step-actions">` +
      `<button type="submit">Далее</button>` +
      `</div>` +
      `</form>`;
    const contact =
      `<form data-form="booking" class="reservation contacts-step">` +
      `<h2 class="panel-heading">Контакты</h2>` +
      `<div class="contact-pair">` +
      `<label>Имя<input name="name" required autocomplete="given-name" placeholder="Ваше имя" maxlength="80">` +
      `<small>Как к вам обращаться</small>` +
      `</label>` +
      `<label>Телефон<input name="phone" type="tel" required autocomplete="tel" placeholder="+7 (___) ___-__-__" maxlength="25" aria-describedby="phone-help">` +
      `<small id="phone-help">Введите номер из 11 цифр</small>` +
      `</label>` +
      `</div>` +
      `<label>Комментарий<textarea name="comment" maxlength="500" placeholder="Например, нужен столик у окна или детский стул">` +
      `</textarea>` +
      `<small>Необязательно</small>` +
      `</label>` +
      `<label class="check">` +
      `<input type="checkbox" name="child">Нужен детский стул</label>` +
      `<label class="check reminder-off">` +
      `<input type="checkbox" role="switch" disabled>Напоминание в Telegram <small>недоступно локально</small>` +
      `</label>` +
      `<label class="check">` +
      `<input type="checkbox" name="agree" required>Согласен(на) на обработку персональных данных</label>` +
      `<p class="error" role="alert">` +
      `</p>` +
      `<div class="step-actions">` +
      `<a class="btn ghost" href="#booking">Назад</a>` +
      `<button type="submit" disabled>Далее</button>` +
      `</div>` +
      `</form>`;
    return section(
      `<div class="book-intro">${title(
        "Бронирование столика",
        "Без звонка и регистрации, займёт пару минут.",
      )}${progressSteps(first ? 1 : 2)}</div>` +
        `<div class="booking-columns">${first ? slot : contact}${summary}</div>`,
    );
  }
  const tariffs = [
    "Самовывоз",
    "Зона 1 · 200 ₽, от 3000 ₽ бесплатно",
    "Зона 2 · 300 ₽, от 3000 ₽ бесплатно",
    "Зона 3 · 450 ₽, заказ от 2000 ₽",
  ];
  const chosen = () => sessionStorage.getItem("order-zone") || "0";
  function zonePicker(deliveryOnly = false) {
    const options = tariffs
      .map((text, i) =>
        deliveryOnly && !i
          ? ""
          : `<option value="${i}" ${chosen() === String(i) ? "selected" : ""}>${text}</option>`,
      )
      .join("");
    return selectField(
      "Способ получения и тариф",
      "zone",
      (deliveryOnly ? '<option value="">Выберите зону</option>' : "") + options,
      deliveryOnly,
    );
  }
  function cartTotal() {
    const el = document.querySelector("#cart-total");
    if (!el) return;
    el.innerHTML = orderBreakdown(
      sum(),
      chosen() !== "0",
      sessionStorage.getItem("basilico-code") === "ОСЕНЬ10",
      undefined,
      chosen(),
    );
  }
  function basket() {
    const entries = Object.entries(cart);
    if (!entries.length)
      return section(
        title("Корзина") +
          "<p>В корзине пока нет блюд.</p>" +
          link("menu", "Выбрать блюда"),
      );
    const count = entries.reduce((t, [, q]) => t + q, 0);
    return section(
      title("Корзина", `${entries.length} поз. · ${count} порц.`) +
        (`<div class="split">` +
          `<div>` +
          `<div class="panel">${entries
            .map(
              ([id, q]) =>
                `<div class="line entry">` +
                `<div class="row">${photo(dish(id)[0], dish(id)[1], "thumb")}<div>` +
                `<b>${dish(id)[1]}</b>` +
                `<small>${dish(id)[5]}</small>` +
                `</div>` +
                `</div>` +
                `<div class="row quantity">` +
                `<button data-minus="${id}" aria-label="Уменьшить">−</button>${q}<button data-add="${id}" aria-label="Увеличить">+</button>` +
                `<b>${dish(id)[4] * q} ₽</b>` +
                `<button data-remove="${id}" aria-label="Удалить ${dish(id)[1]}">${projectIcon("Trash", 20)}</button>` +
                `</div>` +
                `</div>`,
            )
            .join("")}</div>` +
          `<div class="cart-tools">` +
          `<aside>` +
          `<h2 class="panel-heading">Промокод</h2>` +
          `<label>Код<input id="cart-code" maxlength="30" value="${esc(sessionStorage.getItem("basilico-code") || "")}">` +
          `</label>` +
          `<button class="ghost" data-apply>Применить</button>` +
          `<p id="promo-result" role="status">` +
          `</p>` +
          `</aside>` +
          `</div>` +
          `</div>` +
          `<aside>` +
          `<h2 class="panel-heading">Ваш заказ</h2>${entries
            .map(
              ([id, q]) =>
                `<div class="line">` +
                `<span>${dish(id)[1]} · ${dish(id)[4]} ₽ × ${q}</span>` +
                `<b>${dish(id)[4] * q} ₽</b>` +
                `</div>`,
            )
            .join("")}${zonePicker()}<div id="cart-total" aria-live="polite">` +
          `</div>` +
          `<p>${link("checkout", "Оформить заказ")}</p>` +
          `</aside>` +
          `</div>`),
    );
  }
  function checkout() {
    return !sum()
      ? basket()
      : section(
          title(
            "Оформление заказа",
            "Выберите способ получения и заполните контакты.",
          ) +
            (`<div class="split">${form(
              "order",
              '<h2 class="panel-heading">1. Способ получения</h2>' +
                ('<div class="receive-options">' +
                  '<button type="button" data-mode="Доставка">Доставка<small>Курьер привезёт за 45–90 минут</small>' +
                  "</button>" +
                  '<button type="button" data-mode="Самовывоз">Самовывоз −10%<small>Готово через 20–30 минут</small>' +
                  "</button>" +
                  "</div>" +
                  '<select name="mode" hidden>' +
                  "<option>Самовывоз</option>" +
                  "<option>Доставка</option>" +
                  "</select>") +
                ('<div id="address">' +
                  "</div>" +
                  '<label>Время получения (необязательно)<input type="datetime-local" name="requested">' +
                  "</label>" +
                  '<label>Промокод<input name="promo" maxlength="30" aria-describedby="checkout-promo">' +
                  "</label>" +
                  '<p id="checkout-promo" role="status">' +
                  "</p>") +
                '<h2 class="panel-heading">2. Контакты</h2>' +
                contacts() +
                '<h2 class="panel-heading">3. Оплата</h2><p>При получении</p>' +
                consent +
                "<p>Реальный заказ не отправляется.</p>",
              "Оформить заказ",
            )}<aside>` +
              `<h2 class="panel-heading">Ваш заказ</h2>` +
              `<div id="total" aria-live="polite">` +
              `</div>` +
              `</aside>` +
              `</div>`),
        );
  }
  function orderBreakdown(subtotal, delivery, promo, savedTotal, zone, storedFee) {
    if (delivery && zone === "")
      return "<p>Зоны 1 и 2: 200 и 300 ₽, бесплатно от 3000 ₽. Зона 3: 450 ₽, минимум 2000 ₽. Выберите зону для расчёта.</p>";
    const fee =
      storedFee ??
      (delivery
        ? zone === "3"
          ? 450
          : subtotal >= 3000
            ? 0
            : zone === "2"
              ? 300
              : 200
        : 0);
    const discount = delivery
      ? promo
        ? Math.floor(subtotal / 10)
        : 0
      : subtotal - Math.floor((subtotal * 9) / 10);
    const rows = [
      ["Блюда", subtotal],
      [
        delivery
          ? "Доставка" + (zone ? " · зона " + zone : "") + " (предварительно)"
          : "Самовывоз",
        fee,
      ],
    ];
    rows.push([
      discount ? (delivery ? "Скидка по промокоду" : "Скидка за самовывоз") : "Скидка",
      -discount,
    ]);
    rows.push([
      delivery ? "Предварительный итог" : "Итого",
      savedTotal ?? subtotal + fee - discount,
    ]);
    return (
      rows
        .map(
          ([label, value]) =>
            `<div class="line"><span>${label}</span><b>${value} ₽</b></div>`,
        )
        .join("") +
      (delivery
        ? "<p>Минимальный заказ " +
          (zone === "3" ? 2000 : 1500) +
          " ₽. Доставка требует подтверждения адреса.</p>"
        : "")
    );
  }
  function calc() {
    let delivery = document.querySelector("[name=mode]").value === "Доставка";
    document
      .querySelectorAll("[data-mode]")
      .forEach((b) =>
        b.setAttribute(
          "aria-pressed",
          String(b.dataset.mode === document.querySelector("[name=mode]").value),
        ),
      );
    if (delivery && !document.querySelector("[name=address]"))
      document.querySelector("#address").innerHTML =
        '<h2 class="panel-heading">Адрес доставки</h2>' +
        "<p>Доставка до 10 км от Учебной, 10. Адрес и возможность доставки требуют подтверждения рестораном. Можно выбрать самовывоз.</p>" +
        zonePicker(true) +
        field("Улица и дом", "address") +
        '<div class="address-extra">' +
        ["Квартира", "Подъезд", "Этаж", "Домофон"]
          .map(
            (s, i) =>
              "<label>" + s + '<input name="extra' + i + '" maxlength="12"></label>',
          )
          .join("") +
        "</div>";
    if (!delivery) document.querySelector("#address").innerHTML = "";
    prepareForms();
    const input = document.querySelector("[name=promo]");
    const code = input.value.trim().toUpperCase();
    const promo = code === "ОСЕНЬ10";
    const error = code && !promo ? "Промокод не найден." : "";
    input.setCustomValidity(error);
    document.querySelector("#checkout-promo").textContent =
      error ||
      (promo
        ? delivery
          ? "Промокод применён: скидка 10% на блюда."
          : "Действует скидка на самовывоз 10%. Промокод с ней не суммируется."
        : "");
    document.querySelector("#total").innerHTML = orderBreakdown(
      sum(),
      delivery,
      promo,
      undefined,
      delivery ? document.querySelector("[name=zone]").value : "0",
    );
  }
  const samples = {
    name: "Гость",
    phone: "00000000000",
    replyTo: "guest@example.invalid",
    address: "Учебная улица, 10",
    street: "Учебная улица, 10",
    comment: "Учебный пример",
    message: "Учебный пример",
  };
  // Формат фиксированных значений API сохраняется для существующих записей.
  const storedGuestName = "Гость Демо";
  const guestName = (name) => (name === storedGuestName ? samples.name : name);
  function prepareForms() {
    for (const f of main.querySelectorAll("form")) {
      const fields = [...f.elements].filter(
        (el) => el.name in samples || /^extra[0-3]$/.test(el.name),
      );
      if (!fields.length) continue;
      for (const el of fields) el.autocomplete = "off";
      if (f.querySelector("[data-fill]")) continue;
      const btn = document.createElement("button");
      btn.type = "button";
      btn.className = "ghost";
      btn.dataset.fill = "";
      btn.textContent = "Подставить пример";
      f.prepend(btn);
      btn.onclick = () => {
        for (const el of f.elements)
          if (Object.hasOwn(samples, el.name)) el.value = samples[el.name];
        if (f.elements.eventDate) f.elements.eventDate.value = today();
        if (f.elements.partySize) f.elements.partySize.value = "8";
        f.dispatchEvent(new Event("input", { bubbles: true }));
      };
    }
  }
  const pages = window.restaurantPages({
    section,
    title,
    photo,
    form,
    contacts,
    phonePattern,
    message,
    consent,
    link,
    details,
    field,
    select,
    routeLink,
    zonePicker,
  });
  function info(page) {
    if (pages[page]) return pages[page]();
    switch (page) {
      case "agreement":
        return section(
          title("Правила заказа и бронирования") +
            ('<div class="panel compact">' +
              '<h2 class="panel-heading">Бронирование</h2>' +
              "<p>Выберите зал, дату, время и количество гостей. Ссылка подтверждения позволяет изменить или отменить бронь. Для группы больше 12 гостей используйте заявку на банкет.</p>" +
              '<h2 class="panel-heading">Заказ</h2>' +
              "<p>Минимальная сумма доставки 1500 ₽. Самовывоз даёт скидку 10%. Оплата при получении. Учебные подтверждения хранятся только в том браузере, где оформлены.</p>" +
              "</div>"),
        );
      default:
        return pages["404"]();
    }
  }
  const demoKey = "basilico-demo-active";
  function demoPage() {
    const active = sessionStorage.getItem(demoKey) === "1";
    return section(
      `<div class="auth-wrap">` +
        `<h1>Гостевой вход</h1>
    <p role="status">${
      active
        ? "Вы вошли как гость"
        : "Попробуйте сайт в этой вкладке. Личные данные для входа не нужны."
    }</p>
    <button type="button" data-demo>${active ? "Выйти" : "Войти как гость"}</button>` +
        `</div>`,
    );
  }
  const designReviews = [
    {
      name: "Мария К.",
      initials: "МК",
      date: "2 ноября 2026",
      rating: 5,
      message:
        "Карбонара отличная, без сливок, как и должно быть. В пятницу вечером шумновато.",
      answer: "Спасибо! Для тихого ужина советуем веранду или VIP-зал.",
    },
    {
      name: "Алексей Н.",
      initials: "АН",
      date: "28 октября 2026",
      rating: 5,
      message: "Брали пиццу в офис, привезли минут за 50, еще горячая.",
      answer: "",
    },
    {
      name: "Ольга С.",
      initials: "ОС",
      date: "19 октября 2026",
      rating: 4,
      message: "Отмечали ДР в VIP-зале, все понравилось. Десертов в меню маловато.",
      answer: "Ольга, спасибо! Скоро добавим пару новых десертов.",
    },
    {
      name: "Дмитрий П.",
      initials: "ДП",
      date: "12 октября 2026",
      rating: 5,
      message: "Ризотто с грибами топ. Вино посоветовали хорошее.",
      answer: "",
    },
    {
      name: "Анна В.",
      initials: "АВ",
      date: "5 октября 2026",
      rating: 3,
      message: "Вкусно, но горячее ждали минут сорок.",
      answer: "Анна, простите за ожидание. Добавили повара на вечер пятницы.",
    },
    {
      name: "Игорь Т.",
      initials: "ИТ",
      date: "30 сентября 2026",
      rating: 5,
      message: "Забирал самовывозом, все было готово вовремя.",
      answer: "",
    },
  ];
  function reviewCard(r) {
    return (
      `<article class="review-card panel">` +
      `<div class="review-author">` +
      `<span aria-hidden="true">${esc(
        r.initials ||
          String(guestName(r.name) || "")
            .trim()
            .split(/\s+/)
            .slice(0, 2)
            .map((word) => word[0])
            .join("")
            .toUpperCase(),
      )}</span>` +
      `<div>` +
      `<h3>${esc(guestName(r.name))}</h3>` +
      `<small>${
        esc(
          r.date ||
            (r.created ? new Date(r.created).toLocaleDateString("ru-RU") : "Отзыв гостя"),
        ) + (designReviews.includes(r) ? " · Из макета" : "")
      }</small>` +
      `</div>` +
      `</div>` +
      `<span class="stars" role="img" aria-label="Оценка ${r.rating} из 5">${projectIcon("Star", 16).repeat(r.rating)}</span>` +
      `<p>${esc(r.message)}</p>${
        r.answer
          ? '<div class="answer"><b>Ответ ресторана</b><p>' + esc(r.answer) + "</p></div>"
          : ""
      }</article>`
    );
  }
  function showReviews(reviews, home = false) {
    const all = [...reviews, ...designReviews];
    const list = home ? all.slice(0, 3) : all;
    return '<div class="grid three">' + list.map(reviewCard).join("") + "</div>";
  }
  const names = {
    booking: "Бронирование",
    order: "Заказ",
    review: "Отзыв",
    banquet: "Заявка на банкет",
    feedback: "Сообщение",
  };
  async function record(token) {
    const res = await window.basilicoRequest("/api/record/" + encodeURIComponent(token));
    if (!res.ok) return info("404");
    const { kind, data: d, status } = await res.json();
    const ref = esc(token.slice(0, 6));
    const actions = `<button data-calendar="${esc(token)}">Добавить в календарь</button> <button class="ghost" data-edit="${esc(token)}">Изменить бронь</button> <button class="ghost" data-cancel="${esc(token)}">Отменить бронь</button>`;
    if (kind === "booking") {
      const active = status === "Подтверждена";
      if (status === "Отменена")
        return section(
          '<article class="panel booking-done"><h1>Пример брони отменён</h1><p>Запись № ' +
            ref +
            " отменена.</p>" +
            link("booking", "Забронировать снова") +
            "</article>",
        );
      return section(
        `<div class="receipt">${progressSteps(3)}<article class="panel booking-done">` +
          `<span class="seal" aria-hidden="true">${projectIcon(active ? "Circle Check" : "X", 44)}</span>` +
          `<h1>${active ? "Пример брони сохранён" : esc(status)}</h1>` +
          `<p>Детали бронирования сохранены в этом браузере. Здесь же можно изменить дату, время или отменить запись</p>` +
          `<dl class="summary">${[
            ["Номер брони", "№ " + ref],
            ["Дата", formatDate(d.slot.slice(0, 10))],
            ["Время", d.slot.slice(11, 16)],
            ["Гостей", d.guests],
            ["Зал", d.hall],
            ["Имя", guestName(d.name)],
          ]
            .map(([a, b]) => `<div><dt>${a}</dt><dd>${esc(b)}</dd></div>`)
            .join("")}</dl>` +
          `<div class="actions">${active ? actions : ""}</div>` +
          `<p class="info-note">Учебный телефон <span class="demo-phone">+7 (000) 000-00-00</span>.</p>` +
          `</article>` +
          `</div>`,
      );
    }
    if (kind === "order") {
      const stages =
        d.mode === "Самовывоз"
          ? ["Принят", "Готовится", "Готов к выдаче", "Выдан"]
          : ["Принят", "Готовится", "Передан курьеру", "Доставлен"];
      return section(
        title("Пример заказа № " + ref) +
          (`<div class="split">` +
            `<article class="panel">` +
            `<small>Этапы оформления</small>` +
            `<h2>Реальный заказ не отправлен</h2>` +
            `<p>Пример сохранён только в этом браузере.</p>` +
            `<ol class="timeline">${stages
              .map(
                (x, i) =>
                  `<li class="${i <= stages.indexOf(status) ? "done" : ""}">${x}</li>`,
              )
              .join("")}</ol>` +
            `<p class="info-note">${esc(d.mode)} · ${esc(d.payment)}<br>${esc(d.requested || "Как можно скорее")}</p>` +
            `</article>` +
            `<aside>` +
            `<h3>Состав заказа</h3>${Object.entries(d.items)
              .map(
                ([id, q]) =>
                  `<div class="line entry">` +
                  `<span>${dish(id)[1]} × ${q}</span>` +
                  `<b>${(d.prices?.[id] ?? dish(id)[4]) * q} ₽</b>` +
                  `</div>`,
              )
              .join("")}${
              d.prices
                ? orderBreakdown(
                    Object.entries(d.items).reduce(
                      (sum, [id, q]) => sum + d.prices[id] * q,
                      0,
                    ),
                    d.mode === "Доставка",
                    d.promo === "ОСЕНЬ10",
                    d.total,
                    d.zone,
                    d.fee,
                  )
                : "<h3>Итого " + d.total + " ₽</h3>"
            }<button data-repeat="${esc(token)}">Повторить заказ</button>` +
            `</aside>` +
            `</div>`),
      );
    }
    return section(
      `<div class="panel receipt">` +
        `<small>${names[kind]} № ${ref}</small>` +
        `<h1>Пример сохранён</h1>` +
        `<p>Данные остались в этом браузере и никуда не отправлены.</p>` +
        `<p>${esc(guestName(d.name))}</p>` +
        `<a href="#home">На главную</a>` +
        `</div>`,
    );
  }
  function dishDialog(d) {
    const carbonara = d[0] === "carbonara";
    return (
      catalogue() +
      (`<dialog class="dish-dialog" aria-labelledby="dish-name">` +
        `<div class="dish-layout ${carbonara ? "detailed" : "compact-dish"}">` +
        `<div class="dish-media">${photo(d[0], d[1])}</div>` +
        `<div class="dish-copy">` +
        `<div class="line">` +
        `<div class="dish-badges">${
          carbonara
            ? '<span class="hit">' + projectIcon("Star", 14) + "Хит недели</span>"
            : ""
        }<span>${projectIcon("Leaf", 14)}${d[2]}</span>` +
        `</div>` +
        `<a class="close" href="#menu" aria-label="Закрыть карточку">${projectIcon("X", 20)}</a>` +
        `</div>` +
        `<div class="dish-heading">` +
        `<h2 id="dish-name">${d[1]}</h2>${
          carbonara
            ? `<div class="dish-score">` +
              `<span class="vector-stars">${projectIcon("Star", 16).repeat(5)}</span>4,9 · 312 оценок</div>`
            : ""
        }</div>${
          carbonara
            ? "<p>Классическая римская паста: соус из желтков и пекорино без сливок, хрустящий гуанчале и много чёрного перца.</p>"
            : ""
        }<div class="dish-ingredients">` +
        `<h3>Состав</h3>` +
        `<p>${
          carbonara
            ? "Спагетти из твёрдых сортов пшеницы, гуанчале, желток, пекорино романо, пармезан, чёрный перец."
            : d[3]
        }</p>` +
        `</div>${
          carbonara
            ? '<div class="nutrients">' +
              "<span>" +
              "<b>620</b> ккал</span>" +
              "<span>" +
              "<b>24 г</b> белки</span>" +
              "<span>" +
              "<b>28 г</b> жиры</span>" +
              "<span>" +
              "<b>64 г</b> углеводы</span>" +
              "</div>" +
              '<div class="dish-allergens">' +
              "<b>Аллергены:</b>" +
              "<span>Глютен</span>" +
              "<span>Яйцо</span>" +
              "<span>Лактоза</span>" +
              "</div>"
            : ""
        }<div class="dish-portion">${
          carbonara
            ? `<fieldset>` +
              `<legend>Размер порции</legend>` +
              `<label>` +
              `<input type="radio" name="dish-portion" value="carbonara" checked> Обычная · ${d[5]}</label>` +
              `<label>` +
              `<input type="radio" name="dish-portion" value="carbonara-large"> Большая · 450 г　+250 ₽</label>` +
              `</fieldset>`
            : `<p><b>Порция</b>　${d[5]}</p>`
        }<input type="hidden" id="portion" value="${d[0]}">` +
        `</div>` +
        `<div class="dish-actions">` +
        `<div class="dish-counter" role="group" aria-label="Количество порций">` +
        `<button type="button" data-qty="-1" aria-label="Уменьшить количество">−</button>` +
        `<input id="dish-qty" aria-label="Количество" type="number" min="1" max="30" required value="1">` +
        `<button type="button" data-qty="1" aria-label="Увеличить количество">+</button>` +
        `</div>` +
        `<button data-dish-order ${d[6] ? "" : "disabled"}>${projectIcon("Shopping Bag", 20)}<span>${d[6] ? "В корзину · " + d[4] + " ₽" : "Нет в наличии"}</span>` +
        `</button>` +
        `</div>` +
        `</div>` +
        `</div>` +
        `</dialog>`)
    );
  }
  let version = 0;
  let contactFields = null;
  let menuOrigin = "";
  document.addEventListener(
    "click",
    (event) => {
      const link = event.target.closest('a[href^="#dish/"]');
      if (
        !link ||
        main.dataset.page !== "menu" ||
        event.ctrlKey ||
        event.metaKey ||
        event.shiftKey ||
        event.altKey
      )
        return;
      const menuView = {
        query: document.querySelector("#search").value,
        sort: document.querySelector("#sort").value,
        foods: [...document.querySelectorAll("[name=food]:checked")].map(
          (el) => el.value,
        ),
        y: scrollY,
        focus: link.hash,
      };
      history.replaceState({ ...history.state, menuView }, "");
      menuOrigin = location.hash;
    },
    true,
  );
  function closeDish() {
    if (history.state?.menuOrigin) history.back();
    else location.replace("#menu");
  }
  async function render() {
    let v = ++version;
    let [page, arg] = location.hash.slice(1).split("/").map(decodeURIComponent);
    if (page === "main") {
      main.focus();
      return;
    }
    page =
      page ||
      (location.pathname === "/" || location.pathname === "/index.html" ? "home" : "404");
    let html;
    if (["account", "login", "register", "profile"].includes(page)) {
      history.replaceState(null, "", "#demo");
      page = "demo";
    }
    // Храним введённые поля только на время переходов внутри бронирования.
    const previousForm = main.querySelector(".contacts-step");
    if (page !== "booking") {
      contactFields = null;
    } else if (!arg && previousForm) {
      contactFields = Object.fromEntries(new FormData(previousForm));
      for (const box of previousForm.querySelectorAll('input[type="checkbox"][name]')) {
        contactFields[box.name] = box.checked ? "on" : "";
      }
    }
    switch (page) {
      case "home":
        html = home();
        break;
      case "menu":
        html = catalogue(arg);
        break;
      case "booking":
        html = booking(arg);
        break;
      case "cart":
        html = basket();
        break;
      case "checkout":
        html = checkout();
        break;
      case "demo":
        html = demoPage();
        break;
      case "record":
        html = await record(arg);
        break;
      case "dish": {
        const d = dish(arg);
        html = d ? dishDialog(d) : info("404");
        break;
      }
      default:
        html = info(page);
    }
    if (v !== version) return;
    document.querySelectorAll("header nav a").forEach((a) => {
      if (
        a.hash ===
        "#" +
          ({
            dish: "menu",
            cart: "delivery",
            checkout: "delivery",
            record: html.includes("booking-done")
              ? "booking"
              : html.includes("timeline")
                ? "delivery"
                : "",
          }[page] ?? page)
      )
        a.setAttribute("aria-current", a.hash === "#" + page ? "page" : "location");
      else a.removeAttribute("aria-current");
    });
    main.dataset.page = page;
    main.innerHTML = html;
    prepareForms();
    if (page === "home") {
      const reviews = await window.basilicoRequest("/api/reviews").then((r) => r.json());
      if (v !== version) return;
      const area = document.createElement("div");
      area.innerHTML = section(
        '<div class="line">' +
          "<h2>Отзывы гостей</h2>" +
          '<div class="home-rating">' +
          "<strong>4,8</strong>" +
          "<div>" +
          '<span class="stars">' +
          projectIcon("Star", 20).repeat(5) +
          "</span><small>1 200 отзывов</small></div></div></div>" +
          showReviews(reviews, true) +
          link("reviews", "Все отзывы", true),
        true,
      );
      main.insertBefore(area, main.lastElementChild);
    }
    if (page === "reviews") {
      const reviews = await window.basilicoRequest("/api/reviews").then((r) => r.json());
      if (v !== version) return;
      document.querySelector("#published").innerHTML =
        `<div class="rating-summary panel">` +
        `<strong>4,8</strong>` +
        `<div>` +
        `<span class="stars">${projectIcon("Star", 20).repeat(5)}</span>` +
        `<p>1 200 отзывов · рейтинг из макета</p>` +
        `</div>` +
        `<button data-jump="review-form">Оставить отзыв</button>` +
        `</div>` +
        `<label class="review-order">Порядок отзывов <span>` +
        `<select id="review-sort">` +
        `<option value="date">Сначала новые</option>` +
        `<option value="high">Высокая оценка</option>` +
        `<option value="low">Низкая оценка</option>` +
        `</select>${projectIcon("Chevron Down", 18)}</span>` +
        `</label>` +
        `<div id="review-list" class="grid three">` +
        `</div>`;
      const newest = [...reviews].sort((a, b) =>
        (b.created || "").localeCompare(a.created || ""),
      );
      const months = [
        "января",
        "февраля",
        "марта",
        "апреля",
        "мая",
        "июня",
        "июля",
        "августа",
        "сентября",
        "октября",
        "ноября",
        "декабря",
      ];
      const stamp = (r) => {
        if (r.created) return Date.parse(r.created);
        if (!r.date) return 0;
        const [d, m, y] = r.date.split(" ");
        return new Date(+y, months.indexOf(m), +d).getTime();
      };
      const items = [...newest, ...designReviews].sort((a, b) => stamp(b) - stamp(a));
      const draw = () => {
        const key = document.querySelector("#review-sort").value;
        const sorted = items.slice();
        if (key !== "date")
          sorted.sort((a, b) => (key === "high" ? -1 : 1) * (a.rating - b.rating));
        document.querySelector("#review-list").innerHTML = sorted
          .map(reviewCard)
          .join("");
      };
      document.querySelector("#review-sort").onchange = draw;
      draw();
    }
    if (page === "menu") {
      const state = history.state?.menuView;
      if (state) {
        document.querySelector("#search").value = state.query;
        document.querySelector("#sort").value = state.sort;
        document
          .querySelectorAll("[name=food]")
          .forEach((el) => (el.checked = state.foods.includes(el.value)));
      }
      filter(arg, state?.query || "");
      if (state)
        main
          .querySelector('a[href="' + CSS.escape(state.focus) + '"]')
          ?.focus({ preventScroll: true });
    }
    if (page === "dish" && main.querySelector("dialog")) {
      filter();
      const dialog = main.querySelector("dialog");
      dialog.showModal();
      if (menuOrigin) {
        history.replaceState({ ...history.state, menuOrigin }, "");
        menuOrigin = "";
      }
      dialog.querySelector(".close").onclick = (e) => {
        e.preventDefault();
        closeDish();
      };
      dialog.addEventListener("cancel", (e) => {
        e.preventDefault();
        closeDish();
      });
      const qty = dialog.querySelector("#dish-qty"),
        portion = dialog.querySelector("#portion");
      const update = () => {
        const d = dish(portion.value);
        if (d[6])
          dialog.querySelector("[data-dish-order] span").textContent =
            "В корзину · " + d[4] * (Number(qty.value) || 1) + " ₽";
      };
      qty.oninput = update;
      dialog.querySelectorAll("[name=dish-portion]").forEach(
        (option) =>
          (option.onchange = () => {
            portion.value = option.value;
            update();
          }),
      );
      dialog.querySelectorAll("[data-qty]").forEach(
        (b) =>
          (b.onclick = () => {
            qty.value = Math.max(
              1,
              Math.min(30, Number(qty.value || 1) + Number(b.dataset.qty)),
            );
            update();
          }),
      );
    }
    if (page === "booking") {
      for (const [k, val] of Object.entries(
        arg === "contacts" ? { ...draft, ...contactFields } : draft,
      )) {
        const control = main.querySelector("form")?.elements.namedItem(k);
        if (control) {
          if (control.type === "checkbox") control.checked = val === "on";
          else control.value = val;
        }
      }
      if (arg !== "contacts" && editing)
        main.querySelector("h1").textContent = "Изменение брони";
    }
    if (page === "booking" && main.querySelector(".contacts-step")) {
      const f = main.querySelector(".contacts-step");
      const validate = () => {
        const phone = f.elements.phone;
        const ok =
          /^[+0-9 ()-]+$/.test(phone.value) &&
          phone.value.replace(/\D/g, "").length === 11;
        phone.setCustomValidity(ok ? "" : "Нужно 11 цифр");
        phone.setAttribute("aria-invalid", String(!!phone.value && !ok));
        document.getElementById("phone-help").textContent =
          phone.value && !ok
            ? "Неверный номер: нужно 11 цифр"
            : "Введите номер из 11 цифр";
        f.querySelector("[type=submit]").disabled = !f.checkValidity();
      };
      f.addEventListener("input", validate);
      validate();
    }
    if (page === "booking" && main.querySelector("form[data-form=slot]")) {
      const { bookingCalendar } = await import("./calendar.js");
      if (v !== version) return;
      await bookingCalendar(main.querySelector("form"), editing);
    }
    if (page === "cart") cartTotal();
    if (page !== "booking") editing = null;
    if (document.querySelector("[name=mode]")) {
      document.querySelector("[name=mode]").value =
        chosen() === "0" ? "Самовывоз" : "Доставка";
      document.querySelector("[name=promo]").value =
        sessionStorage.getItem("basilico-code") || "";
      calc();
    }
    document.title =
      ((
        main.querySelector("#dish-name") || main.querySelector("h1")
      )?.innerText?.replaceAll("\n", " ") || "Главная") + " · Базилико";
    document.querySelector("meta[name=description]").content =
      (main.querySelector("h1")?.textContent.trim() || "Главная") +
      ". Ресторан Базилико. Меню, корзина и выбор столика.";
    if (page === "banquet" && arg === "menu") {
      document.querySelector("#banquet-menu")?.scrollIntoView();
      return;
    }
    if (page === "offers" && arg && ["minestrone", "diavola", "wine"].includes(arg)) {
      document.getElementById("offer-" + arg)?.scrollIntoView();
      return;
    }
    window.scrollTo({
      top: page === "menu" ? history.state?.menuView?.y || 0 : 0,
      behavior: "instant",
    });
  }
  async function post(kind, data) {
    let res = await window.basilicoRequest("/api/" + kind, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(data),
    });
    let result = await res.json();
    if (!res.ok) throw Error(result.error);
    return result;
  }
  document.addEventListener("input", (e) => {
    if (e.target.name === "promo") {
      sessionStorage.setItem(
        "basilico-code",
        e.target.value.trim().toUpperCase() === "ОСЕНЬ10" ? "ОСЕНЬ10" : "",
      );
      calc();
    }
    if (e.target.id === "search")
      filter(decodeURIComponent(location.hash.split("/")[1] || ""), e.target.value);
  });
  document.addEventListener("change", (e) => {
    if (e.target.name === "zone") {
      sessionStorage.setItem("order-zone", e.target.value);
      if (main.dataset.page === "cart") cartTotal();
      else if (main.dataset.page === "checkout") calc();
    }
    if (e.target.name === "mode") calc();
    if (e.target.name === "food" || e.target.id === "sort")
      filter(
        decodeURIComponent(location.hash.split("/")[1] || ""),
        document.querySelector("#search").value,
      );
  });
  document.addEventListener("click", async (e) => {
    let b = e.target.closest("button");
    if (!b) return;
    if (b.hasAttribute("data-demo")) {
      if (sessionStorage.getItem(demoKey) === "1") sessionStorage.removeItem(demoKey);
      else sessionStorage.setItem(demoKey, "1");
      await render();
      main.querySelector("[data-demo]").focus();
      return;
    }
    if (b.dataset.mode) {
      if (b.dataset.mode === "Самовывоз") sessionStorage.setItem("order-zone", "0");
      document.querySelector("[name=mode]").value = b.dataset.mode;
      calc();
      return;
    }
    if (b.dataset.package) {
      document.querySelector("#banquet-form [data-fill]")?.click();
      return;
    }
    if (b.dataset.remove) {
      delete cart[b.dataset.remove];
      save();
      render();
      return;
    }
    if (b.hasAttribute("data-apply")) {
      const code = document.getElementById("cart-code").value.trim().toUpperCase();
      const accepted = code === "ОСЕНЬ10";
      sessionStorage.setItem("basilico-code", accepted ? code : "");
      cartTotal();
      document.getElementById("promo-result").textContent = accepted
        ? "Промокод принят. Скидка 10% при доставке."
        : code
          ? "Промокод не найден."
          : "Промокод сброшен.";
      return;
    }
    if (b.hasAttribute("data-dish-order")) {
      const qty = document.querySelector("#dish-qty");
      if (!qty.reportValidity()) return;
      const id = document.querySelector("#portion").value;
      cart[id] = Math.min(30, (cart[id] || 0) + Number(qty.value));
      save();
      closeDish();
      notify("Корзина обновлена");
      return;
    }
    if (b.dataset.jump) {
      document.getElementById(b.dataset.jump)?.scrollIntoView();
      return;
    }
    if (b.dataset.enlarge) {
      const tiles = [...b.closest(".grid").querySelectorAll("[data-enlarge]")];
      let i = tiles.indexOf(b);
      const dialog = document.createElement("dialog");
      dialog.className = "lightbox";
      dialog.setAttribute("aria-label", "Фотогалерея");
      dialog.innerHTML =
        '<button aria-label="Закрыть">' +
        projectIcon("X") +
        ("</button>" +
          '<div class="large-photo">' +
          "</div>" +
          '<div class="photo-controls">' +
          '<button aria-label="Предыдущее фото">') +
        projectIcon("Chevron Down") +
        '</button><button aria-label="Следующее фото">' +
        projectIcon("Chevron Down") +
        "</button></div>";
      const show = (step) => {
        i = (i + step + tiles.length) % tiles.length;
        dialog.querySelector(".large-photo").innerHTML = photo(
          tiles[i].dataset.enlarge,
          tiles[i].innerText,
        );
      };
      document.body.append(dialog);
      show(0);
      dialog.addEventListener("close", () => {
        dialog.remove();
        b.focus();
      });
      dialog.querySelector("button").onclick = () => dialog.close();
      dialog
        .querySelectorAll(".photo-controls button")
        .forEach((btn, index) => (btn.onclick = () => show(index ? 1 : -1)));
      dialog.onkeydown = (e) => {
        if (e.key === "ArrowLeft" || e.key === "ArrowRight") {
          e.preventDefault();
          show(e.key === "ArrowLeft" ? -1 : 1);
        }
      };
      dialog.showModal();
      return;
    }

    if (b.dataset.slide) {
      const row = document.querySelector("#popular");
      const first = row.firstElementChild;
      row.scrollBy({
        left:
          Number(b.dataset.slide) *
          (first.getBoundingClientRect().width + parseFloat(getComputedStyle(row).gap)),
        behavior: matchMedia("(prefers-reduced-motion: reduce)").matches
          ? "instant"
          : "smooth",
      });
      return;
    }
    let id = b.dataset.add || b.dataset.minus;
    if (id) {
      cart[id] = Math.min(30, (cart[id] || 0) + (b.dataset.add ? 1 : -1));
      if (!cart[id]) delete cart[id];
      save();
      if (location.hash === "#cart") render();
      else notify("Корзина обновлена");
    }
    if (b.dataset.calendar) {
      const res = await window.basilicoRequest(
        "/api/record/" + encodeURIComponent(b.dataset.calendar),
      );
      const { data } = await res.json();
      const date = new Date(data.slot);
      const stamp = (d) =>
        d
          .toISOString()
          .replace(/[-:]/g, "")
          .replace(/\.\d{3}/, "");
      const lines = [
        "BEGIN:VCALENDAR",
        "VERSION:2.0",
        "PRODID:-//Basilico//Booking//RU",
        "BEGIN:VEVENT",
        "UID:" + b.dataset.calendar + "@basilico.local",
        "DTSTAMP:" + stamp(new Date()),
        "DTSTART:" + stamp(date),
        "DTEND:" + stamp(new Date(date.getTime() + 7200000)),
        "SUMMARY:Пример бронирования в Базилико",
        "LOCATION:Москва Никольская 10",
        "END:VEVENT",
        "END:VCALENDAR",
      ];
      const url = URL.createObjectURL(
        new Blob([lines.join("\r\n") + "\r\n"], {
          type: "text/calendar;charset=utf-8",
        }),
      );
      const a = document.createElement("a");
      a.href = url;
      a.download = "basilico.ics";
      a.click();
      setTimeout(() => URL.revokeObjectURL(url), 1000);
      return;
    }
    if (b.dataset.repeat || b.dataset.edit) {
      const token = b.dataset.repeat || b.dataset.edit;
      const res = await window.basilicoRequest(
        "/api/record/" + encodeURIComponent(token),
      );
      if (!res.ok) return notify("Запись не найдена");
      const { data } = await res.json();
      if (b.dataset.repeat) {
        cart = { ...data.items };
        save();
        go("cart");
      } else {
        editing = token;
        draft = {
          date: data.slot.slice(0, 10),
          time: data.slot.slice(11, 16),
          guests: data.guests,
          hall: data.hall,
          name: guestName(data.name),
          phone: data.phone,
          comment: data.comment || "",
          child: data.child ? "on" : "",
        };
        go("booking");
      }
      return;
    }
    if (b.dataset.cancel && confirm("Отменить эту бронь?")) {
      try {
        await post("cancel", { token: b.dataset.cancel });
        render();
      } catch (err) {
        notify(err.message);
      }
    }
  });
  document.addEventListener("submit", async (e) => {
    let f = e.target;
    if (!f.dataset.form) return;
    e.preventDefault();
    let data = Object.fromEntries(new FormData(f)),
      kind = f.dataset.form;
    if (kind === "slot") {
      draft = { ...draft, ...data };
      go("booking/contacts");
      return;
    }
    if (kind === "booking")
      data = { ...draft, ...data, child: data.child || "", edit: editing };
    if (kind === "order") data.items = cart;
    let b = f.querySelector("button[type=submit],button:not([type])");
    const showConfirmation = ["review", "banquet", "feedback"].includes(kind);
    if (showConfirmation && b.disabled) return;
    b.disabled = true;
    try {
      // Store only sample contacts and free text in local practice records.
      for (const key of ["name", "phone", "replyTo", "message", "comment", "address"]) {
        if (data[key]) data[key] = samples[key];
      }
      for (const key of Object.keys(data)) {
        if (/^extra[0-3]$/.test(key)) delete data[key];
      }
      if (data.name === samples.name) data.name = storedGuestName;
      if (data.replyTo === samples.replyTo) data.replyTo = "demo@example.invalid";
      let { token } = await post(kind, data);
      if (showConfirmation) {
        if (!f.isConnected) return;
        f.reset();
        f.querySelector(".error").textContent = "";
        const dialog = main.querySelector(".form-success");
        dialog.addEventListener("close", () => b.focus(), { once: true });
        dialog.showModal();
        return;
      }
      if (kind === "booking") {
        editing = null;
        draft = {};
      }
      if (kind === "order") {
        cart = {};
        sessionStorage.removeItem("basilico-code");
        save();
      }
      go("record/" + token);
    } catch (err) {
      f.querySelector(".error").textContent = err.message;
    } finally {
      b.disabled = false;
    }
  });
  window.addEventListener("hashchange", render);
  save();
  await render();
})().catch(console.error);

document.addEventListener("click", (e) => {
  if (!e.target.closest("[data-clear-food]")) return;
  document.querySelectorAll("[name=food]").forEach((box) => (box.checked = false));
  const sort = document.querySelector("#sort");
  sort.value = "";
  sort.dispatchEvent(new Event("change", { bubbles: true }));
});

document.addEventListener("keydown", (e) => {
  if (e.target.id === "search" && e.key === "Escape") {
    e.preventDefault();
    e.target.value = "";
    e.target.dispatchEvent(new Event("input", { bubbles: true }));
  }
});

const navToggle = document.querySelector(".nav-toggle");
const siteNav = document.querySelector("#site-nav");
function closeNavigation() {
  navToggle.setAttribute("aria-expanded", "false");
}
navToggle.addEventListener("click", () => {
  navToggle.setAttribute(
    "aria-expanded",
    String(navToggle.getAttribute("aria-expanded") !== "true"),
  );
});
siteNav.addEventListener("click", closeNavigation);
window.addEventListener("hashchange", closeNavigation);
window.matchMedia("(max-width: 620px)").addEventListener("change", closeNavigation);
document.addEventListener("keydown", (event) => {
  if (event.key === "Escape" && navToggle.getAttribute("aria-expanded") === "true") {
    closeNavigation();
    navToggle.focus();
  }
});
