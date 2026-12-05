import type { Metadata } from "next";
import Link from "next/link";
import { Container, Rule } from "@/components/ui";
import { demoOrders } from "@/lib/data";
import { OrderList } from "@/components/OrderList";

export const metadata: Metadata = {
  title: "Мои заказы",
  description: "Личный кабинет: заявки, переписка с мастером и готовые отчёты.",
  robots: { index: false, follow: false },
  alternates: { canonical: "/moi-zakazy" },
};

export default function OrdersPage() {
  return (
    <Container>
      <div className="pt-16">
        <h1 className="text-h1 text-text">Мои заказы</h1>
        <p className="mt-4 text-lead text-muted">Заявки, переписка с мастером и готовые отчёты</p>

        <div className="mt-12">
          <OrderList items={demoOrders} />
        </div>

        <div className="mt-10">
          <Rule />
          <div className="flex flex-col gap-3 py-8 sm:flex-row sm:items-center sm:justify-between">
            <p className="text-lead text-text">Нужна помощь с заказом?</p>
            <Link href="/zayavka" className="text-ui text-link hover:underline">
              Написать в поддержку
            </Link>
          </div>
        </div>
      </div>
    </Container>
  );
}
