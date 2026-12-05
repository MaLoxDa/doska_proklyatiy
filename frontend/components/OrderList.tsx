"use client";

import { useState } from "react";
import Link from "next/link";
import type { Order } from "@/lib/data";

const tabs = [
  { label: "Все", key: "all" },
  { label: "В работе", key: "work" },
  { label: "Завершённые", key: "done" },
] as const;

export function OrderList({ items }: { items: Order[] }) {
  const [active, setActive] = useState<(typeof tabs)[number]["key"]>("all");

  const visible = items.filter((order) => {
    if (active === "all") return true;
    if (active === "done") return order.statusKey === "done";
    return order.statusKey === "waiting" || order.statusKey === "work";
  });

  return (
    <>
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
            {visible.map((order) => (
              <tr key={order.id} className="border-b border-line align-top">
                <td className="py-6">
                  <Link href={`/moi-zakazy/${order.id}`} className="block text-h4 text-text hover:text-link">
                    {order.service}
                  </Link>
                  <span className="mt-1 block text-ui text-muted">Заявка № {order.id}</span>
                </td>
                <td className="py-6 text-lead text-text">{order.master}</td>
                <td className="py-6 text-lead text-muted">{order.status}</td>
                <td className="py-6 text-right text-ui">
                  <Link href={`/moi-zakazy/${order.id}`} className="text-link hover:underline">
                    {order.action}
                  </Link>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      {visible.length === 0 ? <p className="py-8 text-ui text-muted">В этой категории заказов нет.</p> : null}
    </>
  );
}
