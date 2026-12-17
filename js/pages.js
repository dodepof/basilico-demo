const projectPaths = {
  Calendar:
    '<path d="M8 2v4"/>' +
    '<path d="M16 2v4"/>' +
    '<rect width="18" height="18" x="3" y="4" rx="2"/>' +
    '<path d="M3 10h18"/>',
  Users:
    '<path d="M16 21v-2a4 4 0 0 0-4-4H6a4 4 0 0 0-4 4v2"/>' +
    '<circle cx="9" cy="7" r="4"/>' +
    '<path d="M22 21v-2a4 4 0 0 0-3-3.87"/>' +
    '<path d="M16 3.13a4 4 0 0 1 0 7.75"/>',
  Briefcase:
    '<rect width="20" height="14" x="2" y="7" rx="2" ry="2"/>' +
    '<path d="M16 21V5a2 2 0 0 0-2-2h-4a2 2 0 0 0-2 2v16"/>',
  Heart:
    '<path d="M19 14c1.49-1.46 3-3.21 3-5.5A5.5 5.5 0 0 0 16.5 3c-1.76 0-3 .5-4.5 2-1.5-1.5-2.74-2-4.5-2A5.5 5.5 0 0 0 2 8.5c0 2.3 1.5 4.05 3 5.5l7 7Z"/>',
  Cake:
    '<path d="M20 21v-8a2 2 0 0 0-2-2H6a2 2 0 0 0-2 2v8"/>' +
    '<path d="M4 16s.5-1 2-1 2.5 2 4 2 2.5-2 4-2 2.5 2 4 2 2-1 2-1"/>' +
    '<path d="M2 21h20"/>' +
    '<path d="M7 8v3"/>' +
    '<path d="M12 8v3"/>' +
    '<path d="M17 8v3"/>' +
    '<path d="M7 4h.01"/>' +
    '<path d="M12 4h.01"/>' +
    '<path d="M17 4h.01"/>',
  Wifi:
    '<path d="M12 20h.01"/>' +
    '<path d="M2 8.82a15 15 0 0 1 20 0"/>' +
    '<path d="M5 12.859a10 10 0 0 1 14 0"/>' +
    '<path d="M8.5 16.429a5 5 0 0 1 7 0"/>',
  Baby:
    '<path d="M9 12h.01"/>' +
    '<path d="M15 12h.01"/>' +
    '<path d="M10 16c.5.3 1.2.5 2 .5s1.5-.2 2-.5"/>' +
    '<path d="M19 6.3a9 9 0 0 1 1.8 3.9 2 2 0 0 1 0 3.6 9 9 0 0 1-17.6 0 2 2 0 0 1 0-3.6A9 9 0 0 1 12 3c2 0 3.5 1.1 3.5 2.5s-.9 2.5-2 2.5c-.8 0-1.5-.4-1.5-1"/>',
  Parking:
    '<rect width="18" height="18" x="3" y="3" rx="2"/><path d="M9 17V7h4a3 3 0 0 1 0 6H9"/>',
  Mail: '<rect width="20" height="16" x="2" y="4" rx="2"/><path d="m22 7-8.97 5.7a1.94 1.94 0 0 1-2.06 0L2 7"/>',
  "Circle Check": '<circle cx="12" cy="12" r="10"/><path d="m9 12 2 2 4-4"/>',
  Leaf:
    '<path d="M11 20A7 7 0 0 1 9.8 6.1C15.5 5 17 4.48 19 2c1 2 2 4.18 2 8 0 5.5-4.78 10-10 10Z"/>' +
    '<path d="M2 21c0-3 1.85-5.36 5.08-6C9.5 14.52 12 13 13 12"/>',
  "Shopping Bag":
    '<path d="M6 2 3 6v14a2 2 0 0 0 2 2h14a2 2 0 0 0 2-2V6l-3-4Z"/>' +
    '<path d="M3 6h18"/>' +
    '<path d="M16 10a4 4 0 0 1-8 0"/>',
  X: '<path d="M18 6 6 18"/><path d="m6 6 12 12"/>',
  "Map Pin":
    '<path d="M20 10c0 6-8 12-8 12s-8-6-8-12a8 8 0 0 1 16 0Z"/><circle cx="12" cy="10" r="3"/>',
  Clock: '<circle cx="12" cy="12" r="10"/><polyline points="12 6 12 12 16 14"/>',
  Wallet:
    '<path d="M19 7V4a1 1 0 0 0-1-1H5a2 2 0 0 0 0 4h15a1 1 0 0 1 1 1v4h-3a2 2 0 0 0 0 4h3a1 1 0 0 0 1-1v-2"/>' +
    '<path d="M3 5v14a2 2 0 0 0 2 2h15a1 1 0 0 0 1-1v-4"/>',
  Phone:
    '<path d="M22 16.92v3a2 2 0 0 1-2.18 2 19.79 19.79 0 0 1-8.63-3.07 19.5 19.5 0 0 1-6-6 19.79 19.79 0 0 1-3.07-8.67A2 2 0 0 1 4.11 2h3a2 2 0 0 1 2 1.72 12.84 12.84 0 0 0 .7 2.81 2 2 0 0 1-.45 2.11L8.09 9.91a16 16 0 0 0 6 6l1.27-1.27a2 2 0 0 1 2.11-.45 12.84 12.84 0 0 0 2.81.7A2 2 0 0 1 22 16.92z"/>',
  Wine:
    '<path d="M8 22h8"/>' +
    '<path d="M7 10h10"/>' +
    '<path d="M12 15v7"/>' +
    '<path d="M12 15a5 5 0 0 0 5-5c0-2-.5-4-2-8H9c-1.5 4-2 6-2 8a5 5 0 0 0 5 5Z"/>',
  Star: '<polygon points="12 2 15.09 8.26 22 9.27 17 14.14 18.18 21.02 12 17.77 5.82 21.02 7 14.14 2 9.27 8.91 8.26 12 2"/>',
  "Arrow Right": '<path d="M5 12h14"/><path d="m12 5 7 7-7 7"/>',
  Check: '<path d="M20 6 9 17l-5-5"/>',
  Truck:
    '<path d="M14 18V6a2 2 0 0 0-2-2H4a2 2 0 0 0-2 2v11a1 1 0 0 0 1 1h2"/>' +
    '<path d="M15 18H9"/>' +
    '<path d="M19 18h2a1 1 0 0 0 1-1v-3.65a1 1 0 0 0-.22-.624l-3.48-4.35A1 1 0 0 0 17.52 8H14"/>' +
    '<circle cx="17" cy="18" r="2"/>' +
    '<circle cx="7" cy="18" r="2"/>',
  Percent:
    '<line x1="19" x2="5" y1="5" y2="19"/>' +
    '<circle cx="6.5" cy="6.5" r="2.5"/>' +
    '<circle cx="17.5" cy="17.5" r="2.5"/>',
  Trash:
    '<path d="M3 6h18"/>' +
    '<path d="M19 6v14c0 1-1 2-2 2H7c-1 0-2-1-2-2V6"/>' +
    '<path d="M8 6V4c0-1 1-2 2-2h4c1 0 2 1 2 2v2"/>',
  Search: '<circle cx="11" cy="11" r="8"/><path d="m21 21-4.3-4.3"/>',
  Info: '<circle cx="12" cy="12" r="10"/><path d="M12 16v-4"/><path d="M12 8h.01"/>',
  "Chevron Down": '<path d="m6 9 6 6 6-6"/>',
};
function projectIcon(name, size = 20) {
  return `<svg aria-hidden="true" width="${size}" height="${size}" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">${projectPaths[name]}</svg>`;
}
window.restaurantPages = function ({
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
}) {
  const grid = (items, three = false) =>
    `<div class="grid ${three ? "three" : ""}">${items
      .map(([n, t]) => `<article class="panel"><h3>${n}</h3><p>${t}</p></article>`)
      .join("")}</div>`;
  const tiles = [
    ["hall1", "Основной зал", "40 мест"],
    ["veranda", "Веранда", "12 мест"],
    ["vip", "VIP-зал", "8 мест"],
    ["oven", "Дровяная печь", "450 °C"],
    ["cellar", "Винный шкаф", "120 позиций"],
    ["event", "Банкет", "до 60 гостей"],
  ];
  const gallery = (items) =>
    `<div class="grid three">${items
      .map(
        ([key, name, text]) =>
          `<button class="gallery-tile" type="button" data-enlarge="${key}" aria-label="Открыть фото: ${name}">${photo(key, name)}<span>` +
          `<strong>${name}</strong>` +
          `<small>${text}</small>` +
          `</span>` +
          `</button>`,
      )
      .join("")}</div>`;
  const hero = (tag, head, sub, actions = "") =>
    `<section class="subhero">` +
    `<div class="wrap">` +
    `<small>${tag}</small>` +
    `<h1>${head}</h1>` +
    `<p>${sub}</p>${actions}</div>` +
    `</section>`;
  const steps = () =>
    `<ol class="order-steps">${[
      ["Выберите блюда", "Добавьте блюда в корзину из меню на сайте."],
      ["Укажите адрес", "Возможность доставки подтвердит ресторан."],
      ["Подтвердите заказ", "Оплата при получении."],
      ["Следите за статусом", "Откройте ссылку на свой заказ."],
    ]
      .map(
        ([title, text], i) =>
          `<li><span>${i + 1}</span><h3>${title}</h3><p>${text}</p></li>`,
      )
      .join("")}</ol>`;

  const featureIcons = (rows) =>
    `<div class="grid feature-icons">${rows
      .map(
        ([ic, title, text]) =>
          `<article class="panel">` +
          `<span class="icon-disc">${projectIcon(ic, 24)}</span>` +
          `<h3>${title}</h3>` +
          `<p>${text}</p>` +
          `</article>`,
      )
      .join("")}</div>`;
  const tick = (text) => `<li><span>${projectIcon("Check", 14)}</span>${text}</li>`;
  const about = () =>
    hero(
      "О ресторане",
      "Маленькая Италия на Никольской",
      "Мы открылись в 2019 году, чтобы в центре Москвы можно было поесть пасту, как в римской траттории: просто, вкусно и без спешки.",
    ) +
    section(
      `<div class="banquet-feature">` +
        `<div>` +
        `<h2>Траттория, где готовят при вас</h2>` +
        `<p>Пасту делаем каждое утро из итальянской муки и фермерских яиц. Пиццу печём в дровяной печи при 450 °C, она готовится за 90 секунд. Сыры, ветчину и вино привозим напрямую от небольших производителей.</p>` +
        `</div>${photo("oven2", "Пицца из печи", "wide photo")}</div>`,
    ) +
    section(
      "<h2>Фотогалерея</h2><p>Фото открываются на весь экран, их можно листать.</p>" +
        gallery(tiles),
      true,
    ) +
    section(
      "<h2>Удобства для гостей</h2>" +
        featureIcons([
          ["Baby", "Детям", "Детские стулья, раскраски и детское меню."],
          ["Wifi", "Wi-Fi", "Бесплатный быстрый интернет во всех залах."],
          ["Parking", "Парковка", "Городская парковка на соседних улицах."],
          ["Wine", "Сомелье", "По вечерам поможет выбрать вино."],
        ]),
    ) +
    (`<section class="darkband">` +
      `<div class="wrap line">` +
      `<div>` +
      `<h2>Ждём вас в гости</h2>` +
      `<p>Бронь занимает пару минут.</p>` +
      `</div>` +
      `<div>${link(
        "booking",
        projectIcon("Calendar", 20) + " Забронировать стол",
      )} ${link("menu", "Смотреть меню", true)}</div>` +
      `</div>` +
      `</section>`);
  const confirmation = (title, note) =>
    '<dialog class="form-success" aria-labelledby="success-title" aria-describedby="success-note">' +
    projectIcon("Circle Check", 48) +
    `<h2 id="success-title">${title}</h2>` +
    `<p id="success-note">${note}</p>` +
    '<form method="dialog"><button autofocus>Готово</button></form>' +
    "</dialog>";
  const banquet = () =>
    hero(
      "Банкеты и мероприятия",
      "Праздник под ключ до 60 гостей",
      "Дни рождения, свадьбы, корпоративы и деловые ужины. Составим меню, украсим зал и подготовим торт.",
      '<button data-jump="banquet-form">Оставить заявку</button> <a class="btn ghost" href="#banquet/menu">Банкетное меню</a>',
    ) +
    section(
      "<h2>Форматы мероприятий</h2>" +
        featureIcons([
          ["Cake", "День рождения", "Торт от нашего кондитера при банкете от 10 гостей."],
          ["Heart", "Свадьба", "Камерная свадьба до 60 гостей в основном зале."],
          ["Briefcase", "Корпоратив", "Фуршет или банкет, проектор и микрофон."],
          ["Users", "Деловой ужин", "VIP-зал на 8 человек с отдельным входом."],
        ]),
    ) +
    section(
      "<h2>Залы и вместимость</h2>" +
        gallery(
          tiles
            .slice(0, 3)
            .map(([id, title], i) => [
              id,
              title,
              [
                "банкет до 60 гостей · фуршет до 80",
                "до 12 гостей · с мая по сентябрь",
                "до 8 гостей · отдельный вход",
              ][i],
            ]),
        ),
      true,
    ) +
    section(
      '<h2 id="banquet-menu">Банкетное меню</h2><p>Цены на одного гостя. Точную сумму посчитает менеджер.</p>' +
        '<div class="packages">' +
        [
          [
            "Классика",
            "от 4000 ₽",
            [
              "Закуски: брускетты, капрезе",
              "Паста на выбор из трёх",
              "Десерт и чай или кофе",
            ],
          ],
          [
            "Тоскана",
            "от 5500 ₽",
            [
              "Закуски и сырная тарелка",
              "Паста и горячее из мяса или рыбы",
              "Десерт, бокал вина",
            ],
          ],
          [
            "Гран-гала",
            "от 7000 ₽",
            [
              "Расширенные закуски и салаты",
              "Два горячих блюда",
              "Торт, вино и игристое",
            ],
          ],
        ]
          .map(
            ([name, price, items]) =>
              '<article class="panel"><div class="line"><h3>' +
              name +
              "</h3>" +
              (name === "Тоскана"
                ? '<small class="package-hit">Чаще выбирают</small>'
                : "") +
              "</div><strong>" +
              price +
              '</strong> на гостя<ul class="package-list">' +
              items.map(tick).join("") +
              '</ul><button data-package="' +
              name +
              '">Выбрать</button></article>',
          )
          .join("") +
        '</div><h3>Дополнительно</h3><ul class="package-list extras">' +
        [
          "Торт от кондитера",
          "Оформление зала цветами",
          "Ведущий и музыка",
          "Фотограф",
          "Детский аниматор",
          "Проектор и микрофон",
        ]
          .map(tick)
          .join("") +
        "</ul>",
    ) +
    section(
      `<div class="banquet-feature" id="banquet-form">` +
        `<div>` +
        `<h2>Расскажите о празднике</h2>` +
        `<p>Укажите дату, количество гостей и пожелания к меню.</p>Учебный телефон <span class="demo-phone">+7 (000) 000-00-00</span>` +
        `</div>${form(
          "banquet",
          '<div class="contact-fields">' +
            contacts() +
            field(
              "Дата",
              "eventDate",
              "date",
              'min="' + new Date().toLocaleDateString("en-CA") + '"',
            ) +
            field("Количество гостей", "partySize", "number", 'min="1" max="80"') +
            "</div>" +
            select("Формат", "eventType", [
              "День рождения",
              "Свадьба",
              "Корпоратив",
              "Деловой ужин",
            ]) +
            message.replace('maxlength="1000"', 'maxlength="900"') +
            consent,
          "Оставить заявку",
        )}</div>` +
        confirmation("Спасибо за заявку!", "Заявка сохранена в этом браузере"),
      true,
    );
  const offers = () =>
    section(
      title("Акции") +
        '<div class="grid three">' +
        [
          ["Бизнес-ланч за 690 ₽", "По будням с 12:00 до 16:00"],
          ["Скидка 10% на самовывоз", "Скидка рассчитывается при оформлении."],
          ["Именинникам −15%", "Три дня до и после праздника."],
          ["Бокал вина к пасте", "По вторникам в ресторане."],
          ["Пицца дня", "Скидка 20% на пиццу дня в ресторане."],
          ["Торт в подарок", "При банкете от 10 гостей."],
        ]
          .map(
            ([n, t], i) =>
              `<article class="card" id="offer-${
                i === 0 ? "minestrone" : i === 1 ? "diavola" : i === 3 ? "wine" : i
              }">${photo(
                ["minestrone", "diavola", "cheesecake", "wine", "margherita", "event"][i],
                [
                  "Тарелка минестроне",
                  "Пицца Диавола",
                  "Чизкейк с ягодным соусом",
                  "Бокал вина",
                  "Пицца Маргарита",
                  "Зал с банкетной сервировкой",
                ][i],
              )}<div class="pad">` +
              `<h3>${n}</h3>` +
              `<p>${t}</p>` +
              `</div>` +
              `</article>`,
          )
          .join("") +
        "</div>",
    ) +
    section(
      "<h2>Подарочные сертификаты</h2>" +
        '<div class="grid three certificates">' +
        [
          ["3 000 ₽", "Ужин на двоих"],
          ["5 000 ₽", "Ужин с вином"],
          ["10 000 ₽", "Праздник для компании"],
        ]
          .map(
            ([n, t]) =>
              "<article><small>Базилико</small><p>Подарочный сертификат</p><h3>" +
              n +
              "</h3><span>" +
              t +
              "</span></article>",
          )
          .join("") +
        "</div>",
    );
  const delivery = () =>
    section(
      title(
        "Доставка и самовывоз",
        "Привезём горячие блюда по центру Москвы или соберём заказ к вашему приходу.",
      ) +
        link("menu", "Перейти в меню") +
        "<br><br>" +
        `<div class="grid delivery-stats">${[
          ["Wallet", "1500 ₽", "Минимальная сумма заказа"],
          ["Truck", "от 3000 ₽", "Доставка бесплатно в зонах 1 и 2"],
          ["Clock", "45–90 мин", "Среднее время доставки"],
          ["Percent", "−10%", "Скидка на самовывоз из ресторана"],
        ]
          .map(
            ([ic, n, t]) =>
              `<article class="panel">${projectIcon(ic, 28)}<strong>${n}</strong><p>${t}</p></article>`,
          )
          .join("")}</div>`,
    ) +
    section(
      `<h2>Зоны доставки</h2>` +
        `<div class="split">` +
        `<div class="zone-map">` +
        `<form class="zone-query">` +
        `<label>${projectIcon("Search", 18)}<input name="street" required maxlength="250" aria-label="Улица и дом" placeholder="Введите улицу и дом">` +
        `</label>` +
        `<button>Проверить адрес</button>` +
        `</form>` +
        `<svg viewBox="0 0 792 520" role="img" aria-label="Схема трёх зон доставки вокруг ресторана">` +
        `<rect width="792" height="520" fill="#edece0"/>` +
        `<rect x="39.6" y="52.0" width="174.24" height="156.0" rx="18" fill="#d6e3c7"/>` +
        `<rect x="554.4" y="322.4" width="198.0" height="156.0" rx="18" fill="#d6e3c7"/>` +
        `<rect x="491.04" y="41.6" width="237.6" height="114.4" rx="18" fill="#e3ded1"/>` +
        `<ellipse cx="396" cy="577" rx="555" ry="130" fill="#c7dbe6"/>` +
        `<path d="M0 86.66666666666667 l792 30" stroke="white" stroke-width="6"/>` +
        `<path d="M0 173.33333333333334 l792 -20" stroke="white" stroke-width="6"/>` +
        `<path d="M0 260.0 l792 30" stroke="white" stroke-width="14"/>` +
        `<path d="M0 346.6666666666667 l792 -20" stroke="white" stroke-width="6"/>` +
        `<path d="M0 433.3333333333333 l792 30" stroke="white" stroke-width="6"/>` +
        `<path d="M113.14285714285714 0 l-40 520" stroke="white" stroke-width="6"/>` +
        `<path d="M226.28571428571428 0 l30 520" stroke="white" stroke-width="6"/>` +
        `<path d="M339.42857142857144 0 l-40 520" stroke="white" stroke-width="6"/>` +
        `<path d="M452.57142857142856 0 l30 520" stroke="white" stroke-width="14"/>` +
        `<path d="M565.7142857142857 0 l-40 520" stroke="white" stroke-width="6"/>` +
        `<path d="M678.8571428571429 0 l30 520" stroke="white" stroke-width="6"/>` +
        `<path d="M0 468 792 104" stroke="#faedcc" stroke-width="10"/>` +
        `<polygon points="411.8,26.0 562.8,85.7 740.1,133.6 745.3,260.0 752.3,391.0 569.8,442.4 411.8,503.4 267.9,426.2 113.9,374.7 25.7,260.0 132.2,152.4 227.6,47.2" style="fill:#b5462e;fill-opacity:.16;stroke:#b5462e;stroke-width:2.5"/>` +
        `<polygon points="411.8,121.3 536.2,116.3 584.2,193.6 649.4,260.0 597.9,331.6 538.5,406.3 411.8,389.7 298.7,390.6 200.3,341.4 208.3,260.0 212.0,183.1 305.5,137.2" style="fill:#d98c33;fill-opacity:.16;stroke:#d98c33;stroke-width:2.5"/>` +
        `<polygon points="411.8,178.1 464.5,199.2 525.3,216.3 514.8,260.0 513.2,299.0 466.8,323.5 411.8,345.8 361.5,318.1 314.6,297.4 285.5,260.0 320.6,224.9 353.3,192.5" style="fill:#5c6b3b;fill-opacity:.16;stroke:#5c6b3b;stroke-width:2.5"/>` +
        `<g transform="translate(637.5 393.1)">` +
        `<rect width="64" height="25" rx="12" fill="#b5462e"/>` +
        `<text x="32" y="17" text-anchor="middle" fill="white" font-size="14">Зона 3</text>` +
        `</g>` +
        `<g transform="translate(550.2 341.5)">` +
        `<rect width="64" height="25" rx="12" fill="#d98c33"/>` +
        `<text x="32" y="17" text-anchor="middle" fill="white" font-size="14">Зона 2</text>` +
        `</g>` +
        `<g transform="translate(473.7 296.4)">` +
        `<rect width="64" height="25" rx="12" fill="#5c6b3b"/>` +
        `<text x="32" y="17" text-anchor="middle" fill="white" font-size="14">Зона 1</text>` +
        `</g>` +
        `<rect x="349" y="207" width="128" height="34" rx="17" fill="#b5462e"/>` +
        `<text x="413" y="229" text-anchor="middle" fill="white">«Базилико»</text>` +
        `<circle cx="412" cy="252" r="7" fill="#b5462e" stroke="white" stroke-width="3"/>` +
        `</svg>` +
        `</div>` +
        `<aside>` +
        `<h3>Условия по зонам</h3>` +
        `<dl class="zone-list">${[
          ["до 3 км · 45 мин", "200 ₽", "бесплатно от 3000 ₽"],
          ["3–6 км · 60 мин", "300 ₽", "бесплатно от 3000 ₽"],
          ["6–10 км · 90 мин", "450 ₽", "заказ от 2000 ₽"],
        ]
          .map(
            ([d, price, note], i) =>
              `<div><dt>Зона ${i + 1}<small>${d}</small></dt><dd><b>${price}</b><small>${note}</small></dd></div>`,
          )
          .join("")}</dl>` +
        `<p>За пределами 10 км доступен самовывоз. В оформлении показан предварительный расчёт.</p>${zonePicker()}<p id="zone-result" role="status">` +
        `</p>` +
        `</aside>` +
        `</div>`,
      true,
    ) +
    section(
      `<div class="banquet-feature">${photo("hall", "Ресторан на Никольской", "wide photo")}<div>` +
        `<h2>Скидка 10% на самовывоз</h2>` +
        `<p>Заказ будет готов через 20–30 минут. Назовите номер заказа у бара на первом этаже.</p>` +
        `<p class="pickup-location">` +
        `<span class="icon-disc">${projectIcon("Map Pin", 20)}</span>ул. Учебная, 10</p>${link("menu", "Заказать с собой")}</div>` +
        `</div>`,
    ) +
    section("<h2>Как оформить заказ</h2>" + steps(), true);
  const contact = () =>
    section(
      title("Контакты", "Пять минут пешком от Красной площади.") +
        (`<div class="contact-map">` +
          `<aside class="contact-details">${[
            [
              "Map Pin",
              "Москва, ул. Учебная, 10",
              "м. Лубянка, выход 6, 3 минуты пешком",
            ],
            [
              "Phone",
              '<span class="demo-phone">+7 (000) 000-00-00</span>',
              "Учебный телефон",
            ],
            ["Mail", "guest@example.invalid", "Обратная связь"],
            ["Clock", "Пн–Чт и Вс 12:00–23:00", "Пт–Сб 12:00–01:00"],
            ["Parking", "Городская парковка", "На ул. Никольской и в Богоявленском пер."],
          ]
            .map(
              ([ic, name, text]) =>
                `<div>` +
                `<span class="icon-disc">${projectIcon(ic, 20)}</span>` +
                `<section>` +
                `<b>${name}</b>` +
                `<small>${text}</small>` +
                `</section>` +
                `</div>`,
            )
            .join("")}${routeLink}</aside>${photo(
            "map",
            "Схема расположения ресторана",
            "wide photo",
          )}</div>`),
    ) +
    section(
      `<div class="banquet-feature">` +
        `<div>` +
        `<h2>Напишите нам</h2>` +
        `<p>Пример сообщения сохраняется без отправки в ресторан.</p>` +
        `</div>${form(
          "feedback",
          '<div class="contact-fields">' +
            field("Имя", "name") +
            field(
              "Телефон или e-mail",
              "replyTo",
              "text",
              `maxlength="150" pattern="(?:[^\\s@]+@[^\\s@]+\\.[^\\s@]+|${phonePattern})" title="Введите телефон или e-mail"`,
            ) +
            "</div>" +
            select("Тема", "topic", [
              "Вопрос о доставке",
              "Бронирование",
              "Банкеты",
              "Предложение",
              "Жалоба",
            ]) +
            message +
            consent,
          "Отправить",
        )}</div>` +
        confirmation("Спасибо за сообщение!", "Сообщение сохранено в этом браузере"),
      true,
    );
  const reviews = () =>
    section(title("Отзывы гостей") + '<div id="published"></div>') +
    section(
      `<div class="banquet-feature" id="review-form">` +
        `<div>` +
        `<h2>Поделитесь впечатлением</h2>` +
        `<p>Учебный отзыв сохраняется только в этом браузере.</p>` +
        `</div>${form(
          "review",
          field("Имя", "name") +
            ('<fieldset class="rating-picker"><legend>Оценка</legend>' +
              [1, 2, 3, 4, 5]
                .map(
                  (i) =>
                    `<label>` +
                    `<input type="radio" name="rating" value="${i}" aria-label="${i} из 5" ${i === 5 ? "checked" : ""}>${projectIcon("Star", 28)}</label>`,
                )
                .join("") +
              "</fieldset>") +
            message +
            consent,
          "Сохранить отзыв",
        )}</div>` +
        confirmation("Спасибо за отзыв!", "Отзыв сохранён в этом браузере"),
      true,
    );
  const missing = () =>
    section(
      `<div class="banquet-feature not-found">` +
        `<div>` +
        `<strong>404</strong>` +
        `<h1>Такой страницы нет</h1>` +
        `<p>Возможно, страница переехала или в ссылке опечатка.</p>${link("home", "На главную")} ${link("menu", "Смотреть меню", true)}</div>${photo("carbonara", "Спагетти карбонара", "round-dish")}</div>`,
    );
  const privacy = () =>
    section(
      title("Политика конфиденциальности", "Как хранятся введённые данные.") +
        ("<h2>Данные форм</h2>" +
          "<p>Используются только готовые вымышленные контакты. Заявки временные и исчезают при перезапуске сервера. Ссылка на подтверждение открывает тестовую запись.</p>" +
          "<h2>В браузере</h2>" +
          "<p>Корзина хранится на устройстве. Гостевой вход действует в пределах вкладки.</p>"),
    );
  return {
    about,
    banquet,
    offers,
    delivery,
    privacy,
    contacts: contact,
    reviews,
    404: missing,
  };
};

document.addEventListener("submit", (event) => {
  if (!event.target.matches(".zone-query")) return;
  event.preventDefault();
  document.getElementById("zone-result").textContent =
    "Адресная база не подключена. Зону, стоимость и возможность доставки должен подтвердить ресторан. Можно выбрать самовывоз на Учебной, 10.";
});
