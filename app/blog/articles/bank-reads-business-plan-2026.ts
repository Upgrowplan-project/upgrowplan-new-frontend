import type { BilingualPost } from "../staticPosts";

// [23.12.2026 · owner «D № 2» + his three points: growth without a loan, collateral, profitability below the cost of credit]
// Written from the owner's own experience (10 years as a credit officer at Sberbank — INFO.md §0, confirmed 21.12).
// The DSCR example is a labelled illustration, not client data.
const stressTestEn = "https://www.upgrowplan.com/blog/entrepreneur-rose-tinted-glasses-5-stress-test-metrics";
const stressTestRu = "https://www.upgrowplan.com/ru/blog/entrepreneur-rose-tinted-glasses-5-stress-test-metrics";
const initiatorEn = "https://www.upgrowplan.com/blog/business-plan-project-initiator-section";
const initiatorRu = "https://www.upgrowplan.com/ru/blog/business-plan-project-initiator-section";
const marketSenseEn = "https://www.upgrowplan.com/solutions/marketResearch/descriptionPage";
const marketSenseRu = "https://www.upgrowplan.com/ru/solutions/marketResearch/descriptionPage";
const consultingEn = "https://www.upgrowplan.com/products";
const consultingRu = "https://www.upgrowplan.com/ru/products";

export const bankReadsBusinessPlanPost: BilingualPost = {
  id: 5011,
  slug: "how-a-bank-reads-a-business-plan",
  category: "Методичка",
  author: "Denis Naletov",
  createdAt: "2026-12-23T10:00:00.000Z",
  titleEn: "A Business Plan Through a Banker's Eyes: Three Things a Credit Officer Sees",
  titleRu: "Бизнес-план глазами банка: три вещи, которые видит кредитный специалист",
  descriptionEn:
    "Ten years as a credit officer: why wanting to grow without a loan is a valid plan, why collateral is always a constraint, and how to check that profits can carry the loan.",
  descriptionRu:
    "10 лет кредитным специалистом: почему «расти без кредита» — нормальный план, почему залог всегда ограничение и как проверить, что прибыль выдержит платежи по кредиту.",
  metaTitleEn: "How a Bank Reads a Business Plan: A Credit Officer's View",
  metaTitleRu: "Как банк читает бизнес-план: взгляд кредитного специалиста",
  metaDescriptionEn:
    "A former credit officer on three things banks see in a business plan: growth without a loan, collateral and its limits, and whether profit covers loan payments.",
  metaDescriptionRu:
    "Бывший кредитный специалист о трёх вещах, которые банк видит в бизнес-плане: рост без кредита, залог и его ограничения, покрывает ли прибыль платежи.",
  messageEn: "",
  messageRu: "",
  bodyEn: `
<p>For ten years I worked as a credit officer at Sberbank. I assessed business plans from the bank's side and checked collateral in person — from a luxury yacht to 40 tons of frozen herring in a cold store. Then I moved to the other side of the table and started preparing business plans myself.</p>
<p>Business plan templates usually cover the same sections: market, marketing, production, finance. But in real conversations with business owners, three topics came up again and again — and templates rarely talk about them.</p>

<h2>1. "I want to grow, but I don't want a loan"</h2>
<p>This is a perfectly reasonable position. A business plan is not a loan application. It answers a different question: <strong>how much do we want to grow, and with what money?</strong></p>
<p>A loan is only one of the options. Others include:</p>
<ul>
  <li>growing step by step from your own profit;</li>
  <li>grants and subsidies — in some industries, agriculture for example, this is a common route;</li>
  <li>a partner or investor in exchange for a share of the business;</li>
  <li>a payment deferral from a supplier, or leasing equipment instead of buying it.</li>
</ul>
<p>None of them is free: a share means sharing control and profit, a grant means reporting and conditions, a deferral means a higher price. A good plan compares these options for your specific growth and shows which one costs you less. Sometimes the honest conclusion is that a loan is not needed at all.</p>

<h2>2. Collateral is always a constraint</h2>
<p>A bank looks at collateral differently from the owner. It is not interested in what you paid for it, but in how much it could get for the asset quickly if things go wrong — so collateral is valued at a discount to its market price.</p>
<p>Collateral is also checked in person. A bank employee comes to the warehouse, steps on board the yacht, counts the herring in the cold store. Not every owner wants a stranger walking around the warehouse: it takes time, brings questions, and sometimes touches on commercial secrets. And for as long as the loan lasts, a pledged asset cannot simply be sold, replaced or moved without the bank's consent.</p>
<p>What this means for the plan: decide before you go to the bank what you are ready to pledge. If the answer is "nothing", that is a strong argument for one of the other money sources from point 1.</p>

<h2>3. The profit does not cover the cost of the loan</h2>
<p>It happens, and a beautiful plan hides it well. The bank asks a simple question: <strong>does the cash the business generates cover the loan payments, with a margin?</strong> This is measured by the debt service coverage ratio — DSCR: cash flow divided by loan payments (principal plus interest). I wrote about what banks expect from it in the article on <a href="${stressTestEn}">five stress-test metrics</a>.</p>
<p>A simple illustration (not client data): a project generates 100 a month before loan payments, and the payment is 90. DSCR = 100 / 90 ≈ 1.1. On paper the plan works. But a small dip in sales or one month of late payments from customers — and the business is paying the bank out of its own reserves. In this situation the loan does not speed up growth: it takes the profit.</p>
<p>The check takes ten minutes: calculate the ratio in the pessimistic scenario too, not only the base one. If it falls below the level the bank expects, either the loan amount, the term or the business model needs to change — before you apply.</p>

<h2>What to do before going to the bank</h2>
<ol>
  <li>Decide whether you need a loan at all, or whether another source of money is cheaper for your growth.</li>
  <li>Decide what you are ready to pledge — and what you are not.</li>
  <li>Check that cash flow covers the payments with a margin in the pessimistic scenario too.</li>
  <li>Check the market the revenue is built on: competitors' real prices and demand. The whole financial model rests on these two numbers — <a href="${marketSenseEn}">MarketSense</a> shows them with a source for each figure.</li>
  <li>Write the <a href="${initiatorEn}">project initiator section</a> yourself: the bank lends to a person, not to a spreadsheet.</li>
</ol>
<p>If you want a plan prepared by someone who has assessed such plans from the bank's side, see <a href="${consultingEn}">Consulting</a>.</p>
`,
  bodyRu: `
<p>10 лет я работал кредитным специалистом в Сбербанке: оценивал бизнес-планы со стороны банка и сам проверял залоги — от шикарной яхты до 40 тонн мороженой сельди в холодильнике. Потом перешёл на другую сторону стола и стал готовить бизнес-планы сам.</p>
<p>Шаблоны бизнес-планов обычно про одни и те же разделы: рынок, маркетинг, производство, финансы. Но в живых разговорах с владельцами бизнеса раз за разом всплывали три темы, о которых в шаблонах почти не пишут.</p>

<h2>1. «Расти хочу, а кредит брать — нет»</h2>
<p>Это совершенно нормальная позиция. Бизнес-план — не заявка на кредит. Он отвечает на другой вопрос: <strong>насколько мы хотим вырасти и на какие деньги?</strong></p>
<p>Кредит — только один из вариантов. Есть и другие:</p>
<ul>
  <li>расти постепенно, на собственную прибыль;</li>
  <li>гранты и субсидии — в некоторых отраслях, например в сельском хозяйстве, это частый путь;</li>
  <li>партнёр или инвестор за долю в бизнесе;</li>
  <li>отсрочка платежа у поставщика или лизинг оборудования вместо покупки.</li>
</ul>
<p>Бесплатного среди них нет: доля — это общий контроль и общая прибыль, грант — отчётность и условия, отсрочка — более высокая цена. Хороший план сравнивает эти варианты именно для вашего роста и показывает, какой обойдётся дешевле. Иногда честный вывод такой: кредит не нужен вовсе.</p>

<h2>2. Залог — это всегда проблема и ограничение</h2>
<p>Банк смотрит на залог иначе, чем владелец. Ему неважно, за сколько вы это купили, — важно, сколько за это можно быстро выручить, если что-то пойдёт не так. Поэтому залог оценивают с дисконтом к рыночной цене.</p>
<p>И залог проверяют лично. Сотрудник банка приезжает на склад, поднимается на борт яхты, пересчитывает сельдь в холодильнике. Не каждый владелец хочет, чтобы по его складу ходил чужой человек: это время, вопросы, а иногда и коммерческая тайна. А пока действует кредит, заложенное имущество нельзя просто продать, заменить или переместить без согласия банка.</p>
<p>Что это значит для плана: до похода в банк решите, что вы готовы отдать в залог. Если ответ «ничего» — это сильный аргумент за другой источник денег из пункта 1.</p>

<h2>3. Доходности не хватает, чтобы покрыть кредит</h2>
<p>Так бывает, и красивый план это хорошо прячет. Банк задаёт простой вопрос: <strong>покрывают ли деньги, которые зарабатывает бизнес, платежи по кредиту — с запасом?</strong> Это меряют коэффициентом покрытия долга — DSCR: денежный поток, делённый на платежи по кредиту (основной долг плюс проценты). Чего банки от него ждут, я писал в статье про <a href="${stressTestRu}">пять метрик стресс-теста</a>.</p>
<p>Простой пример (условный, не данные клиента): проект приносит 100 в месяц до выплат по кредиту, а платёж — 90. DSCR = 100 / 90 ≈ 1,1. На бумаге план сходится. Но небольшое падение продаж или один месяц задержки оплат от клиентов — и бизнес платит банку из своих запасов. В такой ситуации кредит не ускоряет рост, а забирает прибыль.</p>
<p>Проверка занимает десять минут: посчитайте коэффициент не только в базовом, но и в пессимистичном сценарии. Если он ниже уровня, которого ждёт банк, менять нужно сумму, срок кредита или саму модель бизнеса — до подачи заявки.</p>

<h2>Что сделать до похода в банк</h2>
<ol>
  <li>Решить, нужен ли кредит вообще, или для вашего роста дешевле другой источник денег.</li>
  <li>Решить, что вы готовы отдать в залог — и что нет.</li>
  <li>Проверить, что денежный поток покрывает платежи с запасом и в пессимистичном сценарии.</li>
  <li>Проверить рынок, на котором построена выручка: реальные цены конкурентов и спрос. На этих двух цифрах держится вся финансовая модель — <a href="${marketSenseRu}">MarketSense</a> показывает их с источником для каждой цифры.</li>
  <li>Написать <a href="${initiatorRu}">раздел об инициаторе проекта</a> самому: банк кредитует человека, а не таблицу.</li>
</ol>
<p>Если нужен план от человека, который оценивал такие планы со стороны банка, — <a href="${consultingRu}">Консалтинг</a>.</p>
`,
};
