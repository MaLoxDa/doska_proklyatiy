"use client";

import { useState } from "react";
import Link from "next/link";
import type { Master } from "@/lib/data";

const tabs = ["Все мастера", "Ритуалы", "Консультации"];

export function MasterCatalog({ items }: { items: Master[] }) {
  const [active, setActive] = useState(tabs[0]);
  const visible = active === tabs[0] ? items : items.filter((item) => item.category === active);

  return (
    <>
      <div className="flex flex-wrap gap-x-8 gap-y-3 border-b border-line" role="tablist" aria-label="Категории мастеров">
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
        {visible.map((master) => (
          <li key={master.slug} className="border-b border-line">
            <div className="grid gap-2 py-8 sm:grid-cols-[1fr_1.6fr_auto] sm:items-start sm:gap-6">
              <div>
                <h2 className="text-[26px] text-text">
                  <Link href={`/mastera/${master.slug}`} className="transition-colors hover:text-link">
                    {master.name}
                  </Link>
                </h2>
                <p className="mt-2 text-base2 text-muted">{master.specialization}</p>
              </div>
              <p className="text-lead text-muted">{master.description}</p>
              <Link href={`/mastera/${master.slug}`} className="text-ui text-link hover:underline">
                Обратиться
              </Link>
            </div>
          </li>
        ))}
      </ul>

      {visible.length === 0 ? <p className="py-8 text-ui text-muted">В этой категории пока нет мастеров.</p> : null}
    </>
  );
}
