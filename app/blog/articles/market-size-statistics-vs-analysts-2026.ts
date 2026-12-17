import type { BilingualPost } from "../staticPosts";

const marketSenseEn = "https://www.upgrowplan.com/solutions/marketResearch/descriptionPage";
const marketSenseRu = "https://www.upgrowplan.com/ru/solutions/marketResearch/descriptionPage";
const tamSamSom = "https://www.upgrowplan.com/blog/tam-sam-som-market-sizing";
const eurostatSbs = "https://ec.europa.eu/eurostat/databrowser/view/sbs_ovw_act/default/table";
const eurostatMethod = "https://ec.europa.eu/eurostat/cache/metadata/en/sbs_esms.htm";
const euRegulation = "https://eur-lex.europa.eu/eli/reg/2019/2152";
const censusNonemployer = "https://www.census.gov/programs-surveys/nonemployer-statistics.html";
const censusEconomic = "https://www.census.gov/programs-surveys/economic-census.html";
const eyShadow =
  "https://www.ey.com/content/dam/ey-unified-site/ey-com/en-gl/insights/tax/documents/ey-gl-shadow-economy-report-02-2025.pdf";
const credence = "https://www.credenceresearch.com/report/spain-hair-salon-service-market";
const deepMarket = "https://deepmarketinsights.com/vista/insights/professional-beauty-services-market/spain";
const polaris = "https://www.polarismarketresearch.com/blog/why-market-size-numbers-differ-between-research-firms";
const cbInsights = "https://www.cbinsights.com/research/team-blog/industry-analyst-market-sizings";

export const marketSizeStatisticsVsAnalystsPost: BilingualPost = {
  id: 5010,
  slug: "market-size-estimates-statistics-vs-analysts",
  category: "Исследование рынка",
  author: "Denis Naletov",
  createdAt: "2026-12-17T10:00:00.000Z",
  titleEn: "How Accurate Are Market Size Estimates? Official Statistics vs Analysts",
  titleRu: "Насколько правы те, кто считает размер рынка? Статистика против аналитиков",
  descriptionEn:
    "Market size is estimated, not measured. Analyst reports, official statistics and bottom-up math each have known biases — and checking them against each other takes minutes.",
  descriptionRu:
    "Размер рынка не измеряют, а оценивают. У отчётов агентств, официальной статистики и расчёта снизу свои известные ошибки — и сверить их между собой можно за несколько минут.",
  metaTitleEn: "Market Size Estimates: Statistics vs Analyst Reports",
  metaTitleRu: "Размер рынка: статистика против аналитиков",
  metaDescriptionEn:
    "Why market size figures differ by 5x or more, where official statistics and analyst reports go wrong, and a five-minute sanity check using the number of businesses.",
  metaDescriptionRu:
    "Почему оценки размера рынка расходятся в разы, где ошибаются статистика и агентства и как за пять минут проверить любую цифру через число бизнесов.",
  messageEn: "",
  messageRu: "",
  bodyEn: `
<p>Market size (TAM) is almost never measured. It is estimated. Founders usually get it from one of three places, and each has its own systematic error:</p>
<ol>
  <li><strong>Research agencies.</strong> The method is closed, and figures for the same market can differ several times over.</li>
  <li><strong>Official statistics</strong> (Eurostat, national statistical offices). The method is public and based on mandatory reporting. But it measures an industry, not your niche, it does not see the shadow economy, and it runs two to four years behind.</li>
  <li><strong>Bottom-up math</strong> ("residents × share who buy × average ticket × frequency", or "number of businesses × revenue per business"). The formula is transparent, but every multiplier is an assumption.</li>
</ol>
<p>There is no perfect source. But the errors of these three are different and known, so they can be checked against each other. That cross-check is the closest thing to a perfect tool.</p>

<h2>Example: beauty salons in Spain</h2>
<table>
  <thead><tr><th>Source</th><th>What is measured</th><th>Market size</th></tr></thead>
  <tbody>
    <tr><td><a href="${credence}">Credence Research</a></td><td>Hair salon services, 2024</td><td>$912 million</td></tr>
    <tr><td><a href="${deepMarket}">Deep Market Insights</a></td><td>Professional beauty services, 2025</td><td>$4.89 billion</td></tr>
    <tr><td><a href="${eurostatSbs}">Eurostat</a></td><td>Industry "hairdressing and other beauty treatment" (NACE S96.02), 2024</td><td><strong>€5.35 billion</strong>, 140,439 enterprises, 222,247 people employed</td></tr>
  </tbody>
</table>
<ul>
  <li>The two agencies differ by more than <strong>5×</strong>. Most of the gap is the definition: one counts only hair salons, the other all professional beauty services. The broader figure lands close to the official turnover. In search results you will also find pages with figures in the low millions for the same market.</li>
  <li><strong>The sanity check: divide by the number of businesses.</strong> €5.35 billion / 140,439 salons ≈ <strong>€38,100</strong> revenue per salon per year — plausible for a small salon. Now suppose a page says the Spanish market is €5 million. That would be about €36 per salon per year — less than one customer. Counting businesses exposes such a figure instantly.</li>
</ul>

<h2>What our own check showed: 35 local businesses in 13 EU countries</h2>
<p>We compared the market-size (TAM) figures printed in our own past reports — taken from public analyst pages — with Eurostat's official 2024 turnover for the same industry in the same country.</p>
<ul>
  <li><strong>16 cases where the business matches the industry</strong> (phone repair, beauty salons, cleaning, law firms, consulting and others). The median estimate was <strong>about 24× smaller</strong> than the official turnover. In 12 of 16 cases it was more than 10× smaller; in 2 of 16 it was larger.</li>
  <li><strong>19 cases where the business is a niche inside the industry</strong> (a pizzeria inside "restaurants", a coffee shop inside "bars and cafés"). The estimate never exceeded the industry's turnover. That is expected: a niche cannot be bigger than its industry.</li>
</ul>
<p>An honest caveat: part of the gap comes from mistakes in how our service selected figures, and we are fixing them. But much of it comes from the pages themselves. Many are auto-generated "reports" where the same number repeats across pages and millions get confused with billions.</p>

<h2>How right is official statistics?</h2>
<p><strong>What it does well.</strong> Turnover comes from mandatory business reporting and tax data, excluding VAT. The method is published (<a href="${euRegulation}">EU Regulation 2019/2152</a>, <a href="${eurostatMethod}">Eurostat SBS methodology</a>). It also covers personal services such as salons, dry cleaners and pet care.</p>
<p><strong>Where it is systematically off:</strong></p>
<ol>
  <li><strong>Shadow economy.</strong> Cash and unreported services do not reach the reports. EY estimates the shadow economy in 2023 at 6.7% of GDP in France, 6.8% in Germany and 7.8% in Italy (<a href="${eyShadow}">EY, 2025</a>); other methods give noticeably higher figures. Salons, repairs and cleaning use more cash than average, so statistics tends to <strong>understate</strong> these markets.</li>
  <li><strong>Industry ≠ niche.</strong> A pizzeria is counted inside all restaurants, dog grooming inside "other personal services". Without the niche's share, the official figure works only as an upper bound.</li>
  <li><strong>Classification by main activity.</strong> A salon inside a store, or a chain that mostly sells cosmetics, can land in a different code.</li>
  <li><strong>Sales to businesses.</strong> Turnover includes B2B sales; household spending does not.</li>
  <li><strong>Time lag of two to four years.</strong> In December 2026 the latest data are: Eurostat — 2024; US nonemployer statistics — 2024; US County Business Patterns — 2023; the US Economic Census — 2022 (it runs every five years; the next one covers 2027). For fast-growing niches this matters: a market growing 8% a year is a quarter bigger three years later. Roll the figure forward by the growth rate instead of printing it as today's.</li>
  <li><strong>Not every business is in the headline number.</strong> US beauty salons (NAICS 812112), 2022: the <a href="${censusEconomic}">Economic Census</a> shows <strong>$25.7 billion</strong> from 83,392 establishments with employees. Separate <a href="${censusNonemployer}">nonemployer statistics</a> for the same year add another <strong>$24.3 billion</strong> from 823,967 self-employed stylists and technicians. Take only the census figure and you understate the market by half: it is about <strong>$50 billion</strong>. By count, self-employed businesses outnumber salons with staff about 10 to 1.</li>
</ol>

<h2>Where agencies go wrong</h2>
<p>The agencies themselves acknowledge it (see <a href="${polaris}">Polaris Market Research</a> and <a href="${cbInsights}">CB Insights</a>):</p>
<ul>
  <li>different market definitions;</li>
  <li>different geography;</li>
  <li>manufacturer revenue versus consumer spending;</li>
  <li>estimates built on estimates, with an invisible chain of assumptions;</li>
  <li>plus mass-produced template pages.</li>
</ul>

<h2>What a "perfect tool" could look like</h2>
<p>Not one correct number, but <strong>three independent measurements and an explanation of the gaps</strong>:</p>
<ol>
  <li><strong>Top-down: official industry turnover</strong>, adjusted: add self-employed businesses where statistics counts them separately (as in the US); add the shadow share; subtract sales to businesses; multiply by the niche's share; roll forward from the data year to the current year.</li>
  <li><strong>Through the number of businesses:</strong> number of enterprises (statistics or maps) × revenue per business. Revenue per business can be estimated from real prices and capacity.</li>
  <li><strong>Bottom-up demand:</strong> residents × share who buy × ticket × frequency. Household spending by category (COICOP, Eurostat) gives an upper bound.</li>
  <li><strong>Agencies</strong> as a fourth opinion — and only if the figure actually appears on an open page.</li>
</ol>
<p>If the three measurements agree within 2–3×, the estimate can be trusted. If not, the gap is almost always explained by how the market is defined — and that explanation is worth more than the number itself.</p>
<p>More on the difference between TAM, SAM and SOM: <a href="${tamSamSom}">TAM, SAM and SOM explained</a> (in Russian).</p>

<blockquote><p><strong>Don't trust a single market-size figure — not even from official statistics. Check it against the number of businesses. It takes five minutes, and many published figures fail this test.</strong></p></blockquote>

<p>See how market research built on live competitor data and checked calculations works: <a href="${marketSenseEn}">MarketSense by Upgrowplan</a>.</p>
`,
  bodyRu: `
<p>Размер рынка (TAM) почти никогда не измеряют — его оценивают. Обычно цифру берут из одного из трёх источников, и у каждого своя систематическая ошибка:</p>
<ol>
  <li><strong>Аналитические агентства.</strong> Метод закрыт, а цифры по одному и тому же рынку могут расходиться в разы.</li>
  <li><strong>Официальная статистика</strong> (Евростат, национальные статбюро). Метод открыт и опирается на обязательную отчётность. Но она измеряет вид деятельности, а не вашу нишу, не видит теневой рынок и запаздывает на 2–4 года.</li>
  <li><strong>Расчёт снизу</strong> («жители × доля покупающих × чек × частота» или «число бизнесов × выручка одного»). Формула прозрачна, но каждый множитель — допущение.</li>
</ol>
<p>Идеального источника нет. Но ошибки у этих трёх разные и известные, поэтому их можно сверить между собой. Именно сверка ближе всего к «идеальному инструменту».</p>

<h2>Пример: салоны красоты в Испании</h2>
<table>
  <thead><tr><th>Источник</th><th>Что измеряется</th><th>Размер рынка</th></tr></thead>
  <tbody>
    <tr><td><a href="${credence}">Credence Research</a></td><td>Услуги парикмахерских, 2024</td><td>$912 млн</td></tr>
    <tr><td><a href="${deepMarket}">Deep Market Insights</a></td><td>Профессиональные бьюти-услуги, 2025</td><td>$4,89 млрд</td></tr>
    <tr><td><a href="${eurostatSbs}">Евростат</a></td><td>Вид деятельности «парикмахерские и салоны красоты» (NACE S96.02), 2024</td><td><strong>€5,35 млрд</strong>, 140 439 предприятий, 222 247 занятых</td></tr>
  </tbody>
</table>
<ul>
  <li>Два агентства расходятся больше чем в <strong>5 раз</strong>. Главная причина — определение рынка: одно считает только парикмахерские, другое — все профессиональные бьюти-услуги. Более широкая цифра оказывается близка к официальному обороту. А в поисковой выдаче по тому же рынку встречаются страницы и с цифрами в единицы миллионов.</li>
  <li><strong>Проверка на здравый смысл: разделите на число бизнесов.</strong> €5,35 млрд / 140 439 салонов ≈ <strong>€38 100</strong> выручки на салон в год — правдоподобно для небольшого салона. Теперь представьте страницу, где рынок Испании оценён в €5 млн. Это около €36 на салон в год — меньше одного клиента. Простой подсчёт числа бизнесов разоблачает такую цифру мгновенно.</li>
</ul>

<h2>Что показала наша собственная проверка: 35 местных бизнесов в 13 странах ЕС</h2>
<p>Мы сравнили размер рынка (TAM), напечатанный в наших прошлых отчётах и взятый с открытых страниц аналитиков, с официальным оборотом той же отрасли в той же стране по Евростату за 2024 год.</p>
<ul>
  <li><strong>16 кейсов, где бизнес совпадает с видом деятельности</strong> (ремонт телефонов, салоны красоты, клининг, юридические фирмы, консалтинг и другие). Медианная оценка оказалась <strong>примерно в 24 раза меньше</strong> официального оборота. В 12 из 16 кейсов — больше чем в 10 раз меньше; в 2 из 16 — больше официального оборота.</li>
  <li><strong>19 кейсов, где бизнес — ниша внутри отрасли</strong> (пиццерия внутри «ресторанов», кофейня внутри «баров и кафе»). Ни разу оценка не превысила оборот отрасли. Это ожидаемо: ниша не может быть больше отрасли.</li>
</ul>
<p>Честная оговорка: часть расхождения — ошибки того, как наш сервис отбирал цифры, и мы их исправляем. Но во многом виноваты сами страницы. Многие из них — автоматически сгенерированные «отчёты», где одна и та же цифра кочует со страницы на страницу, а миллионы путаются с миллиардами.</p>

<h2>Насколько права статистика</h2>
<p><strong>Что она делает хорошо.</strong> Оборот берётся из обязательной отчётности и налоговых данных, без НДС. Метод опубликован (<a href="${euRegulation}">регламент ЕС 2019/2152</a>, <a href="${eurostatMethod}">описание метода Евростата</a>). Охвачены и личные услуги: салоны, химчистки, уход за животными.</p>
<p><strong>Где она систематически ошибается:</strong></p>
<ol>
  <li><strong>Теневой рынок.</strong> Наличные и неучтённые услуги в отчётность не попадают. По оценке EY, теневая экономика в 2023 году составляла 6,7% ВВП во Франции, 6,8% в Германии и 7,8% в Италии (<a href="${eyShadow}">EY, 2025</a>); другие методы дают заметно более высокие цифры. В салонах, ремонте и уборке наличных больше среднего, поэтому статистика такие рынки скорее <strong>занижает</strong>.</li>
  <li><strong>Вид деятельности ≠ ниша.</strong> Пиццерия учитывается внутри всех ресторанов, груминг — внутри «прочих личных услуг». Без доли ниши официальная цифра работает только как верхняя граница.</li>
  <li><strong>Классификация по основному виду деятельности.</strong> Салон внутри магазина или сеть, которая в основном торгует косметикой, может попасть в другой код.</li>
  <li><strong>Продажи бизнесу.</strong> Оборот включает продажи компаниям, расходы населения — нет.</li>
  <li><strong>Запаздывание на 2–4 года.</strong> В декабре 2026 года самые свежие данные такие: Евростат — 2024 год; статистика самозанятых США — 2024; ежегодная статистика заведений США — 2023; экономическая перепись США — 2022 (проводится раз в пять лет, следующая — за 2027 год). Для быстрорастущих ниш это не мелочь: рынок, растущий на 8% в год, за три года вырастает на четверть. Цифру нужно переносить на текущий год по темпу роста, а не печатать как сегодняшнюю.</li>
  <li><strong>Не все бизнесы попадают в «главную» цифру.</strong> Салоны красоты США (NAICS 812112), 2022 год: <a href="${censusEconomic}">экономическая перепись</a> показывает <strong>$25,7 млрд</strong> выручки у 83 392 заведений с наёмными сотрудниками. Отдельная <a href="${censusNonemployer}">статистика самозанятых</a> за тот же год добавляет ещё <strong>$24,3 млрд</strong> у 823 967 мастеров. Кто берёт одну цифру переписи, занижает рынок вдвое: на самом деле он около <strong>$50 млрд</strong>. А по числу бизнесов самозанятых примерно в 10 раз больше, чем салонов с персоналом.</li>
</ol>

<h2>Где ошибаются агентства</h2>
<p>Это признают и сами агентства (см. <a href="${polaris}">Polaris Market Research</a> и <a href="${cbInsights}">CB Insights</a>):</p>
<ul>
  <li>разные определения рынка;</li>
  <li>разная география;</li>
  <li>выручка производителя или расходы покупателя;</li>
  <li>«оценки поверх оценок» с невидимой цепочкой допущений;</li>
  <li>плюс промышленный выпуск шаблонных страниц.</li>
</ul>

<h2>Каким мог бы быть «идеальный инструмент»</h2>
<p>Не одна правильная цифра, а <strong>три независимых измерения и разбор расхождений</strong>:</p>
<ol>
  <li><strong>Сверху — официальный оборот вида деятельности</strong> с поправками: сложить бизнесы с сотрудниками и самозанятых, если статистика считает их отдельно (как в США); прибавить долю теневого рынка; вычесть продажи бизнесу; умножить на долю ниши; перенести с года данных на текущий год.</li>
  <li><strong>Через число бизнесов:</strong> число предприятий (статистика или карты) × выручка одного. Выручку одного бизнеса можно посчитать из реальных цен и загрузки.</li>
  <li><strong>Снизу — спрос:</strong> жители × доля покупающих × чек × частота. Расходы населения по статьям (COICOP, Евростат) дают верхнюю границу.</li>
  <li><strong>Агентства</strong> — как четвёртое мнение, и только если цифра действительно стоит на открытой странице.</li>
</ol>
<p>Если три измерения сходятся в пределах 2–3 раз, оценке можно доверять. Если нет — расхождение почти всегда объясняется определением рынка, и это объяснение ценнее самой цифры.</p>
<p>Подробнее о разнице между TAM, SAM и SOM: <a href="${tamSamSom}">ТАМы, САМы и СОМы: как ловить недоступных рыбов</a>.</p>

<blockquote><p><strong>Не верьте одной цифре размера рынка — даже из статистики. Проверьте её числом бизнесов: это пять минут, и многие опубликованные цифры этот тест не проходят.</strong></p></blockquote>

<p>Посмотрите, как работает исследование рынка на живых данных о конкурентах и с проверенными расчётами: <a href="${marketSenseRu}">MarketSense от Upgrowplan</a>.</p>
`,
};
