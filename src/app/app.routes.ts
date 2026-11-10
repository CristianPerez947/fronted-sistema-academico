import { Routes } from '@angular/router';
import { RegistroPlato } from './components/registro-plato/registro-plato';
import { RegistroPlatoMaterial } from './components/registro-plato-material/registro-plato-material';
import { RegistroProducto } from './components/registro-producto/registro-producto';
import { RegistroDocente } from './components/registro-docente/registro-docente';
import { ListaRevista } from './components/lista-revista/lista-revista';


export const routes: Routes = [
    //--Tabla primaria
    { path: 'registroPlatoBoostrap', component: RegistroPlato },
    { path: 'registroPlatoMaterial', component: RegistroPlatoMaterial },
    
    //Registrar dos tablas relacionadas
    { path: 'registroProducto', component: RegistroProducto },

    //Registrar dos tablas relacionadas con Ubigeo
    { path: 'registroDocente', component: RegistroDocente },
 
    //Listados
    { path: 'listaRevistaV1', component: ListaRevista },
];
