import { type Route } from '@angular/router';

export const appRoutes: Route[] = [
  { path: '', loadComponent: async () => import('./components/main/main.component').then((mod) => mod.MainComponent) },
  {
    path: 'create',
    loadComponent: async () => import('./components/create/create.component').then((mod) => mod.CreateComponent),
  },
  {
    path: 'generate',
    loadComponent: async () => import('./components/generate/generate.component').then((mod) => mod.GenerateComponent),
  },
  {
    path: 'validate',
    loadComponent: async () => import('./components/validate/validate.component').then((mod) => mod.ValidateComponent),
  },
  {
    path: '**',
    loadComponent: async () => import('./components/generate/generate.component').then((mod) => mod.GenerateComponent),
  },
];
