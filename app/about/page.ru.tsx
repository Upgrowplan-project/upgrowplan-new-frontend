"use client";

import "bootstrap/dist/css/bootstrap.min.css";
import Image from "next/image";
import Link from "next/link";
import { aboutFaqItems } from "@/lib/seo/jsonld";

export default function AboutPage() {
  const Card = ({ children }: { children: React.ReactNode }) => (
    <div className="col-md-6 mb-4 d-flex justify-content-center">
      <div
        className="card p-4 h-100 w-100 text-dark border-0"
        style={{
          backgroundColor: "#fff",
          borderRadius: "12px",
          transition: "all 0.3s ease",
        }}
        onMouseEnter={(e) => {
          const el = e.currentTarget;
          el.style.backgroundColor = "#d9ebf5";
          el.style.boxShadow = "0 6px 20px rgba(0,0,0,0.2)";
          el.style.transform = "scale(1.03)";
        }}
        onMouseLeave={(e) => {
          const el = e.currentTarget;
          el.style.backgroundColor = "#fff";
          el.style.boxShadow = "none";
          el.style.transform = "scale(1)";
        }}
      >
        {children}
      </div>
    </div>
  );

  // Компонент для блоков на полную ширину (без hover-эффекта)
  const FullWidthCard = ({ children }: { children: React.ReactNode }) => (
    <div className="col-12 mb-4">
      <div
        className="card p-4 text-dark border-0 full-width-block"
        style={{
          backgroundColor: "#fff",
          borderRadius: "12px",
        }}
      >
        {children}
      </div>
    </div>
  );

  // Компонент для карточки члена команды
  const TeamMemberCard = ({
    name,
    role,
    description,
    photoSrc,
  }: {
    name: string;
    role: string;
    description: string;
    photoSrc: string;
  }) => (
    <div className="col-md-4 mb-4">
      <div
        className="text-center p-3"
        style={{
          backgroundColor: "#f8f9fa",
          borderRadius: "8px",
          height: "100%",
        }}
      >
        <div className="mx-auto mb-3" style={{ width: "80px", height: "80px" }}>
          <Image
            src={photoSrc}
            alt={`${name} фото`}
            width={80}
            height={80}
            className="rounded-circle"
            style={{ objectFit: "cover", width: "100%", height: "100%" }}
            onError={(e) => {
              const target = e.target as HTMLImageElement;
              target.style.display = "none";
            }}
          />
        </div>
        <h5 className="mb-2" style={{ color: "#1e6078" }}>
          {name}
        </h5>
        <p className="text-muted small mb-3">{role}</p>
        <p className="mb-0 small">{description}</p>
      </div>
    </div>
  );

  return (
    <div style={{ backgroundColor: "#f8f9fa", minHeight: "100vh" }}>

      {/* КОНТЕНТ СТРАНИЦЫ */}
      <main className="container py-3">

        <div className="row justify-content-center">
          <FullWidthCard>
            <h2 className="text-center mb-4" style={{ color: "#1e6078" }}>
              Основатель
            </h2>
            <p className="mb-4 text-center">
              Upgrowplan — проект одного основателя из Хайфы (Израиль): основатель создаёт продукт
              вместе с ИИ-агентами.
            </p>

            <div className="row justify-content-center">
              <TeamMemberCard
                name="Денис Налетов"
                role="Основатель, экономист, full-stack разработчик"
                description="10 лет кредитным специалистом в Сбербанке — проверял бизнес-планы со стороны банка. Затем — 230+ бизнес-планов, финансовых моделей и ТЭО для клиентов в 15 странах; клиенты привлекли $2,45 млн+. Создаёт Upgrowplan, чтобы каждую цифру в плане можно было проверить."
                photoSrc="/images/denis.jpg"
                /* Добавить пропс для отключения инициалов, если есть */
              />
            </div>
          </FullWidthCard>
        </div>

        <div className="row">
          <Card>
            <h2 className="text-center" style={{ color: "#1e6078" }}>
              Почему появился Upgrowplan
            </h2>
            <p>
              10 лет я работал кредитным специалистом в Сбербанке: проверял
              бизнес-планы со стороны банка и сам проверял залоги — от шикарной
              яхты до 40 тонн мороженой сельди в холодильнике. Потом готовил
              бизнес-планы для компаний и бизнесменов в разных странах, в том
              числе планировал на подряде в Центре помощи предпринимателям.
            </p>
            <p>
              С обеих сторон стола слабое место было одним и тем же: цифры, у
              которых нет источника, — объём рынка из ниоткуда, цена конкурента из
              другого города. Upgrowplan существует, чтобы за каждой ключевой
              цифрой стояла страница, а слабые доказательства назывались, а не
              прятались.
            </p>
            <p>
              <em>— Денис Налетов, основатель</em>
            </p>
          </Card>

          <Card>
            <h2 className="text-center" style={{ color: "#1e6078" }}>
              Наш подход
            </h2>
            <ul>
              <li>
                Честно о пробелах. Оценка помечена как оценка, а слабый случай
                получает осторожный вердикт.
              </li>
              <li>
                Лучше предупредить, чем обнадёжить. Мы скорее покажем возможный
                убыток, чем нарисуем прибыль, которую не подтверждают данные.
              </li>
              <li>
                Оставляем то, что работает. Проверяем на реальных рынках и
                убираем то, что не помогает.
              </li>
            </ul>
          </Card>
        </div>

        <div className="row">
          <Card>
            <h2 className="text-center" style={{ color: "#1e6078" }}>
              Отрасли
            </h2>
            <ul>
              <li>Фермерские хозяйства и агротуризм — 119 проектов</li>
              <li>Строительство (дома, отели) — 6 проектов</li>
              <li>Кафе и рестораны — 7 проектов</li>
              <li>Логистика и дистрибуция — 12 проектов</li>
              <li>Производственные компании - 5 проектов</li>
              <li>Технологические и сервисные стартапы - 6 проектов</li>
              <li>
                Прочие направления — от агротуризма до международной логистики
              </li>
              <li>А также: 35+ финансовых моделей и 28 исследований рынка</li>
            </ul>
          </Card>

          <Card>
            <h2 className="text-center" style={{ color: "#1e6078" }}>
              Компетенции
            </h2>
            <ul>
              <li>экономический и финансовый анализ</li>
              <li>математический анализ и экономические модели</li>
              <li>классическая и цифровая маркетинговая экспертиза</li>
              <li>налоговое и финансовое право</li>
              <li>управление ресурсами, проектами, кадрами</li>
              <li>системы учета данных 1С, SAP, Power BI</li>
              <li>обработка данных Excel, SQL, Mongo DB</li>
            </ul>
          </Card>
        </div>

        {/* Блок "Новый блок" - на полную ширину */}

        <div className="row">
          <Card>
            <h2 className="text-center" style={{ color: "#1e6078" }}>
              Что делаем следующим:
            </h2>
            <ul>
              <li>PlanMaster AI — генератор бизнес-планов на данных MarketSense (в разработке)</li>
              <li>Business Pulse Workspace — ИИ-отдел для мониторинга рынка и конкурентов</li>
              <li>Synth Focus Lab — виртуальные фокус-группы; вернётся после проверки качества</li>
              <li>Единый дашборд — централизованный доступ ко всем инструментам и отчётам</li>
            </ul>
          </Card>

          <Card>
            <h2 className="text-center" style={{ color: "#1e6078" }}>
              Стэк технологий
            </h2>
            <ul>
              <li>Python / FastAPI — бэкенд-сервисы и ИИ-пайплайны</li>
              <li>Next.js / TypeScript / React — веб-приложение</li>
              <li>PostgreSQL — основное хранилище данных</li>
              <li>RAG (Retrieval-Augmented Generation) — живой поиск контекста для LLM</li>
              <li>Интеграции LLM API (OpenAI, Anthropic, Google)</li>
              <li>Vercel + Hetzner (Dokku) — деплой и хостинг</li>
              <li>CI/CD пайплайны</li>
            </ul>
          </Card>
        </div>

        {/* ── FAQ ── */}
        <div className="row justify-content-center">
          <FullWidthCard>
            <h2 className="text-center mb-4" style={{ color: "#1e6078" }}>
              Частые вопросы
            </h2>
            <div className="accordion" id="aboutFaqRu">
              {aboutFaqItems.ru.map((item, n) => ({ id: `faq${n + 1}`, ...item })).map(({ id, q, a }, i) => (
                <div className="accordion-item border-0 mb-2" key={id} style={{ borderRadius: "8px", overflow: "hidden" }}>
                  <h3 className="accordion-header">
                    <button
                      className={`accordion-button ${i !== 0 ? "collapsed" : ""}`}
                      type="button"
                      data-bs-toggle="collapse"
                      data-bs-target={`#${id}`}
                      aria-expanded={i === 0 ? "true" : "false"}
                      style={{ fontWeight: 600, color: "#1e6078", backgroundColor: "#f0f7ff" }}
                    >
                      {q}
                    </button>
                  </h3>
                  <div
                    id={id}
                    className={`accordion-collapse collapse ${i === 0 ? "show" : ""}`}
                    data-bs-parent="#aboutFaqRu"
                  >
                    <div className="accordion-body" style={{ color: "#334155", lineHeight: 1.75 }}>
                      {a}
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </FullWidthCard>
        </div>

        {/* Блок "Мы открыты" - на полную ширину */}
        <div className="row justify-content-center">
          <FullWidthCard>
            <h2 className="text-center" style={{ color: "#1e6078" }}>
              Мы открыты
            </h2>
            <p className="text-center">
              Upgrowplan развивается вместе с сообществом. Мы ценим обратную
              связь, любим эксперименты и открыты к партнёрствам.
              <br />
              Если вы хотите предложить идею, протестировать бета-функции или
              просто поговорить — <Link href="/ru/contacts">
                оставьте заявку
              </Link>{" "}
              или напишите нам напрямую.
            </p>
            <p className="text-center mb-0">
              <a href="mailto:info@upgrowplan.com">info@upgrowplan.com</a>
              {" · "}
              <a href="https://www.linkedin.com/company/upgrowplan" target="_blank" rel="noopener noreferrer">LinkedIn</a>
              {" · "}
              <a href="https://t.me/upgrowplan" target="_blank" rel="noopener noreferrer">Telegram</a>
              {" · "}
              <a href="https://www.trustpilot.com/review/upgrowplan.com" target="_blank" rel="noopener noreferrer">
                Оставить отзыв на Trustpilot
              </a>
            </p>
          </FullWidthCard>
        </div>
      </main>
    </div>
  );
}
