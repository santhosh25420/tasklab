import { Injectable } from '@angular/core';

export type OrganisationRole = 'Owner' | 'Admin' | 'Member';

export interface Organisation {
  readonly id: string;
  readonly name: string;
  readonly role: OrganisationRole;
  readonly projects: ReadonlyArray<{ readonly name: string; readonly key: string }>;
}

export type LoadState<T> =
  { status: 'loading' } | { status: 'ready'; data: T } | { status: 'error' };

export class DuplicateOrganisationName extends Error {}

const storageKey = 'taskforge.organisations.preview.v1';
const sampleOrganisations: readonly Organisation[] = [
  {
    id: 'northstar-labs',
    name: 'Northstar Labs',
    role: 'Owner',
    projects: [
      { name: 'Platform', key: 'PLAT' },
      { name: 'Checkout', key: 'CHK' },
    ],
  },
  {
    id: 'fieldwork-studio',
    name: 'Fieldwork Studio',
    role: 'Member',
    projects: [{ name: 'Website', key: 'WEB' }],
  },
];

@Injectable({ providedIn: 'root' })
export class OrganisationStore {
  async list(): Promise<readonly Organisation[]> {
    return this.read();
  }

  async find(id: string): Promise<Organisation | undefined> {
    return this.read().find((organisation) => organisation.id === id);
  }

  async create(name: string): Promise<Organisation> {
    const organisations = this.read();
    if (organisations.some((org) => org.role === 'Owner' && org.name === name)) {
      throw new DuplicateOrganisationName();
    }

    const organisation: Organisation = {
      id: crypto.randomUUID(),
      name,
      role: 'Owner',
      projects: [],
    };
    localStorage.setItem(storageKey, JSON.stringify([organisation, ...organisations]));
    return organisation;
  }

  private read(): readonly Organisation[] {
    const saved = localStorage.getItem(storageKey);
    if (saved === null) {
      return sampleOrganisations;
    }

    const data: unknown = JSON.parse(saved);
    if (!Array.isArray(data) || !data.every(isOrganisation)) {
      throw new Error('Invalid organisation preview data');
    }
    return data;
  }
}

function isOrganisation(value: Partial<Organisation> | null): value is Organisation {
  return (
    typeof value?.id === 'string' &&
    typeof value.name === 'string' &&
    (value.role === 'Owner' || value.role === 'Admin' || value.role === 'Member') &&
    Array.isArray(value.projects) &&
    value.projects.every(
      (project) => typeof project?.name === 'string' && typeof project.key === 'string',
    )
  );
}
