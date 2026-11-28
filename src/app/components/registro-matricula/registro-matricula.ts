import { formatDate } from '@angular/common';
import { afterNextRender, Component, DestroyRef, inject, signal } from '@angular/core';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';
import { FormControl, FormGroup, ReactiveFormsModule, Validators } from '@angular/forms';
import { MatButtonModule } from '@angular/material/button';
import { MAT_DATE_LOCALE, provideNativeDateAdapter } from '@angular/material/core';
import { MatDatepickerModule } from '@angular/material/datepicker';
import { MatFormFieldModule } from '@angular/material/form-field';
import { MatInputModule } from '@angular/material/input';
import { MatSelectModule } from '@angular/material/select';
import { MatToolbarModule } from '@angular/material/toolbar';
import { finalize, firstValueFrom, forkJoin } from 'rxjs';
import Swal from 'sweetalert2';
import { MenuComponent } from '../../menu/menu.component';
import { EstadoMatricula, EstudianteMatricula, MatriculaRegistro, SeccionMatricula } from '../../models/matricula';
import { MatriculaService } from '../../services/matricula-service';
import { UtilService } from '../../services/util-service';

@Component({
  selector: 'app-registro-matricula',
  imports: [
    MenuComponent,
    ReactiveFormsModule,
    MatButtonModule,
    MatDatepickerModule,
    MatFormFieldModule,
    MatInputModule,
    MatSelectModule,
    MatToolbarModule,
  ],
  providers: [provideNativeDateAdapter(), { provide: MAT_DATE_LOCALE, useValue: 'es-PE' }],
  templateUrl: './registro-matricula.html',
  styleUrl: './registro-matricula.css',
})
export class RegistroMatricula {
  private readonly utilService = inject(UtilService);
  private readonly matriculaService = inject(MatriculaService);
  private readonly destroyRef = inject(DestroyRef);

  readonly estudiantes = signal<EstudianteMatricula[]>([]);
  readonly secciones = signal<SeccionMatricula[]>([]);
  readonly estados = signal<EstadoMatricula[]>([]);
  readonly cargando = signal(true);
  readonly errorCatalogos = signal('');
  readonly enviando = signal(false);

  readonly formulario = new FormGroup({
    idEstudiante: new FormControl<number | null>(null, Validators.required),
    idSeccion: new FormControl<number | null>(null, Validators.required),
    idEstadoMatricula: new FormControl<number | null>(null, Validators.required),
    fechaMatricula: new FormControl<Date | null>(null),
    montoPago: new FormControl<number | null>(null, Validators.pattern(/^\d{1,8}(\.\d{1,2})?$/)),
  });

  constructor() {
    afterNextRender(() => this.cargarListas());
  }

  cargarListas(): void {
    this.cargando.set(true);
    this.errorCatalogos.set('');

    forkJoin({
      estudiantes: this.utilService.listaEstudiantes(),
      secciones: this.utilService.listaSecciones(),
      estados: this.utilService.listaEstadoDeMatricula(),
    }).pipe(
      takeUntilDestroyed(this.destroyRef),
      finalize(() => this.cargando.set(false)),
    ).subscribe({
      next: ({ estudiantes, secciones, estados }) => {
        this.estudiantes.set(estudiantes);
        this.secciones.set(secciones);
        this.estados.set(estados);
        if (!estudiantes.length || !secciones.length || !estados.length) {
          this.errorCatalogos.set('Se necesita al menos un estudiante, una sección y un estado de matrícula.');
        }
      },
      error: () => this.errorCatalogos.set('No se pudieron cargar las listas para registrar la matrícula.'),
    });
  }

  async registrar(): Promise<void> {
    if (this.enviando() || this.cargando() || this.errorCatalogos() || this.formulario.invalid) {
      return;
    }

    const { idEstudiante, idSeccion, idEstadoMatricula, fechaMatricula, montoPago } =
      this.formulario.getRawValue();
    const estudiante = this.estudiantes().find(item => item.idEstudiante === idEstudiante);
    const seccion = this.secciones().find(item => item.idSeccion === idSeccion);
    const estado = this.estados().find(item => item.idDataCatalogo === idEstadoMatricula);
    if (!estudiante || !seccion || !estado) {
      return;
    }

    const matricula: MatriculaRegistro = {
      estudiante: { idEstudiante: estudiante.idEstudiante },
      seccion: { idSeccion: seccion.idSeccion },
      estadoMatricula: { idDataCatalogo: estado.idDataCatalogo },
    };
    if (montoPago !== null) {
      matricula.montoPago = montoPago;
    }

    this.enviando.set(true);
    try {
      const confirmacion = await Swal.fire({
        title: '¿Registrar matrícula?',
        text: `Se registrará la matrícula de ${estudiante.usuario.nombreCompleto} en ${seccion.curso.nombre}, aula ${seccion.aula}, con estado ${estado.descripcion}.`,
        icon: 'warning',
        showCancelButton: true,
        confirmButtonText: 'Sí, registrar',
        cancelButtonText: 'Cancelar',
        focusCancel: true,
      });
      if (!confirmacion.isConfirmed || this.destroyRef.destroyed) {
        return;
      }

      if (fechaMatricula) {
        const dia = formatDate(fechaMatricula, 'yyyy-MM-dd', 'en-US');
        const hora = new Date().toTimeString().slice(0, 8);
        matricula.fechaMatricula = `${dia}T${hora}`;
      }

      this.formulario.disable();
      const resultado = await firstValueFrom(
        this.matriculaService.registrar(matricula).pipe(takeUntilDestroyed(this.destroyRef)),
      );
      this.formulario.reset();
      await Swal.fire({
        title: 'Matrícula registrada',
        text: `Número de matrícula: ${resultado.idMatricula}`,
        icon: 'success',
      });
    } catch {
      if (!this.destroyRef.destroyed) {
        await Swal.fire({
          title: 'No se pudo registrar la matrícula',
          text: 'Verifica que el sistema esté disponible e inténtalo de nuevo.',
          icon: 'error',
        });
      }
    } finally {
      this.formulario.enable();
      this.enviando.set(false);
    }
  }
}
