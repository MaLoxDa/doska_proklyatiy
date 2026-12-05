import type { Metadata } from "next";
import { Container } from "@/components/ui";
import { masters } from "@/lib/data";
import { MasterCatalog } from "@/components/MasterCatalog";

export const metadata: Metadata = {
  title: "Мастера",
  description:
    "Мастера «Доски проклятий»: Таро и личные консультации, защитные практики, ритуалы на деньги и отношения. Рейтинг, опыт и стоимость консультации указаны в карточке.",
  alternates: { canonical: "/mastera" },
};

export default function MastersPage() {
  return (
    <Container>
      <div className="pt-16">
        <h1 className="text-h1 text-text">Мастера</h1>
        <p className="mt-4 text-lead text-muted">Выберите, к кому обратиться</p>

        <div className="mt-12">
          <MasterCatalog items={masters} />
        </div>

        <p className="py-12 text-ui text-muted">Условия и стоимость можно обсудить с мастером до оплаты</p>
      </div>
    </Container>
  );
}
