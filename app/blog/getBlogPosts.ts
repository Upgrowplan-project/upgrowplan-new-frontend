import { allStaticPosts, staticPostsRuBilingual, enPostMeta, codeArticlePosts, BilingualPost } from "./staticPosts";

const BLOB_PATHNAME = "blog-posts.json";
const HAS_BLOB = !!process.env.BLOB_READ_WRITE_TOKEN;

export const BLOG_SLUG_REDIRECTS: Record<string, string> = {
  "crocs-brandsories": "crocs-brand-story-idiotic-footwear",
  "netflix-brandsory": "netflix-40-dollar-late-fee-story",
  "how-upgrowplan-works-rag": "how-upgrowplan-rag-works",
  "ai-bubble-gigants-race": "ai-bubble-investment-who-pays",
  "informal-metrics-memes-kfactor": "informal-business-metrics-memes-kfactor",
  "pivot-business-strategy": "pivot-business-strategy-slack-instagram",
  "planned-obsolescence-business": "planned-obsolescence-for-against",
  "dyson-5127-prototypes": "dyson-5127-prototypes-innovation",
  "gde-tsennik-introvert": "price-tag-introverts-buying-behavior",
  "5-answers-client-says-expensive": "5-responses-client-says-too-expensive",
  "marketing-quotes-founders": "marketing-quotes-drucker-kotler-godin",
  "ecommerce-moved": "ecommerce-moved-tiktok-youtube-instagram",
  "ai-adolescence-risks": "ai-adolescence-risks-amodei",
  // [19.12.2026 · owner «связать»] the RU half of the pair 214 ↔ 1010 lived at its own address (decision pending since
  // 03.12): /blog/ai-darwin-awards-2025 showed Russian text and the EN post /ru/blog/…-top-fails showed English
  "ai-darwin-awards-2025": "ai-darwin-awards-2025-top-fails",
};

const mirroredLocalePairs: Array<{ enId: number; ruId: number }> = [
  { enId: 207, ruId: 1016 },
  { enId: 208, ruId: 1015 },
  { enId: 209, ruId: 1014 },
  { enId: 210, ruId: 1013 },
  { enId: 211, ruId: 1012 },
  { enId: 212, ruId: 1008 },
  { enId: 213, ruId: 1009 },
  { enId: 214, ruId: 1010 },
  { enId: 215, ruId: 1011 },
  { enId: 216, ruId: 1001 },
  { enId: 217, ruId: 1002 },
  { enId: 218, ruId: 1003 },
  { enId: 219, ruId: 1004 },
  { enId: 220, ruId: 1005 },
];

const manualLocaleOverrides: Record<number, Partial<BilingualPost>> = {
  1018: {
    updatedAtEn: "2026-12-19T00:00:00.000Z", // [19.12] English text shown on prod from today (overrides fix)
    titleEn: "TAM, SAM, SOM: How to Catch Fish You Can't Reach",
    descriptionEn:
      "TAM, SAM and SOM explained through a fishing metaphor. Why top-down sizing ('we'll just take 1% of the market') kills your pitch, while a bottom-up estimate earns the trust of investors and banks.",
    messageEn: `TAMs, SAMs, and SOMs. How to catch fish you can't reach

When sizing a market, we keep running into these terms: TAM, SAM, SOM.
What do they actually mean for an entrepreneur and an investor?

Let's skip the textbook translation and picture the market as an ocean — and you're the fisherman.
TAM — the entire ocean.
SAM — the waters your boat can actually reach.
SOM — how much fish you can realistically catch, given your time, gear, the weather, and all the other fishermen 🎣

Okay. How do you estimate it?
There are two main approaches: top-down and bottom-up.

1️⃣ Top-down:
Scene: Tel Aviv, evening, getting chilly, a cozy café, a beer with a friend.
➡️ An AI business idea drops out of nowhere! BAM! Then Google/ChatGPT tells you: "The global AI solutions market will reach $1.8 trillion by 2030."
➡️ What do we think? "If our startup grabs even a tiny 0.1%, our revenue is $1.8 billion..." That's it, champagne for everyone! 🍾
➡️ Write that in a business plan or say it in a pitch, and it's an epic fail.

At that exact moment, the bank analyst or angel investor has mentally closed your deck. Bye!!!!

"We'll just take 1% of a huge market" is the classic top-down sizing trap. But why?

This approach has three fundamental flaws:
1. The macro numbers aren't yours. That pie is already sliced up and eaten by corporate giants with billion-dollar budgets (marketing and lobbying).
2. Localization and regulation. The global market may be growing, but if your software needs GDPR compliance in Europe, or has to plug into a specific payment system in Israel, or even support עברית as a language — your real market shrinks by hundreds or thousands of times.
3. No distribution in the formula. The top-down method assumes customers materialize out of thin air (just because the product exists 😂) and ignores the throughput of your sales channels (even the ones you're only planning).

2️⃣ Bottom-up: Back down to earth

Instead of slicing an abstract global pie, we start building our own — from a single invoice and a single customer. Say it's an AI service that automates audits for local coffee shops and bakeries.

Scene two:
Tel Aviv, hot morning, 7 cups of coffee, a smoking-hot laptop.

➡️ Our sales team is 2 managers and one cat. A manager can physically make, let's say, 20 quality cold calls a day.
➡️ Per month (22 working days), two managers can reach: 2 × 20 × 22 = 880 contacts. Average conversion 2%. So we can win 17 new clients a month. Over a year — around 200 coffee shops.
➡️ At a $500/year subscription, our real first-year SOM is $100,000.

Oops. Top-down painted $1.8B in revenue. Bottom-up showed just $100K.

Catch me a big one…

Wrapping up. You'll only earn the understanding of an investor or a banker with a bottom-up market estimate. And most importantly — don't let yourself be lulled by the numbers of global markets.

#methodology`,
  },
  1017: {
    updatedAtEn: "2026-12-19T00:00:00.000Z", // [19.12] English text shown on prod from today (overrides fix)
    titleEn: "Humans vs. Vibe-Coded Agents: An Obituary for Classic Consulting",
    descriptionEn:
      "What issuing loans and business plans might look like in 2027–2030, when the entrepreneur's AI agent and the bank's AI agent talk to each other directly via API — and why humans are still in the picture at all.",
    messageEn: `Humans vs. vibe-coded agents
or, a fun little obituary for classic consulting

More and more people are using AI — and so are the people who hand out loans and finance projects.

So let's try to peek into 2030 2027.
It feels like the familiar PDF business plan, or a market research deck with smiling target customers, will become an anachronism — like a Soviet savings passbook.

Right now that document is a ritual offering to the bank or the investor. The entrepreneur (or, more often, the economist they hired — that's literally me, 14 honest years of this grind 🧐) doesn't sleep for a week, torturing Google and inventing fairy tales about market domination, while the bank's credit officer spends a week pretending to read it (also me, back in my 10 years at Sberbank).

So what's coming?

Some AI service (say, my PlanMaster, or a new skill from Anthropic) gets a voice message from the businessman — and then the service doesn't write prose. It packs the data into a JSON file containing:
- competitors' receipts from fiscal data;
- foot traffic near the hypothetical café;
- and a mathematical model of whether the business survives 20% inflation and the next war with Iran.

The agent knocks on the bank's API, where an equally vibe-coded agent receives the package, runs it through 100,000 simulations in nanoseconds, and pushes the credit department head a QR code to issue the entrepreneur their loan.
That's if it's a yes.
If it's a no, it sends the package back with a TODO list of what to fix 😂😂

So why do we even need humans? 🫤

Well, first, you need at least one lunatic with an economics degree on each side. Someone has to write those agents, after all.

Second, someone absolutely has to knock back a whiskey to celebrate the bank's beautiful numbers — a bank now staffed by a director, a prompt engineer, and… a cleaning lady.

You probably also need a person to verify the collateral pledged to the bank. Though, remembering how I froze in cold-storage rooms inspecting 40 tons of frozen herring held as collateral, that job is better handed to a drone.

Everyone else — economists, marketers, inspectors, and assorted clerk-walkers — sip instant coffee and read news on Telegram about the automation of credit and other operations.

Crank the cynicism up to max, and the picture looks like this:
a) The entrepreneur buys a subscription to a web service (I'm building it as hard as I can 😵‍💫) that packs even the most hopeless case into JSON so it looks like the next Google.
b) The bank fires its army of inspectors, and the one remaining programmer plus Claude write an Inquisitor Agent, trained to catch the micro-embellishments in application data.
c) Then two servers fiercely argue with each other and swap terabytes of data at the speed of light.
d) Meanwhile the entrepreneur and the banker sit in a bar planning a fishing trip over a beer. Nothing depends on them anymore anyway. Just renew the subscription..

Yes, obviously there are legal nuances — you'd have to rewrite the bank's charter. Again, with the help of Claude or Codex))
The big deals will remain, where the cost of an error is too high and no one will hand responsibility to an algorithm. But what percentage of deals is that?

I'm genuinely curious when some N-bank will be the first to admit that its entire credit committee is just a Python script.

The main takeaway: do your consulting with the neural network's later processing in mind, too.

#upgrowplan #ArtificialIntelligence #DataQuality`,
  },
  201: {
    titleRu: "Бизнесу больше 5 000 лет",
    descriptionRu:
      "Самая ранняя зафиксированная сделка относится к 3200 году до н.э. в Уруке: контракт на поставку ячменя на глиняной табличке. Что 5 225 лет торговли говорят о запуске бизнеса сегодня.",
    messageRu: `🏺 Бизнесу больше 5 000 лет!

Друзья, нашёл ещё одну «древнейшую профессию» 😂

Самая ранняя зафиксированная сделка относится примерно к 3200 году до н.э. в древнем городе Урук в Месопотамии (современный Ирак). Это был контракт на поставку ячменя, записанный на глиняной табличке.

И сколько это назад? Примерно 5 225 лет!

Получается, люди ведут бизнес и заключают сделки уже больше пяти тысяч лет. Если нам кажется, что предпринимательство — это что-то модное и новое, стоит вспомнить Урук: всё началось с ячменя и глины, а сегодня стартовать можно с идеи и цифр.

Всем хорошего дня!
#brandstories`,
  },
  202: {
    titleRu: "Искусственный интеллект ≠ юридический интеллект: галлюцинации ИИ в праве",
    descriptionRu:
      "Юристы в США, Великобритании, России, Австралии и Канаде теряли дела и лицензии из-за ссылок на выдуманные ИИ-судебные решения. Реальные кейсы и как не попасть в ту же ловушку.",
    messageRu: `⚖️ Искусственный интеллект ≠ юридический интеллект

ИИ-инструменты вроде ChatGPT уже активно используют в юридической работе: для подготовки документов, поиска прецедентов и написания правовых позиций. Но у технологии есть серьёзная проблема: галлюцинации — выдуманные ссылки и дела, которые выглядят правдоподобно, но не существуют.

Несколько тревожных примеров:

🇷🇺 Россия. ИИ «соврал» при подготовке документов.
Представители адвокатского сообщества предупреждали коллег:
• ИИ иногда допускает фактические ошибки и вводит в заблуждение при подготовке юридически значимых текстов.
• Публикация такого контента без проверки может привести не просто к ошибке, а к обвинениям в фальсификации доказательств.
Источник: Российская газета

🇺🇸 США: юристы лишались лицензий из-за «придуманных дел»
В 2024 году несколько адвокатов сослались в судебных документах на несуществующие прецеденты, сгенерированные ChatGPT.
• Суд признал ссылки недействительными.
• Дела были проиграны.
• Один из юристов потерял работу и лицензию.
Источник: BBC

🇬🇧 Великобритания: Высокий суд против ИИ-фантазий
Юристы подали 45 ссылок на дела — 18 оказались выдуманными. В другом случае пяти решений просто не существовало.
• Суд ввёл санкции.
• Материалы передали регуляторам.
Источник: The Guardian

🇦🇺 Австралия: ошибка в деле об убийстве
Королевский адвокат использовал ИИ для подготовки документов. Итог: ложные цитаты и решения, которых никогда не было.
• Разбирательство затянулось.
• Юристу пришлось публично извиняться в суде.
Источник: AP News

🇨🇦 Канада: компенсация издержек за «галлюцинации»
Юрист в Британской Колумбии сослался на вымышленные дела.
• Суд обязал его оплатить судебные расходы другой стороны.
• Судья прямо указал: ИИ не оправдывает халатность.
Источник: HCAMag

Что говорят эксперты:
• ИИ не заменяет работу юриста — он лишь подсказывает. Проверка обязательна.
• Даже профессиональные юридические системы вроде Lexis+ и Westlaw AI галлюцинируют в 17–33% случаев.

Вывод: используйте ИИ как помощника, а не как авторитет. Самый безопасный путь — вручную проверять каждый факт и каждую ссылку. Лучше всего работает гибридный подход: автоматизированный сервис собирает факты, ИИ синтезирует и анализирует, а человек делает выводы.

#AI #LegalTech #Hallucinations`,
  },
  203: {
    titleRu: "Венчурные фонды и бизнес-ангелы: как стартапам привлекать капитал",
    descriptionRu:
      "Для кого подходит венчурное финансирование, какие фонды инвестируют на стадиях pre-seed и seed, что ждут ангелы и как правильно приходить к ним с бизнес-планом.",
    messageRu: `💰 Есть деньги? Часть 2: венчурные фонды и бизнес-ангелы

Для кого подходит такой тип финансирования?

Венчурные фонды и бизнес-ангелы — это источники капитала для стартапов, которые хотят быстро расти и масштабироваться. Они подходят компаниям, которые:
• создают инновационные продукты или технологии;
• обладают высоким потенциалом роста и масштабирования;
• готовы делиться долей в обмен на инвестиции;
• хотят получить не только деньги, но и экспертизу, связи и менторство.

Если ваш бизнес соответствует этим критериям, венчурные инвесторы могут стать стратегическими партнёрами.

🏦 Венчурные фонды

1. ФРИИ (Фонд развития интернет-инициатив)
Поддерживает стартапы стадий pre-seed и seed в IT, AI, кибербезопасности и других технологических направлениях. Размер инвестиций: 240–800 млн рублей.

2. Сколково
Финансирует стартапы в образовании, digital, AR/VR, Big Data, AI и IoT. Инвестирует на стадиях Round A и Pre-IPO, диапазон — 50–500 млн рублей.

3. РВК
Государственный фонд фондов, созданный для развития венчурного рынка России и поддержки стартапов на разных стадиях.

4. Московский венчурный фонд
Финансовый партнёр московских технологических компаний, который помогает довести MVP до работающего бизнеса и масштабировать устойчивые проекты.

5. Softline Venture Partners
Корпоративный венчурный фонд, инвестирующий в ранние IT- и технологические стартапы.

👼 Бизнес-ангелы

1. RAE (Russian Angels) — сообщество ангелов, поддерживающих стартапы в разных сферах.
2. AngelsDeck — платформа для поиска инвесторов и стартапов с разными форматами взаимодействия.
3. Business Angels RF — площадка, которая соединяет стартапы и инвесторов, позволяет публиковать идеи и находить партнёров.

Как привлекать инвестиции:
• подготовьте качественный бизнес-план — он помогает инвестору понять цели и стратегию;
• сделайте короткую и ясную презентацию;
• будьте готовы к вопросам — заранее продумайте питч;
• ищите подходящих инвесторов — тех, кому интересна ваша отрасль и стадия развития.

Что получают фонды и ангелы:
• долю в компании: 10–50% в зависимости от стадии и объёма инвестиций;
• права и контроль: вето на ключевые решения, место в совете, доступ к отчётности;
• выход из инвестиции: обычно через 3–7 лет — IPO, продажу доли или иной механизм.

Итог: венчурные фонды и бизнес-ангелы — это реальный путь к капиталу. Главное — хорошо подготовиться и понимать условия игры.

#methodology #fundraising`,
  },
  204: {
    titleRu: "Меню без символов валюты: психология, которая увеличивает средний чек",
    descriptionRu:
      "Эксперимент ресторана Culinary Institute of America показал: если убрать символы валюты, средний чек растёт. Как подача цены меняет поведение покупателей.",
    messageRu: `🍽️ Меню без цен — точнее, без валюты. Хитрость или ошибка?

Привет! Есть здесь кто-нибудь из ресторанного бизнеса?

Ресторан St. Andrew's Café при Culinary Institute of America в Нью-Йорке провёл эксперимент: убрал из меню символы валюты — и средний чек вырос. 🙄

Почему это сработало? Психология восприятия, денежные сигналы и то, как мозг принимает решения.

Что они сделали и к чему это привело:
• убрали или скрыли символы валюты;
• сделали цены менее заметными — встроили их в описание, а не ставили отдельно;
• добавили дорогие «якоря», чтобы умеренные по цене блюда выглядели выгоднее.

Результаты:
• люди тратили меньше, когда рядом с ценой был знак "$" или слово «доллар»;
• формат меню влияет на средний чек — без явного денежного сигнала люди чаще выбирают более дорогие позиции;
• работает эффект компромисса: средний вариант побеждает, если в меню есть слишком дорогие и слишком дешёвые якоря.

Как использовать это на практике:
• протестируйте меню без символов валюты в печатной или цифровой версии;
• уберите или минимизируйте знак валюты;
• визуально выделяйте историю блюда или раздел, а не цену;
• добавьте премиальный «якорь», чтобы соседние позиции казались разумнее;
• измеряйте результат: средний чек, долю премиальных заказов, реакцию клиентов.

Вывод: меню — это не просто список блюд. Это инструмент управления восприятием. Играя с форматом, визуалом и «ценовыми сигналами», можно влиять на выбор клиента, часто даже незаметно для него самого.

Я лично ни разу не видел меню совсем без цен, а вот меню без символов валюты — часто. Если встречали такое, напишите.

#businessinsights`,
  },
  205: {
    titleRu: "GEO: как попасть бренду в ответы ИИ",
    descriptionRu:
      "65% генеративных движков отдают приоритет свежему контенту. Бренды в верхнем квартиле по упоминаниям получают в 10 раз больше ссылок в AI-ответах. Практический разбор Generative Engine Optimization.",
    messageRu: `🤖 GEO: как бренду попасть в ответы ИИ

Поиск меняется — и маркетологи по всему миру уже нервничают.
Мы всё чаще спрашиваем у ИИ-чатов, что купить и куда пойти. Значит, брендам нужно научиться попадать в эти ответы.

Классического SEO уже недостаточно. На сцену выходит GEO (Generative Engine Optimization) — оптимизация под AI-ответы.

Что такое GEO и Reference Rate?
• GEO — это создание контента так, чтобы ИИ-модели использовали его как основу для своих ответов.
• Reference Rate показывает, как часто ИИ упоминает ваш сайт или бренд в ответах. Чем выше показатель, тем выше доверие и видимость в новой выдаче.

Почему это важно:
• 65% генеративных движков предпочитают контент, опубликованный или обновлённый за последние 12 месяцев;
• бренды из верхних 25% по упоминаниям получают в 10 раз больше ссылок в AI-ответах;
• в индустриях, где компании адаптировали контент под AI-видимость, эффект доходил почти до 50%.

Как оптимизировать контент под GEO:

1. Делайте понятную структуру: заголовки H1-H3, короткие абзацы, списки.
2. Добавляйте разметку: Schema.org, JSON-LD, alt text. У картинок должны быть осмысленные названия, а не "foto2.jpg", потому что ИИ «не видит» изображения как человек.
3. Используйте проверяемые данные: статистику, исследования, экспертные цитаты.
4. Форматы вроде «Топ-10», «X против Y» и сравнительные таблицы повышают шанс попасть в AI-ответ.
5. Пишите так, как люди спрашивают чат-ботов: «как выбрать...», «какие шаги...», «что лучше...».
6. Наращивайте авторитет: кейсы, отзывы, white papers.
7. Проверьте, что AI-crawlers вроде OAI-SearchBot и DeepSeek Crawler не заблокированы в robots.txt.

Итог: куда идут пользователи, туда придёт реклама или рекомендации. Вопрос только в том, смогут ли бренды получать это место органически или потом будут платить и за AI-размещение.

#GEO #ReferenceRate #DigitalMarketing`,
  },
  206: {
    titleRu: "Раздел бизнес-плана «Инициатор проекта»: то, что чаще всего упускают",
    descriptionRu:
      "Почему банки и инвесторы особенно внимательно читают этот раздел и почему его нельзя отдавать на откуп ИИ. Чек-лист того, что нужно показать, чтобы повысить доверие.",
    messageRu: `📋 Раздел бизнес-плана: «Инициатор проекта»

Продолжаю серию о разделах бизнес-плана — сегодня о части, которую многие просто пропускают. Я видел бизнес-планы, написанные с помощью ИИ, и этот раздел там либо отсутствует, либо заполнен формально. Это ошибка.

Этот блок почти всегда читают особенно внимательно. Если вы пишете план для себя, чтобы понять затраты и сроки, его значение ниже. Но если речь идёт о привлечении финансирования, раздел обязателен.

Для банка, фонда или инвестора главный вопрос звучит так: кто стоит за проектом и можно ли этому человеку доверить деньги?

Речь не только об образовании и должностях. Инвестор хочет увидеть реального человека с опытом, компетенциями и мотивацией. Нужно показать, что инициатор способен взять ответственность, довести проект до результата и в конечном счёте вернуть инвестиции.

Для стартапа акцент смещается на команду. Масштабируемый бизнес не строится в одиночку. Инвесторы часто ставят именно на команду: на её энергию, согласованность и то, как складываются компетенции. Чем дольше наблюдаю стартапы, тем сильнее убеждаюсь: решает не сама идея, а способность команды адаптироваться, вовремя делать pivot и сохранять доверие к продукту.

И ещё одно важное замечание: этот раздел нельзя делегировать ИИ. ChatGPT или DeepSeek не знают вас, вашу историю, победы и ошибки. Они не объяснят, почему именно вы способны реализовать этот проект. Здесь нужен ваш голос.

Чек-лист: что включить в раздел «Об инициаторе проекта»
• краткая биография: образование, ключевой опыт, достижения;
• релевантный опыт и навыки для отрасли проекта;
• роль и зона ответственности инициатора в проекте;
• личная мотивация: почему именно вам важен этот проект;
• для стартапа — информация о команде: кто за что отвечает и какие компетенции уже покрыты;
• награды, публикации, профессиональное признание — если есть.

Вывод: раздел «Инициатор проекта» — не формальность. Это ваша визитная карточка. Чем честнее и содержательнее вы себя показываете, тем выше доверие и тем ближе инвестиции.

#methodology #checklist #businessplansections`,
  },
  1006: {
    updatedAtEn: "2026-12-19T00:00:00.000Z", // [19.12] English text shown on prod from today (overrides fix)
    titleEn: "Anthropic Unveiled Mythos: Its Most Powerful Model for Code and Cybersecurity",
    descriptionEn:
      "Claude Mythos Preview is Anthropic's gated frontier model for coding and agentic work. It reportedly found thousands of vulnerabilities in critical infrastructure and is available only as a restricted research preview.",
    messageEn: `Anthropic unveiled Mythos.
Then showed it — and hid it again.

In simple terms, Claude Mythos Preview is not just another chat model. Anthropic describes it as its strongest frontier model for coding and agentic tasks. The company also says it immediately found thousands of vulnerabilities in critical infrastructure, which is why access is limited to a gated research preview.

The interesting part is not only what it can do, but how well it can do it. Anthropic openly admits that if a model can deeply understand and modify complex code, it can also become very effective at finding ways to break that code. That is why Mythos is being deployed inside Project Glasswing with AWS, Apple, Google, Microsoft, JPMorganChase, the Linux Foundation, and others. They are using it defensively rather than in a free-for-all experiment.

What makes Mythos different from ordinary AI models? It is not simply smarter in general. It is more powerful and more dangerous in a narrow zone: code, autonomous task execution, and cybersecurity. Anthropic explicitly calls it an unreleased frontier model, and in its own risk report says the overall risk is still very low, but higher than for previous models. In other words, the model is excellent — perhaps a little too excellent — so the company is still figuring out the leash.

What is happening right now?
There does not seem to be a public release yet. On the official page, Mythos is labeled a gated research preview rather than a normal product. For Project Glasswing participants it is available via Claude API, Bedrock, Vertex AI, and Microsoft Foundry, but that is controlled access, not broad availability.

Bottom line:
AI is getting better at writing code, finding bugs, and running processes without a human in the loop. At the same time, the idea of "let the model handle it on its own" looks less and less safe. With Mythos, Anthropic seems to be saying very loudly: not yet, not now. But they have certainly created a lot of anticipation for a later release.`,
  },
  1007: {
    updatedAtEn: "2026-12-19T00:00:00.000Z", // [19.12] English text shown on prod from today (overrides fix)
    titleEn: "Elevator Pitch: How to Explain a Startup in 60 Seconds",
    descriptionEn:
      "Sometimes you find yourself in an elevator with an investor and only have one minute. A simple formula helps: who it is for, what problem it solves, what you do, and how you are different.",
    messageEn: `Elevator pitch.
Gone in 60 seconds.

Sometimes, by chance or not, you end up in the same elevator as an investor.
That means you have a chance to present your project to someone who might invest money or at least give truly useful feedback.

There is a myth that if your product is great, it will "sell itself."
In reality, if you cannot explain what you do in 60 seconds, that is bad news: either the product is still vague, or you do not yet understand how to present it. And that is normal. Someone virtually tailoring custom shoes does not also have to be a born public speaker.

But how do you do it in one minute? For a founder who lives with the project day and night, it is hard to compress everything into a single minute without producing a mess.

A good elevator pitch is never just a description. It is the core meaning.

A simple formula:

1. Who it is for
2. What problem it solves
3. What exactly you do
4. How you are different (optional, because you may not fit it into a minute)

Sometimes this exercise makes it obvious that there are no clear answers to those simple questions. Or the explanation drags on forever. If you have to spend half the minute explaining the problem itself, that is already a warning sign.
That is where the rules of a strong value proposition come back into play.

In short, this is a good way to understand whether what you are building is truly needed at all. At that point, the investor is almost secondary.

I recommend everyone try it. Create a 60-second elevator pitch just for yourself. Sometimes it is surprisingly hard to summarize in one minute the thing you have been obsessed with for years.

Take care!`,
  },

  // ── [19.12.2026 · owner «перевести»] RU versions of the five English-only posts (EN text = Vercel Blob, 19.12).
  // Until now /ru/blog/<slug> showed the English text with its own canonical — a duplicate for search engines.
  101: {
    updatedAtEn: "2026-12-19T00:00:00.000Z", // 200+ → 230+ plans (textCorrections)
    updatedAtRu: "2026-12-19T00:00:00.000Z",
    titleRu: "Как написать бизнес-план, который получит финансирование (стандарт UNIDO/EBRD)",
    descriptionRu:
      "5 отличий профинансированных планов от отклонённых: сначала резюме, данные о рынке с источниками, осторожный финансовый прогноз, честный слайд о конкурентах и раздел рисков, который вызывает доверие.",
    metaTitleRu: "Бизнес-план для инвестора: 5 правил (UNIDO/EBRD)",
    messageRu: `📊 Как написать бизнес-план, который действительно получит финансирование

Большинство бизнес-планов проваливаются не из-за плохой идеи, а потому что документ не говорит на языке инвестора.

Вот что отличает профинансированные планы от отклонённых:

1. Сначала резюме, потом детали
Инвестор читает первую страницу и решает за 60 секунд. Начните с проблемы, которую вы решаете, вашего решения и размера рынка. Уложитесь в 300 слов.

2. У размера рынка должны быть источники
«Рынок огромный» ничего не значит. «TAM $4,2 млрд, рост 12% в год (Statista 2024)» — значит. Ссылайтесь на данные.

3. Финансовый прогноз должен быть осторожным
Рост на 300% в первый год выдаёт неопытность. Покажите базовый, оптимистичный и пессимистичный сценарии. Инвесторы ценят честность.

4. Слайд о конкурентах обязателен
Если вы пишете «у нас нет конкурентов», вы потеряли доверие. Конкуренты есть у любого бизнеса — прямые, косвенные или привычка клиента ничего не менять.

5. Раздел рисков вызывает доверие
Признать реальные риски и объяснить, как вы их снизите, — признак зрелости. Инвесторы знают, что риски есть, — скрывая их, вы вредите только себе.

Что мы поняли по 230+ бизнес-планам в 15 странах: структура важна не меньше идеи. Средняя идея с ясным и честным планом выигрывает у блестящей идеи с размытым.

В Upgrowplan PlanMaster AI готовит планы по методологии UNIDO и EBRD — тем же стандартам, которыми пользуются банки развития. Встроенный агент-скептик отмечает нереалистичные допущения до того, как вы отправите документ.`,
  },
  102: {
    updatedAtRu: "2026-12-19T00:00:00.000Z",
    titleRu: "ИИ-исследование рынка и классическое: в чём реальная разница?",
    descriptionRu:
      "Агентство: 3–6 недель и $3 000–20 000 за общий PDF. MarketSense AI: 7–15 минут, живые данные с Google Maps и из реестров, привязка к вашему городу. Когда что выбирать и как сочетать.",
    metaTitleRu: "ИИ-исследование рынка против агентства: разница",
    messageRu: `🔍 ИИ-исследование рынка и классическое: в чём реальная разница?

Мы говорили с десятками основателей, которые потратили $5 000–15 000 на отчёты об исследовании рынка — и всё равно не знали своих настоящих конкурентов и реальный размер рынка.

Честное сравнение:

Классическое агентство исследований рынка:
⏱ срок — 3–6 недель
💰 стоимость — $3 000–20 000
📄 PDF на 50–150 страниц, часто с общими отраслевыми данными
🔄 опирается на вторичные данные из отчётов, вышедших 6–18 месяцев назад
🌍 общий — редко привязан к вашему городу или нише

ИИ-исследование рынка (MarketSense):
⏱ срок — 7–15 минут
💰 малая доля стоимости
📍 привязка к месту — ваш город, район или узкая ниша
🔄 живые данные — прямо сейчас из Google Maps, реестров компаний, новостей и агрегаторов
✅ проверка — несколько ИИ-агентов перепроверяют находки до итогового текста

Что ИИ-исследование делает лучше:
• карта конкурентов с реальными названиями, адресами и ценами
• сигналы спроса из реальных поисковых трендов и упоминаний в соцсетях
• регуляторный контекст для вашей страны и вида бизнеса

Что классическое исследование пока делает лучше:
• глубинные интервью и фокус-группы
• доступ к отраслевым экспертам
• сложные многолетние исследования

Наша рекомендация: используйте ИИ для первого рывка исследования (дни 1–3 проверки идеи), а в классическое исследование вкладывайтесь только по вопросам, на которые ИИ не ответит. Вы сэкономите недели и тысячи долларов — и проверите идею до дорогого исследования.`,
  },
  103: {
    updatedAtRu: "2026-12-19T00:00:00.000Z",
    titleRu: "5 финансовых ошибок, которые губят стартапы ещё до запуска",
    descriptionRu:
      "Выручка с первого дня, забытый оборотный капитал, заниженная стоимость привлечения клиента, один сценарий прогноза, забытые налоги и регуляторные расходы. Всё это можно исправить до встречи с инвесторами.",
    metaTitleRu: "5 финансовых ошибок стартапа до запуска",
    messageRu: `💡 5 финансовых ошибок, которые губят стартапы ещё до запуска

Разобрав 300+ финансовых моделей, мы снова и снова видим одни и те же ошибки. Вот пять, которые раз за разом губят в остальном хорошие проекты:

Ошибка 1: выручка с первого дня
Большинство основателей считают, что начнут продавать в день запуска. На деле привлечение клиентов занимает минимум 2–4 месяца. В модели первые 1–3 месяца выручка должна быть нулевой, а дальше — медленный рост.

Ошибка 2: забытый оборотный капитал
Заказы есть — отлично. Но произвести нужно до того, как вам заплатят. Разрыв между оплатой поставщикам и деньгами от клиентов может погубить даже прибыльный бизнес. Моделируйте движение денег, а не только прибыль и убытки.

Ошибка 3: заниженная стоимость привлечения клиента (CAC)
«Будем расти за счёт сарафанного радио». Возможно. Но заложите в модель реалистичную стоимость привлечения клиента. Для большинства B2B SaaS — $150–800, для интернет-магазина — $20–120, для местных услуг — $15–60. Если экономика на одного клиента не сходится при этих цифрах, бизнес-модель нужно пересматривать.

Ошибка 4: только один сценарий
Один финансовый прогноз — это догадка. В хорошей модели их три: базовый, оптимистичный (выручка ×1,5) и пессимистичный (выручка ×0,6, расходы ×1,3). Если пессимистичный сценарий убивает компанию на 4-м месяце, нужен больший запас денег или более дешёвая структура расходов.

Ошибка 5: забытые налоги и регуляторные расходы
НДС, налоги на зарплату, лицензии — в зависимости от страны они добавляют 15–35% к реальным операционным расходам. Наш бесплатный инструмент FinPilot Free сам применяет правильные ставки налогов для России, Израиля и других поддерживаемых стран.

Хорошая новость: всё это можно исправить до встречи с инвесторами. Поймать ошибку в модели намного дешевле, чем обнаружить её на рынке.`,
  },
  104: {
    updatedAtRu: "2026-12-19T00:00:00.000Z",
    titleRu: "Что такое виртуальная фокус-группа и почему синтетические респонденты вытесняют классические исследования",
    descriptionRu:
      "Классическая фокус-группа: $3 000–8 000, четыре недели, 10 мнений. Synth Focus Lab: 5–50+ ИИ-персон, проверка чувствительности к цене, рекламных текстов и концепций продукта за минуты.",
    metaTitleRu: "Виртуальная фокус-группа: синтетические респонденты",
    messageRu: `🎯 Что такое виртуальная фокус-группа и почему она вытесняет классические исследования

Раньше фокус-группа занимала 3–4 недели:
• набрать 8–12 участников ($50–200 каждому)
• арендовать помещение
• нанять модератора
• разобрать качественные данные

Итого: $3 000–8 000, четыре недели — и всего 10 мнений.

Виртуальные фокус-группы с синтетическими респондентами полностью меняют эту арифметику.

Как это работает:
Вы описываете целевую аудиторию: возраст 28–35, большой город, доход семьи от $60 тыс., интерес к фитнесу. ИИ создаёт панель синтетических персон — у каждой устойчивые демографические данные, привычки трат, образ жизни и манера общения, построенные на моделях данных о населении.

Вы проводите тест: показываете концепцию продукта, рекламный текст, страницу с ценами или сценарий интерфейса. Персоны отвечают независимо, спорят друг с другом и находят возражения, о которых вы не подумали.

Для чего это подходит:
✅ проверка концепции продукта до разработки
✅ проверка чувствительности к цене ($49 в месяц, $79 или $99)
✅ сравнение рекламных текстов без запуска настоящей рекламы
✅ понимание, почему целевой клиент скажет «нет»

Чего это не заменяет:
❌ эмоциональных нюансов и языка тела
❌ узких аудиторий с очень специфическим жизненным опытом
❌ юридических исследований, где нужно согласие реальных людей

Наш Synth Focus Lab позволяет собрать панель из 5–50+ респондентов. Одну и ту же концепцию можно параллельно проверить на нескольких демографических профилях — с классическим исследованием это невозможно при любом разумном бюджете.

Что мы постоянно слышим от продуктовых команд: «Мы думали, что знаем, чего хотят клиенты. Синтетическая панель показала, что мы ошиблись с ценой. Мы изменили её до запуска, и конверсия оказалась на 40% выше прогноза».`,
  },
  105: {
    updatedAtRu: "2026-12-19T00:00:00.000Z",
    titleRu: "Мониторинг конкурентов: от Google Alerts к ИИ-аналитике",
    descriptionRu:
      "Уровень 1: Google Alerts (всегда отстаёт на 2 недели). Уровень 2: таблицы, 8 часов в неделю. Уровень 3 (Business Pulse): ежедневный ИИ-мониторинг, оценка важности сигналов, сводки и анализ вакансий конкурентов.",
    metaTitleRu: "Мониторинг конкурентов: от Google Alerts к ИИ",
    messageRu: `📡 Мониторинг конкурентов: от Google Alerts к ИИ-аналитике

Google Alerts бесплатен. А ещё он присылает сырой список ссылок без контекста, без приоритетов и с задержкой 24–72 часа. Если конкурент снизил цены или выпустил новый продукт, вы узнаёте об этом, когда клиент упомянет это на встрече.

Как на самом деле устроена профессиональная конкурентная разведка:

Уровень 1 — базовый (так делает большинство компаний)
• Google Alerts на упоминания бренда
• ручная проверка сайтов раз в месяц
• изредка — лента LinkedIn

Результат: вы всегда отстаёте на 2–4 недели

Уровень 2 — системный
• еженедельные снимки сайтов конкурентов
• таблицы с ценами (обновляются вручную)
• RSS-ленты отраслевых новостей

Результат: 6–8 часов работы аналитика в неделю, и всё равно в основном с опозданием

Уровень 3 — с ИИ (подход Business Pulse)
• ежедневный автоматический мониторинг сайтов конкурентов, страниц с ценами, соцсетей, новостей и вакансий
• оценка ИИ: каждый сигнал получает балл важности для бизнеса (изменение цены — высокий, новый пост в блоге — низкий)
• структурированная сводка: «Конкурент X во вторник снизил цену корпоративного тарифа на 15%. Это второе снижение за 6 месяцев. Контекст: в декабре они привлекли $8 млн».
• настраиваемые оповещения: еженедельные отчёты в PDF, мгновенные уведомления в Telegram о важных сигналах, ежемесячные обзоры трендов

Почему важны вакансии: если конкурент начал нанимать 5 инженеров для «интеграции платежей», скорее всего, через 3–6 месяцев он запустит биллинг. Это уже аналитика, а не просто информация.

Разница между информацией и аналитикой — в анализе. ИИ-мониторинг конкурентов не просто собирает данные, он объясняет, что они значат для вашего бизнеса.`,
  },

  // ── [19.12.2026 · owner «Б. сниппеты»] Titles for search results. Google (GSC 30 d, 19.12): these pages sit on page 1
  // with 0–1 clicks; their titles were 67–76 chars, cut off in results and too long for Bing (> 65).
  214: {
    updatedAtRu: "2026-12-19T00:00:00.000Z", // RU text at this address since the 1010 → 214 redirect (19.12)
    metaTitleRu: "ИИ-премия Дарвина 2025: главные провалы года", // the title itself is 88 chars
  },
  216: {
    updatedAtEn: "2026-12-19T00:00:00.000Z",
    updatedAtRu: "2026-12-19T00:00:00.000Z",
    // 421 impressions, position 9.9, 1 click; queries: «idiot shoes», «were crocs invented for a movie», «crocs idiocracy»
    metaTitleEn: "Were Crocs Invented for Idiocracy? The Real Story",
    metaDescriptionEn:
      "No — Crocs launched in 2002 as boat shoes. Idiocracy (2006) picked them as 'shoes from a stupid future'. How a material nobody wanted became a $100+ icon.",
    metaTitleRu: "Кроксы и «Идиократия»: их правда придумали для фильма?",
    metaDescriptionRu:
      "Нет: Crocs вышли в 2002 году как обувь для яхтсменов, а «Идиократия» (2006) выбрала их как «обувь из глупого будущего». Как странный материал стал модой за $100+.",
  },
  207: {
    updatedAtEn: "2026-12-19T00:00:00.000Z",
    metaTitleEn: "Planned Obsolescence: Why Gadgets Break After Warranty",
  },
  208: {
    updatedAtEn: "2026-12-19T00:00:00.000Z",
    metaTitleEn: "James Dyson's 5,127 Prototypes: Persistence Story",
  },
  212: {
    updatedAtEn: "2026-12-19T00:00:00.000Z",
    metaTitleEn: "Client Says 'Too Expensive'? 5 Ways to Respond",
  },
};

async function getBlobUrl(): Promise<string | null> {
  try {
    const { list } = await import("@vercel/blob");
    const { blobs } = await list({ prefix: "blog-posts" });
    const found = blobs.find((b) => b.pathname === BLOB_PATHNAME);
    return found?.url ?? null;
  } catch {
    return null;
  }
}

// [19.12.2026 · owner «230+ бизнес-планов + 15 стран — правда»] Fixes inside texts that live in Vercel Blob: an override
// cannot replace a Blob text (the Blob field wins), so the exact phrase is replaced after merging.
const textCorrections: Record<number, Array<[string, string]>> = {
  101: [["200+ business plans across 15 countries", "230+ business plans across 15 countries"]],
  // [22.12.2026 · owner «А 4 ок»] no unsourced testimonial, «8–15 min», no «temperature ≤ 0.2 guarantees precision»
  102: [["⏱ 7–15 minutes delivery", "⏱ 8–15 minutes delivery"], ["MarketSense AI: 7–15 minutes, live data", "MarketSense AI: 8–15 minutes, live data"]],
  104: [["\n\nThe insight we keep hearing from product teams: \"We thought we knew what customers wanted. The synthetic panel told us we were wrong about the price point. We changed it before launch and the conversion rate was 40% higher than projected.\"", ""]],
  220: [["market and competitor analysis is performed by an AI model running at temperature ≤ 0.2 (which ensures precise interpretation of numbers and eliminates data manipulation)", "market and competitor analysis is performed by an AI model that reads only the collected data"], ["search agent, Python financial models, temperature ≤ 0.2, Skeptic Agent.", "search agent, Python financial models, Skeptic Agent."], ["анализ рынка и конкурентов производит модель ИИ с температурой до 0.2 (что гарантирует точную трактовку чисел, исключает манипуляцию данными)", "анализ рынка и конкурентов производит модель ИИ, которая читает только собранные данные"], ["RAG-архитектура, Python-финмоделирование, Skeptic Agent и температура модели до 0.2.", "RAG-архитектура, Python-финмоделирование и Skeptic Agent."],
    // [29.12.2026 · owner 26.12 «пока без даты, пиши "бета планируется"»] the EN text lives in Blob: d5f6110 changed only RU
    ["I hope to have a beta version ready this spring. Though it's already spring 🤦‍♂️", "Beta testing is planned."]],
};

// [22.12.2026 · owner «что надо перенесем на даты 2026 года»] Posts whose date was earlier than the event they describe.
// Applied by slug after merging, so it covers the Blob texts (EN) and the code twins (RU) alike. The new date is
// after the event: Amodei essay 27.01.2026; Bloomberg circular-deals map 07.10.2025; AI Darwin Awards 2025 winners
// announced February 2026; Claude Mythos Preview / Project Glasswing 07.04.2026.
const dateCorrections: Record<string, string> = {
  "ai-adolescence-risks-amodei": "2026-01-31T09:00:00Z",
  "ai-bubble-investment-who-pays": "2026-01-14T09:00:00Z",
  "ai-darwin-awards-2025-top-fails": "2026-03-02T09:00:00Z",
  "anthropic-mythos": "2026-04-10T09:00:00Z",
};

function enrichPosts(basePosts: BilingualPost[]): BilingualPost[] {
  // Build slug → ruPost map for Russian content merging
  const ruBySlug = new Map<string, BilingualPost>(
    staticPostsRuBilingual
      .filter((p) => p.slug)
      .map((p) => [p.slug!, p])
  );

  const enriched = basePosts.map((p) => {
    // Apply EN metadata (slug, title, description) from enPostMeta if missing
    const enMeta = enPostMeta[p.id];
    const withEnMeta: BilingualPost = enMeta ? {
      ...p,
      slug: p.slug || enMeta.slug,
      titleEn: p.titleEn || enMeta.titleEn,
      descriptionEn: p.descriptionEn || enMeta.descriptionEn,
    } : p;

    // Merge Russian content by slug
    const slug = withEnMeta.slug;
    if (slug && ruBySlug.has(slug)) {
      const ru = ruBySlug.get(slug)!;
      ruBySlug.delete(slug);
      return {
        ...withEnMeta,
        messageRu: withEnMeta.messageRu || ru.messageRu,
        titleRu: withEnMeta.titleRu || ru.titleRu,
        descriptionRu: withEnMeta.descriptionRu || ru.descriptionRu,
        category: withEnMeta.category || ru.category,
        author: withEnMeta.author || ru.author,
      };
    }
    return withEnMeta;
  });

  const byId = new Map<number, BilingualPost>(enriched.map((post) => [post.id, post]));
  // RU twins (1001–1016) live only in code: Blob holds the EN half of each pair, so without
  // this fallback the pair never merged on prod and /ru/blog/* showed the English text.
  // A code twin is merged only when its own URL already redirects to the EN post — otherwise
  // it is a live page of its own and merging would publish the same text under two URLs.
  const ruTwinById = new Map<number, BilingualPost>(staticPostsRuBilingual.map((post) => [post.id, post]));
  const redirectedTwin = (ruId: number, enSlug?: string) => {
    const twin = ruTwinById.get(ruId);
    return twin?.slug && enSlug && BLOG_SLUG_REDIRECTS[twin.slug] === enSlug ? twin : undefined;
  };

  for (const { enId, ruId } of mirroredLocalePairs) {
    const enPost = byId.get(enId);
    const ruPost = byId.get(ruId) ?? redirectedTwin(ruId, enPost?.slug);
    if (!enPost || !ruPost) continue;

    enPost.titleRu ||= ruPost.titleRu;
    enPost.descriptionRu ||= ruPost.descriptionRu;
    enPost.messageRu ||= ruPost.messageRu;
    enPost.category ||= ruPost.category;
    enPost.author ||= ruPost.author;
    enPost.updatedAtRu ||= ruPost.updatedAtRu; // the RU page shows the twin's text — its edit date is the RU one

    ruPost.titleEn ||= enPost.titleEn;
    ruPost.descriptionEn ||= enPost.descriptionEn;
    ruPost.messageEn ||= enPost.messageEn;
  }

  // Add Russian-only posts not matched to any EN post (copies: overrides below must not mutate the static list)
  const ruOnlyPosts = [...ruBySlug.values()].map((p) => ({ ...p }));

  // [19.12.2026] Overrides cover the RU-only code posts too: on prod (Blob holds 28 EN posts) 1006/1007/1017/1018 come
  // only from ruOnlyPosts, so their written English text was never applied and /blog/<slug> showed the Russian one —
  // the same «Blob vs code» class as c65ff18 (30.09) and 98ad6a7 (03.12). Locally (no Blob) they were in `enriched`.
  for (const post of [...enriched, ...ruOnlyPosts]) {
    const override = manualLocaleOverrides[post.id];
    if (!override) continue;
    Object.assign(post, {
      ...override,
      titleEn: post.titleEn || override.titleEn,
      titleRu: post.titleRu || override.titleRu,
      descriptionEn: post.descriptionEn || override.descriptionEn,
      descriptionRu: post.descriptionRu || override.descriptionRu,
      messageEn: post.messageEn || override.messageEn || "",
      messageRu: post.messageRu || override.messageRu || "",
    });
  }

  for (const post of enriched) {
    for (const [from, to] of textCorrections[post.id] ?? []) {
      for (const key of ["messageEn", "messageRu", "descriptionEn", "descriptionRu"] as const) {
        if (post[key]?.includes(from)) post[key] = post[key]!.split(from).join(to);
      }
    }
  }

  for (const post of [...enriched, ...ruOnlyPosts]) {
    const corrected = post.slug ? dateCorrections[post.slug] : undefined;
    if (corrected) post.createdAt = corrected;
  }

  return [...enriched, ...ruOnlyPosts].sort(
    (a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime()
  );
}

// Кэш результата: билд зовёт getBlogPosts десятки раз (generateStaticParams +
// generateMetadata + page на каждый пост) — без кэша это десятки Blob `list()`
// (advanced operations), что выжигало лимит Hobby-плана (6.2k/2k). TTL держит
// ≤1 обращения к Blob за окно; staleness рантайма ≤ TTL (блог почти статичен).
let _postsCache: { at: number; data: BilingualPost[] } | null = null;
const POSTS_CACHE_TTL_MS = 60_000;

/**
 * Статьи из кода (codeArticlePosts) присутствуют всегда, какой бы источник ни ответил.
 * Код — источник истины для них: копия с тем же id или slug из Blob (админка
 * при недоступном Blob сохраняла туда весь статический список) заменяется.
 */
export function withCodeArticles(
  posts: BilingualPost[],
  articles: BilingualPost[] = codeArticlePosts
): BilingualPost[] {
  const ids = new Set(articles.map((a) => a.id));
  const slugs = new Set(articles.map((a) => a.slug).filter(Boolean));
  const rest = posts.filter((p) => !ids.has(p.id) && !(p.slug && slugs.has(p.slug)));
  // Копии: enrichPosts мутирует объекты постов.
  return [...rest, ...articles.map((a) => ({ ...a }))];
}

async function _loadBlogPosts(): Promise<BilingualPost[]> {
  if (!HAS_BLOB) return enrichPosts(withCodeArticles(allStaticPosts));

  try {
    const url = await getBlobUrl();
    if (url) {
      const res = await fetch(url, { cache: "no-store" });
      if (res.ok) {
        const blobPosts: BilingualPost[] = await res.json();
        return enrichPosts(withCodeArticles(blobPosts));
      }
    }
  } catch {}

  return enrichPosts(withCodeArticles(allStaticPosts));
}

export async function getBlogPosts(): Promise<BilingualPost[]> {
  if (_postsCache && Date.now() - _postsCache.at < POSTS_CACHE_TTL_MS) {
    return _postsCache.data;
  }
  const data = await _loadBlogPosts();
  _postsCache = { at: Date.now(), data };
  return data;
}

export async function getCanonicalBlogPosts(): Promise<BilingualPost[]> {
  const posts = await getBlogPosts();
  return posts.filter((post) => post.slug && !BLOG_SLUG_REDIRECTS[post.slug]);
}

export async function getBlogPostBySlug(slug: string): Promise<BilingualPost | null> {
  const posts = await getBlogPosts();
  return posts.find((p) => p.slug === slug) ?? null;
}
