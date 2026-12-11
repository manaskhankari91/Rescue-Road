import { Battery, Fuel, Truck, Wrench, CircleDot, type LucideIcon } from "lucide-react";

import type { ServiceType } from "@/types/rescue";

export const SERVICE_ICONS: Record<ServiceType, LucideIcon> = {
  tow: Truck,
  mechanic: Wrench,
  tyre: CircleDot,
  battery: Battery,
  fuel: Fuel,
};

export function ServiceIcon({
  type,
  className,
}: {
  type: ServiceType;
  className?: string;
}) {
  const Icon = SERVICE_ICONS[type];
  return <Icon className={className} aria-hidden="true" />;
}
