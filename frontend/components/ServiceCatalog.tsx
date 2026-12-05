"use client";

import { useState } from "react";
import Link from "next/link";
import type { Service } from "@/lib/data";

const tabs = ["Все услуги", "Ритуалы", "Консультации", "Амулеты"];

export function ServiceCatalog({ items, limit }: { items: Service[]; limit?: number }) {
  const [active, setActive] = useState(tabs[0]);

  const visible = (active === tabs[0] ? items : items.filter((item) => item.category === active)).slice(
    0,
    limit ?? items.length,
  );

  return (
    <>
      <div className="flex flex-wrap gap-x-8 gap-y-3 border-b border-line" role="tablist" aria-label="Категории услуг">
        {tabs.map((tab) => (
          <button
            key={tab}
            type="button"
            role="tab"
            aria-selected={active === tab}
            onClick={() => setActive(tab)}
            className={`relative pb-4 text-ui transition-colors hover:text-text ${
              active === tab
                ? "text-text after:absolute after:inset-x-0 after:bottom-0 after:h-0.5 after:bg-accent-2"
                : "text-muted"
            }`}
          >
            {tab}
          </button>
        ))}
      </div>

      <ul className="mt-2">
        {visible.map((service) => (
          <li key={service.slug} className="border-b border-line">
            <div className="grid gap-1 py-7 sm:grid-cols-[1fr_1.6fr_auto] sm:items-center sm:gap-6">
              <div>
                <h2 className="text-h4 text-text">
                  <Link href={`/uslugi/${service.slug}`} className="transition-colors hover:text-link">
                    {service.title}
                  </Link>
                </h2>
                <p className="mt-1 text-base2 text-muted">{service.category}</p>
              </div>
              <p className="text-base2 text-muted">{service.short}</p>
              <div className="flex items-center gap-6">
                <span className="text-ui text-muted">{service.price}</span>
                <Link href={`/uslugi/${service.slug}`} className="text-ui text-link hover:underline">
                  Подробнее
                </Link>
              </div>
            </div>
          </li>
        ))}
      </ul>

      {visible.length === 0 ? <p className="py-8 text-ui text-muted">В этой категории пока нет услуг.</p> : null}
    </>
  );
}
