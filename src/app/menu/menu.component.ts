import { Component, OnInit } from '@angular/core';
import { Opcion } from '../security/opcion';
import { TokenService } from '../security/token.service';
import { CommonModule, NgFor, NgIf } from '@angular/common';
import { ReactiveFormsModule } from '@angular/forms';
import { Router, RouterLink, RouterLinkActive, RouterModule, RouterOutlet } from '@angular/router';

interface GrupoMenu {
  id: string;
  titulo: string;
  icono: string;
  opciones: Opcion[];
}

@Component({
  selector: 'app-menu',
  standalone: true,
  imports: [
    CommonModule,
    ReactiveFormsModule,
    RouterModule,
    RouterLink,
    RouterLinkActive,
    NgIf,
    NgFor
  ],
  templateUrl: './menu.component.html',
  styleUrls: ['./menu.component.css']
})
export class MenuComponent implements OnInit {

  isLogged = false;

  // Solo se guardan los grupos que tienen al menos una opción
  grupos: GrupoMenu[] = [];

  constructor(private tokenService: TokenService, private router: Router) {}

  ngOnInit() {
    this.isLogged = !!this.tokenService.getToken();

    const opciones = [...this.tokenService.getOpciones()];
    const tieneAccesoMatricula = opciones.some(opcion => opcion.ruta === 'registroMatricula');
    const tieneAccesoCurso = opciones.some(opcion => opcion.ruta === 'crudCurso');
    const tieneAccesoEstudiante = opciones.some(opcion => opcion.ruta === 'crudUsuario');
    if (tieneAccesoEstudiante) {
      if (!opciones.some(opcion => opcion.ruta === 'registroEstudiante')) {
        opciones.push({ nombre: 'Estudiante', ruta: 'registroEstudiante', tipo: 1 });
      }
      if (!opciones.some(opcion => opcion.ruta === 'consultaEstudiante')) {
        opciones.push({ nombre: 'Estudiante', ruta: 'consultaEstudiante', tipo: 2 });
      }
    }
    if (tieneAccesoCurso && !opciones.some(opcion => opcion.ruta === 'consultaCurso')) {
      opciones.push({ nombre: 'Curso', ruta: 'consultaCurso', tipo: 2 });
    }
    if (tieneAccesoMatricula && !opciones.some(opcion => opcion.ruta === 'consultaMatricula')) {
      opciones.push({ nombre: 'Matrícula', ruta: 'consultaMatricula', tipo: 2 });
    }

    const definicion = [
      { id: 'Registros',       titulo: 'Registros',              icono: 'fa-edit', tipo: 1 },
      { id: 'Consultas',       titulo: 'Consultas',              icono: 'fa-search', tipo: 2 },
      { id: 'Crud',            titulo: 'CRUD',                   icono: 'fa-database',      tipo: 3 },
      { id: 'Transacciones',   titulo: 'Transacciones - Reportes', icono: 'fa-chart-line',  tipo: 4 },
      { id: 'Administracion',  titulo: 'Administración',         icono: 'fa-user-shield',   tipo: 5 },
    ];

    this.grupos = definicion
      .map(d => ({
        id: d.id,
        titulo: d.titulo,
        icono: d.icono,
        opciones: opciones.filter(x => x.tipo === d.tipo)
      }))
      .filter(g => g.opciones.length > 0);

    const opcionesReportes: Opcion[] = [];
    if (tieneAccesoMatricula) {
      opcionesReportes.push({ nombre: 'Matrícula', ruta: 'reporteMatricula' });
    }
    if (tieneAccesoCurso) {
      opcionesReportes.push({ nombre: 'Curso', ruta: 'reporteCurso' });
    }
    if (tieneAccesoEstudiante) {
      opcionesReportes.push({ nombre: 'Estudiante', ruta: 'reporteEstudiante' });
    }
    if (opcionesReportes.length) {
      const indiceConsultas = this.grupos.findIndex(grupo => grupo.id === 'Consultas');
      this.grupos.splice(indiceConsultas + 1, 0, {
        id: 'Reportes',
        titulo: 'Reportes',
        icono: 'fa-chart-bar',
        opciones: opcionesReportes,
      });
    }
  }

  onLogOut(): void {
    this.tokenService.logOut();

    // El mensaje sobrevive al reload; el login lo lee y lo elimina (ver LoginComponent)
    sessionStorage.setItem('mensajeLogin', 'Ha salido de sesión');

    // Ir al formulario de login y recargar para limpiar todo el estado de la sesión
    this.router.navigate(['/login']).then(() => window.location.reload());
  }

}
