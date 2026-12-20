import { ArrowUpRight } from "lucide-react";
import { Button } from "@/components/ui/Button";
import type { Service } from "@/lib/cms/types";
import { CONTACT_CTA } from "@/lib/config/navigation";

type ServiceSidebarProps = {
  service: Service;
};

export function ServiceSidebar({ service }: ServiceSidebarProps) {
  return (
    <aside>
      {service.capabilities.length > 0 ? (
        <div>
          <h2 className="text-2xl font-semibold">
            Capabilities
          </h2>
          <ul className="mt-5 divide-y divide-[var(--border-default)] border-y border-[var(--border-default)] text-[var(--text-secondary)]">
            {service.capabilities.map((capability) => (
              <li key={capability} className="py-3">{capability}</li>
            ))}
          </ul>
        </div>
      ) : null}

      <Button href={CONTACT_CTA.href} variant="secondary" className="mt-6">
        Discuss this service <ArrowUpRight aria-hidden size={18} />
      </Button>
    </aside>
  );
}
