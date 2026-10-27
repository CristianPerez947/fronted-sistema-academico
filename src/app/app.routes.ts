import { Routes } from '@angular/router';
import { RegistroPlato } from './components/registro-plato/registro-plato';
import { RegistroPlatoMaterial } from './components/registro-plato-material/registro-plato-material';

export const routes: Routes = [
    { path: 'registroPlatoBoostrap', component: RegistroPlato },
    { path: 'registroPlatoMaterial', component: RegistroPlatoMaterial }
];
