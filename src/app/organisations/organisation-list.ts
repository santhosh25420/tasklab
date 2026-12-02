import { Component, inject, OnInit, signal } from '@angular/core';
import { RouterLink } from '@angular/router';
import { LoadState, Organisation, OrganisationStore } from './organisation.store';

@Component({
  selector: 'app-organisation-list',
  imports: [RouterLink],
  templateUrl: './templates/organisation-list.html',
})
export class OrganisationList implements OnInit {
  private readonly store = inject(OrganisationStore);
  protected readonly state = signal<LoadState<readonly Organisation[]>>({ status: 'loading' });

  ngOnInit(): void {
    void this.load();
  }

  protected async load(): Promise<void> {
    this.state.set({ status: 'loading' });
    try {
      this.state.set({ status: 'ready', data: await this.store.list() });
    } catch {
      this.state.set({ status: 'error' });
    }
  }
}
