import { Component, inject } from '@angular/core';
import { toSignal } from '@angular/core/rxjs-interop';
import { ActivatedRoute, Router, RouterLink } from '@angular/router';
import { catchError, combineLatest, defer, map, of, startWith, Subject, switchMap } from 'rxjs';
import { LoadState, Organisation, OrganisationStore } from './organisation.store';

@Component({
  selector: 'app-organisation-home',
  imports: [RouterLink],
  templateUrl: './templates/organisation-home.html',
})
export class OrganisationHome {
  private readonly route = inject(ActivatedRoute);
  private readonly store = inject(OrganisationStore);
  protected readonly retry = new Subject<void>();
  protected readonly created =
    inject(Router).currentNavigation()?.extras.info === 'organisation-created';

  protected readonly state = toSignal(
    combineLatest([this.route.paramMap, this.retry.pipe(startWith(undefined))]).pipe(
      switchMap(([params]) =>
        defer(() => this.store.find(params.get('id') ?? '')).pipe(
          map((data): LoadState<Organisation | undefined> => ({ status: 'ready', data })),
          startWith({ status: 'loading' } as const),
          catchError(() => of({ status: 'error' } as const)),
        ),
      ),
    ),
    { initialValue: { status: 'loading' } as const },
  );
}
