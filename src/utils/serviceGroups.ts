import type { ClinicService, LocalizedString } from '../types/clinic';

export interface ServiceWithIndex {
  service: ClinicService;
  /** Original index within the clinic's services array (for booking). */
  index: number;
}

export interface ServiceGroup {
  /** Stable key (English category, or '__other'). */
  key: string;
  /** Bilingual label, or null for the fallback group. */
  category: LocalizedString | null;
  items: ServiceWithIndex[];
}

/**
 * Groups services by their category, preserving original indices and the
 * order in which groups first appear. Services without a category fall into
 * a trailing "__other" group.
 */
export function groupServices(services: ClinicService[]): ServiceGroup[] {
  const groups = new Map<string, ServiceGroup>();

  services.forEach((service, index) => {
    const en = service.category?.en?.trim();
    const key = en && en.length > 0 ? en.toLowerCase() : '__other';
    let group = groups.get(key);
    if (!group) {
      group = { key, category: en ? service.category ?? null : null, items: [] };
      groups.set(key, group);
    }
    group.items.push({ service, index });
  });

  return [...groups.values()];
}

/** True when services span more than one category group. */
export function hasMultipleGroups(services: ClinicService[]): boolean {
  return groupServices(services).length > 1;
}
