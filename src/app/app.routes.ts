import { Routes } from '@angular/router';
import { Board } from './board';
import { Landing } from './landing';
import { OrganisationCreate } from './organisations/organisation-create';
import { OrganisationHome } from './organisations/organisation-home';
import { OrganisationList } from './organisations/organisation-list';

export const routes: Routes = [
  { path: '', component: Landing, pathMatch: 'full', title: 'TaskForge' },
  { path: 'organisations', component: OrganisationList, title: 'My organisations · TaskForge' },
  {
    path: 'organisations/new',
    component: OrganisationCreate,
    title: 'Create organisation · TaskForge',
  },
  { path: 'organisations/:id', component: OrganisationHome, title: 'Organisation · TaskForge' },
  { path: 'board', component: Board },
];
