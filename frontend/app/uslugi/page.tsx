import type { Metadata } from "next";
import Link from "next/link";
import { Container } from "@/components/ui";
import { services } from "@/lib/data";
import { ServiceCatalog } from "@/components/ServiceCatalog";

export const metadata: Metadata = {
  title: "Услуги",
  description:
    "Каталог услуг «Доски проклятий»: ритуалы на отношения и деньги, защитные обряды, снятие проклятий, консультации по Таро и амулеты. Стоимость и формат указаны у каждой услуги.",
  alternates: { canonical: "/uslugi" },
};

export default function ServicesPage() {
  return (
    <Container>
      <div className="pt-10">
        <nav aria-label="Хлебные крошки" className="text-ui text-muted">
          <Link href="/" className="hover:text-link">
            Главная
          </Link>
          <span aria-hidden="true"> / </span>
          <span>Услуги</span>
        </nav>

        <h1 className="mt-10 text-h1 text-text">Услуги</h1>
        <p className="mt-4 max-w-[560px] text-lead text-muted">
          Все направления работы мастеров: от консультации до индивидуального оберега
        </p>

        <div className="mt-12">
          <ServiceCatalog items={services} />
        </div>

        <p className="py-10 text-ui text-muted">
          Условия и стоимость можно обсудить с мастером до оплаты.
        </p>
      </div>
    </Container>
  );
}
