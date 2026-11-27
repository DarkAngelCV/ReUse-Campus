import { Routes } from '@angular/router';
import { Login } from './pages/login/login';
import { Registro } from './pages/registro/registro';
import { Catalogo } from './pages/catalogo/catalogo';
import { MisSolicitudes } from './pages/mis-solicitudes/mis-solicitudes';
import { MisPublicaciones } from './pages/mis-publicaciones/mis-publicaciones';
import { MisEntregas } from './pages/mis-entregas/mis-entregas';

export const routes: Routes = [
  {
    path: 'login',
    component: Login
  },
  {
    path: 'registro',
    component: Registro
  },
  {
    path: 'catalogo',
    component: Catalogo
  },
  {
    path: 'mis-solicitudes',
    component: MisSolicitudes
  },
  {
    path: 'mis-publicaciones',
    component: MisPublicaciones
  },
  {
    path: 'mis-entregas',
    component: MisEntregas
  },
  {
    path: '',
    redirectTo: 'login',
    pathMatch: 'full'
  },
  {
    path: '**',
    redirectTo: 'login'
  }
];
