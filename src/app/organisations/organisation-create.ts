import { Component, ElementRef, inject, signal, viewChild } from '@angular/core';
import { FormControl, ReactiveFormsModule, Validators } from '@angular/forms';
import { Router, RouterLink } from '@angular/router';
import { DuplicateOrganisationName, OrganisationStore } from './organisation.store';

@Component({
  selector: 'app-organisation-create',
  imports: [ReactiveFormsModule, RouterLink],
  templateUrl: './templates/organisation-create.html',
})
export class OrganisationCreate {
  private readonly router = inject(Router);
  private readonly store = inject(OrganisationStore);
  private readonly nameInput = viewChild.required<ElementRef<HTMLInputElement>>('nameInput');

  protected readonly maxNameLength = 255;
  protected readonly name = new FormControl('', {
    nonNullable: true,
    validators: [Validators.required, Validators.maxLength(this.maxNameLength)],
  });
  protected readonly saving = signal(false);
  protected readonly saveFailed = signal(false);

  protected async create(event: SubmitEvent): Promise<void> {
    event.preventDefault();
    if (this.saving()) return;

    this.saveFailed.set(false);
    this.name.setValue(this.name.value.trim());
    this.name.markAsTouched();
    if (this.name.invalid) {
      this.nameInput().nativeElement.focus();
      return;
    }

    this.saving.set(true);
    try {
      const organisation = await this.store.create(this.name.value);
      await this.router.navigate(['/organisations', organisation.id], {
        info: 'organisation-created',
      });
    } catch (error) {
      if (error instanceof DuplicateOrganisationName) {
        this.name.setErrors({ duplicate: true });
        this.nameInput().nativeElement.focus();
      } else {
        this.saveFailed.set(true);
      }
    } finally {
      this.saving.set(false);
    }
  }
}
