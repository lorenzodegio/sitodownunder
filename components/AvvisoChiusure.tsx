import { strisciaFeste } from "@/data/chiusure";
import { AvvisoChiusureVivo } from "@/components/AvvisoChiusureVivo";

export function AvvisoChiusure() {
  const striscia = strisciaFeste();
  if (!striscia) return null;
  return <AvvisoChiusureVivo iniziale={striscia} />;
}
