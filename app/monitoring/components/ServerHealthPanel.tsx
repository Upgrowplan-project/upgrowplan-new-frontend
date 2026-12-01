"use client";

// [01.12.2026 · владелец «1 A / 2 ок / 3 Healthchecks.io»] Параметры сервера Hetzner (upgrowplan-prod-1) во вкладке «Здоровье системы».
// monitoring-service: /api/monitoring/server-metrics/latest (снимок раз в 5 мин от скрипта на сервере, проверки по порогам владельца,
// stale — больше 15 мин нет данных) и /history (точки за 24 ч). Список здоровья сервисов остаётся ниже, отдельно.

import React, { useCallback, useEffect, useState } from "react";
import { Alert, Badge, Card, Col, Row, Spinner, Table } from "react-bootstrap";
import {
  Chart as ChartJS,
  CategoryScale,
  LinearScale,
  PointElement,
  LineElement,
  Tooltip,
  Legend,
} from "chart.js";
import { Line } from "react-chartjs-2";
import { monitoringFetch } from "../lib/api";
import { fmtDateTime } from "@/lib/formatDate";

ChartJS.register(CategoryScale, LinearScale, PointElement, LineElement, Tooltip, Legend);

type Check = { status: "healthy" | "degraded" | "down"; message: string };
type Container = {
  name: string; state: string; restarts?: number | null; mem_mb?: number | null; mem_limit_mb?: number | null;
  mem_pct?: number | null; cpu_pct?: number | null;
};
type Payload = {
  host: string;
  cpu?: { cores?: number; load1?: number; load5?: number; load15?: number; busy_pct?: number | null };
  memory?: { total_mb?: number; available_mb?: number; used_pct?: number; swap_total_mb?: number; swap_used_mb?: number };
  disk?: { total_gb?: number; used_gb?: number; used_pct?: number };
  uptime_hours?: number; reboot_required_days?: number | null; updates?: number | null; security_updates?: number | null;
  fail2ban?: { banned_now?: number | null; banned_total?: number | null };
  containers?: Container[];
  postgres?: { db_size_mb?: number | null; connections?: number | null };
  redis?: { used_mb?: number | null; keys?: number | null };
  backup?: { last_at?: string | null; age_hours?: number | null; size_mb?: number | null; count?: number };
  certificates?: { app: string; domain: string; days_left: number | null }[];
  http?: { app: string; requests: number; errors_5xx: number; interval_s: number }[];
};
type Latest =
  | { available: false }
  | { available: true; host: string; collected_at: string; age_seconds: number; stale: boolean; overall: Check["status"];
      checks: Record<string, Check>; payload: Payload };
type Point = { t: string; cpu_busy_pct: number | null; mem_available_mb: number | null; disk_used_pct: number | null };

const STATUS: Record<Check["status"], { label: string; bg: string }> = {
  healthy: { label: "в порядке", bg: "success" },
  degraded: { label: "внимание", bg: "warning" },
  down: { label: "проблема", bg: "danger" },
};
const NAMES: Record<string, string> = {
  mrs: "Исследование рынка", dra: "Агент поиска данных", monitoring: "Мониторинг", users: "Пользователи",
  blog: "Блог", finmodel: "Финансовая модель", postgres: "База Postgres", redis: "Redis",
};
const n = (v: number | null | undefined, d = 0) => (v === null || v === undefined ? "—" : v.toFixed(d));
const ago = (sec: number) => (sec < 90 ? `${sec} с назад` : sec < 5400 ? `${Math.round(sec / 60)} мин назад` : `${(sec / 3600).toFixed(1)} ч назад`);

async function getJson<T>(path: string): Promise<T> {
  const r = await monitoringFetch(path);
  if (!r.ok) throw new Error(`HTTP ${r.status}`);
  return (await r.json()) as T;
}

const Tile: React.FC<{ title: string; value: string; sub?: string; status?: Check["status"] }> = ({ title, value, sub, status }) => (
  <Card className="border-0 shadow-sm h-100">
    <Card.Body className="py-2">
      <div className="text-muted small">{title}</div>
      <div className={`fs-5 fw-bold ${status === "down" ? "text-danger" : status === "degraded" ? "text-warning" : ""}`}>{value}</div>
      {sub && <div className="text-muted" style={{ fontSize: "0.75rem" }}>{sub}</div>}
    </Card.Body>
  </Card>
);

export const ServerHealthPanel: React.FC = () => {
  const [latest, setLatest] = useState<Latest | null>(null);
  const [points, setPoints] = useState<Point[]>([]);
  const [error, setError] = useState<string | null>(null);

  const load = useCallback(async () => {
    try {
      const [l, h] = await Promise.all([
        getJson<Latest>("/api/monitoring/server-metrics/latest"),
        getJson<{ points: Point[] }>("/api/monitoring/server-metrics/history?hours=24"),
      ]);
      setLatest(l);
      setPoints(h.points || []);
      setError(null);
    } catch (e) {
      setError(e instanceof Error ? e.message : String(e));
    }
  }, []);

  useEffect(() => {
    load();
    const id = setInterval(() => { if (!document.hidden) load(); }, 60000);
    return () => clearInterval(id);
  }, [load]);

  if (error) return <Alert variant="warning" className="mb-4">Параметры сервера не загрузились: {error}</Alert>;
  if (!latest) return <div className="mb-4 text-muted small"><Spinner size="sm" /> загрузка параметров сервера…</div>;
  if (!latest.available) return <Alert variant="secondary" className="mb-4">Скрипт на сервере ещё не прислал ни одного снимка.</Alert>;

  const p = latest.payload;
  const ck = latest.checks || {};
  const st = (name: string) => ck[name]?.status;
  const problems = Object.entries(ck).filter(([, c]) => c.status !== "healthy");
  const http = Object.fromEntries((p.http || []).map((h) => [h.app, h]));
  const certMin = (p.certificates || []).reduce<number | null>((m, c) => (c.days_left === null ? m : m === null ? c.days_left : Math.min(m, c.days_left)), null);
  const labels = points.map((x) => fmtDateTime(x.t).slice(-5));

  return (
    <Card className="border-0 shadow-sm mb-4">
      <Card.Header className="bg-white border-0 d-flex justify-content-between align-items-center py-3 flex-wrap gap-2">
        <h6 className="mb-0 text-brand">🖥️ Сервер {latest.host}</h6>
        <span className="small">
          <Badge bg={STATUS[latest.overall].bg} className="me-2">{STATUS[latest.overall].label}</Badge>
          <span className={latest.stale ? "text-danger fw-semibold" : "text-muted"}>
            {latest.stale ? "⚠ данные не приходят — " : "обновлено "}{ago(latest.age_seconds)}
          </span>
        </span>
      </Card.Header>
      <Card.Body className="pt-0">
        {latest.stale && (
          <Alert variant="danger" className="py-2 small">
            Больше 15 минут нет снимков: не работает скрипт на сервере или сам сервер. Внешний сторож Healthchecks.io пришлёт тревогу.
          </Alert>
        )}

        <Row className="g-2 mb-3">
          <Col md={2} sm={4} xs={6}><Tile title="Процессор" status={st("Сервер: нагрузка")} value={`${n(p.cpu?.busy_pct)} %`}
            sub={`нагрузка ${n(p.cpu?.load1, 2)} / ${n(p.cpu?.load15, 2)} · ${p.cpu?.cores ?? "?"} ядра`} /></Col>
          <Col md={2} sm={4} xs={6}><Tile title="Память свободно" status={st("Сервер: память")} value={`${n(p.memory?.available_mb)} МБ`}
            sub={`из ${n(p.memory?.total_mb)} МБ · занято ${n(p.memory?.used_pct)} %`} /></Col>
          <Col md={2} sm={4} xs={6}><Tile title="Диск" status={st("Сервер: диск")} value={`${n(p.disk?.used_pct)} %`}
            sub={`${n(p.disk?.used_gb, 1)} из ${n(p.disk?.total_gb, 1)} ГБ`} /></Col>
          <Col md={2} sm={4} xs={6}><Tile title="Подкачка" status={st("Сервер: подкачка")} value={`${n(p.memory?.swap_used_mb)} МБ`}
            sub={`из ${n(p.memory?.swap_total_mb)} МБ`} /></Col>
          <Col md={2} sm={4} xs={6}><Tile title="Работает без перезагрузки" value={`${n((p.uptime_hours ?? 0) / 24, 1)} дн.`}
            sub={p.reboot_required_days !== null && p.reboot_required_days !== undefined ? `нужна перезагрузка (${n(p.reboot_required_days, 1)} дн.)` : "перезагрузка не нужна"}
            status={st("Сервер: перезагрузка")} /></Col>
          <Col md={2} sm={4} xs={6}><Tile title="Обновления" value={`${p.security_updates ?? "—"} безоп.`}
            sub={`всего ${p.updates ?? "—"} · блокировано за перебор паролей: ${p.fail2ban?.banned_now ?? "—"}`} /></Col>
        </Row>

        {problems.length > 0 && (
          <Alert variant={problems.some(([, c]) => c.status === "down") ? "danger" : "warning"} className="py-2 small">
            <div className="fw-semibold mb-1">Сейчас не в порядке ({problems.length}):</div>
            <ul className="mb-0 ps-3">{problems.map(([name, c]) => <li key={name}><b>{name}</b> — {c.message}</li>)}</ul>
          </Alert>
        )}

        <Row className="g-3">
          <Col lg={7}>
            <div className="small fw-semibold mb-1">Сервисы на сервере</div>
            <Table size="sm" responsive className="mb-0 align-middle small">
              <thead><tr><th></th><th>Сервис</th><th className="text-end">Память</th><th className="text-end">Процессор</th>
                <th className="text-end">Перезапуски</th><th className="text-end">Запросы / 5xx</th></tr></thead>
              <tbody>
                {(p.containers || []).map((c) => {
                  const s = st(`Контейнер: ${c.name}`) || (c.state === "running" ? "healthy" : "down");
                  const h = http[c.name];
                  return (
                    <tr key={c.name}>
                      <td style={{ width: 24 }}><span title={c.state} style={{ width: 10, height: 10, borderRadius: "50%", display: "inline-block",
                        backgroundColor: `var(--bs-${STATUS[s as Check["status"]]?.bg || "secondary"})` }} /></td>
                      <td>{NAMES[c.name] || c.name}<span className="text-muted ms-1" style={{ fontSize: "0.72rem" }}>{c.name}</span></td>
                      <td className="text-end">{n(c.mem_mb)} / {n(c.mem_limit_mb)} МБ</td>
                      <td className="text-end">{n(c.cpu_pct, 1)} %</td>
                      <td className="text-end">{c.restarts ?? "—"}</td>
                      <td className={`text-end ${h && h.errors_5xx >= 10 ? "text-danger fw-semibold" : ""}`}>{h ? `${h.requests} / ${h.errors_5xx}` : "—"}</td>
                    </tr>
                  );
                })}
              </tbody>
            </Table>
            <div className="text-muted" style={{ fontSize: "0.72rem" }}>Запросы и ответы 5xx — за последние 5 минут.</div>
          </Col>
          <Col lg={5}>
            <div className="small fw-semibold mb-1">Данные</div>
            <Table size="sm" className="mb-2 small">
              <tbody>
                <tr><td>База Postgres</td><td className="text-end">{n(p.postgres?.db_size_mb, 1)} МБ · подключений {p.postgres?.connections ?? "—"}</td></tr>
                <tr><td>Redis</td><td className="text-end">{n(p.redis?.used_mb, 2)} МБ · ключей {p.redis?.keys ?? "—"}</td></tr>
                <tr className={st("Копия базы") && st("Копия базы") !== "healthy" ? "table-warning" : ""}>
                  <td>Ночная копия базы</td>
                  <td className="text-end">{p.backup?.age_hours === null || p.backup?.age_hours === undefined ? "нет" :
                    `${n(p.backup.age_hours)} ч назад · ${n(p.backup.size_mb, 1)} МБ · хранится ${p.backup.count ?? "—"}`}</td>
                </tr>
                <tr><td>Сертификаты HTTPS</td><td className="text-end">{certMin === null ? "—" : `меньше всего осталось ${n(certMin)} дн.`}</td></tr>
              </tbody>
            </Table>
            {points.length > 1 && (
              <div style={{ height: 160 }}>
                <Line
                  data={{
                    labels,
                    datasets: [
                      { label: "Свободно памяти, МБ", data: points.map((x) => x.mem_available_mb), borderColor: "#1e6078", pointRadius: 0, yAxisID: "y" },
                      { label: "Процессор, %", data: points.map((x) => x.cpu_busy_pct), borderColor: "#f97316", pointRadius: 0, yAxisID: "y1" },
                    ],
                  }}
                  options={{
                    responsive: true, maintainAspectRatio: false, animation: false,
                    plugins: { legend: { labels: { boxWidth: 10, font: { size: 10 } } } },
                    scales: {
                      x: { ticks: { maxTicksLimit: 6, font: { size: 9 } } },
                      y: { position: "left", ticks: { font: { size: 9 } } },
                      y1: { position: "right", min: 0, max: 100, grid: { drawOnChartArea: false }, ticks: { font: { size: 9 } } },
                    },
                  }}
                />
              </div>
            )}
            <div className="text-muted" style={{ fontSize: "0.72rem" }}>
              Снимок {fmtDateTime(latest.collected_at)} · раз в 5 минут · хранится 14 дней
            </div>
          </Col>
        </Row>
      </Card.Body>
    </Card>
  );
};
