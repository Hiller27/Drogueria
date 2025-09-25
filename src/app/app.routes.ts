import { Routes } from '@angular/router';
import { Home } from './home/home';

export const routes: Routes = [
      {
    path: '',
    component: Home, // 👉 Ruta principal
  },
  {
    path: '**',
    redirectTo: '', // 👉 Redirige cualquier ruta desconocida a Home
  }
];
