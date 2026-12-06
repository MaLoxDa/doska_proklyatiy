"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { services, type Order } from "@/lib/data";

type ApiOrder = {
  id: number;
  name: string;
  email: string;
  message: string;
  service: string;
  status: string;
};

const tabs = [
  { label: "Все", key: "all" },
  { label: "В работе", key: "work" },
  { label: "Завершённые", key: "done" },
] as const;

const API = process.env.NEXT_PUBLIC_API_URL ?? "/api";

function serviceHref(raw: string): string {
  const found = services.find((service) => service.title === raw || service.slug === raw);
  return found ? `/uslugi/` + found.slug : `/uslugi`;
}

function serviceTitle(slug: string): string {
  return services.find((service) => service.slug === slug)?.title ?? slug;
}

export function MyOrders({ demo }: { demo: Order[] }) {
  const router = useRouter();
  const [active, setActive] = useState<(typeof tabs)[number]["key"]>("all");
  const [live, setLive] = useState<ApiOrder[]>([]);
  const [email, setEmail] = useState("");
  const [loading, setLoading] = useState(true);
  const [signedIn, setSignedIn] = useState(false);

  useEffect(() => {
    let savedEmail = "";
    try {
      const saved = JSON.parse(localStorage.getItem("doska-user") ?? "null");
      if (typeof saved?.email === "string") savedEmail = saved.email;
    } catch {
      savedEmail = "";
    }

    if (!savedEmail) {
      setLoading(false);
      router.replace("/vhod");
      return;
    }

    setEmail(savedEmail);
    setSignedIn(true);

    fetch(`${API}/orders?email=${encodeURIComponent(savedEmail)}`)
      .then((response) => (response.ok ? response.json() : []))
      .then((data) => setLive(Array.isArray(data) ? data : []))
      .catch(() => setLive([]))
      .finally(() => setLoading(false));
  }, [router]);

  if (!signedIn) {
    return (
      <p className="text-ui text-muted">
        {loading ? "Проверяем вход…" : "Перенаправляем на страницу входа…"}
      </p>
    );
  }

  const rows = [
    ...live.map((order) => ({
      id: order.id,
      service: serviceTitle(order.service),
      master: "—",
      status: order.status,
      statusKey: "waiting" as const,
      action: "К услуге",
      href: serviceHref(order.service),
      live: true,
    })),
    ...demo.map((order) => ({
      id: order.id,
      service: order.service,
      master: order.master,
      status: order.status,
      statusKey: order.statusKey,
      action: order.action,
      href: `/moi-zakazy/${order.id}`,
      live: false,
    })),
  ];

  const visible = rows.filter((row) => {
    if (active === "all") return true;
    if (active === "done") return row.statusKey === "done";
    return row.statusKey === "waiting" || row.statusKey === "work";
  });

  return (
    <>
      {email ? (
        <p className="mb-6 text-ui text-muted">
          Вы вошли как <span className="text-text">{email}</span>
        </p>
      ) : null}

      <div className="flex flex-wrap gap-x-8 gap-y-3 border-b border-line" role="tablist" aria-label="Статус заказов">
        {tabs.map((tab) => (
          <button
            key={tab.key}
            type="button"
            role="tab"
            aria-selected={active === tab.key}
            onClick={() => setActive(tab.key)}
            className={`relative pb-4 text-ui transition-colors hover:text-text ${
              active === tab.key
                ? "text-text after:absolute after:inset-x-0 after:bottom-0 after:h-0.5 after:bg-accent-2"
                : "text-muted"
            }`}
          >
            {tab.label}
          </button>
        ))}
      </div>

      <div className="mt-8 overflow-x-auto">
        <table className="w-full min-w-[640px] border-collapse text-left">
          <caption className="sr-only">Список заказов клиента</caption>
          <thead>
            <tr className="border-b border-line text-ui text-muted">
              <th scope="col" className="pb-3 font-normal">
                Услуга
              </th>
              <th scope="col" className="pb-3 font-normal">
                Мастер
              </th>
              <th scope="col" className="pb-3 font-normal">
                Статус
              </th>
              <th scope="col" className="pb-3 font-normal">
                <span className="sr-only">Действие</span>
              </th>
            </tr>
          </thead>
          <tbody>
            {visible.map((row) => (
              <tr key={`${row.live ? "live" : "demo"}-${row.id}`} className="border-b border-line align-top">
                <td className="py-6">
                  <Link href={row.href} className="block text-h4 text-text hover:text-link">
                    {row.service}
                  </Link>
                  <span className="mt-1 block text-ui text-muted">
                    Заявка № {row.live ? String(row.id).slice(0, 8) : row.id}
                    {row.live ? " · новая" : ""}
                  </span>
                </td>
                <td className="py-6 text-lead text-text">{row.master}</td>
                <td className="py-6 text-lead text-muted">{row.status}</td>
                <td className="py-6 text-right text-ui">
                  <Link href={row.href} className="text-link hover:underline">
                    {row.action}
                  </Link>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      {!loading && visible.length === 0 ? (
        <div className="py-8">
          <p className="text-ui text-muted">Здесь пока нет заказов.</p>
          <Link href="/uslugi" className="mt-3 inline-block text-ui text-link hover:underline">
            Выбрать услугу
          </Link>
        </div>
      ) : null}
    </>
  );
}
