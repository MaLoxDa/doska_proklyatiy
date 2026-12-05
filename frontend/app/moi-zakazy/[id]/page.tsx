import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { Container, Rule } from "@/components/ui";
import { demoOrders, getOrder } from "@/lib/data";

type Params = { id: string };

export function generateStaticParams(): Params[] {
  return demoOrders.map((order) => ({ id: String(order.id) }));
}

export const dynamicParams = false;

export const metadata: Metadata = {
  title: "Заказ",
  description: "Заказ клиента: услуга, мастер, статус и переписка.",
  robots: { index: false, follow: false },
};

export default async function OrderPage({ params }: { params: Promise<Params> }) {
  const { id } = await params;
  const order = getOrder(Number(id));
  if (!order) notFound();

  return (
    <Container>
      <div className="pt-10">
        <nav aria-label="Хлебные крошки" className="text-ui text-muted">
          <Link href="/moi-zakazy" className="hover:text-link">
            Мои заказы
          </Link>
          <span aria-hidden="true"> / </span>
          <span>Заявка № {order.id}</span>
        </nav>

        <h1 className="mt-10 text-h1 text-text">
          {order.service}
          <span className="mt-2 block text-ui text-muted">Заявка № {order.id} от {order.date}</span>
        </h1>

        <dl className="mt-8 grid max-w-[720px] gap-y-4 sm:grid-cols-[220px_1fr]">
          <dt className="text-ui text-muted">Статус</dt>
          <dd className="text-lead text-text">{order.status}</dd>
          <dt className="text-ui text-muted">Мастер</dt>
          <dd className="text-lead text-text">
            <Link href={`/mastera/${order.masterSlug}`} className="text-link underline underline-offset-4 hover:text-text">
              {order.master}
            </Link>
          </dd>
          <dt className="text-ui text-muted">Услуга</dt>
          <dd className="text-lead text-text">
            <Link href={`/uslugi/${order.serviceSlug}`} className="text-link underline underline-offset-4 hover:text-text">
              Открыть карточку услуги
            </Link>
          </dd>
        </dl>

        <Rule className="mt-10 max-w-[720px]" />

        <section className="mt-8 max-w-[720px]">
          <h2 className="text-h3 text-text">Ваш запрос</h2>
          <p className="mt-3 text-lead text-muted">{order.request}</p>
        </section>

        <section className="mt-8 max-w-[720px]">
          <h2 className="text-h3 text-text">Ответ мастера</h2>
          <p className="mt-3 text-lead text-muted">{order.answer}</p>
        </section>

        <div className="mt-10 flex flex-wrap gap-6 pb-10">
          <a href={`mailto:help@doska.localhost?subject=${encodeURIComponent(`Заявка № ${order.id}`)}`} className="text-ui text-link hover:underline">
            Написать мастеру
          </a>
          <Link href="/zayavka" className="text-ui text-link hover:underline">
            Оставить новую заявку
          </Link>
          <Link href="/moi-zakazy" className="text-ui text-link hover:underline">
            Вернуться к списку
          </Link>
        </div>
      </div>
    </Container>
  );
}
