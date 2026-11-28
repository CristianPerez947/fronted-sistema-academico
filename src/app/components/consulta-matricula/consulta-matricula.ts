import { CurrencyPipe, DatePipe } from '@angular/common';
import { afterNextRender, Component, DestroyRef, inject, signal } from '@angular/core';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';
import { FormControl, FormGroup, ReactiveFormsModule } from '@angular/forms';
import { MatButtonModule } from '@angular/material/button';
import { MatFormFieldModule } from '@angular/material/form-field';
import { MatSelectModule } from '@angular/material/select';
import { MatToolbarModule } from '@angular/material/toolbar';
import { finalize, forkJoin } from 'rxjs';
import { MenuComponent } from '../../menu/menu.component';
import { EstadoMatricula, EstudianteMatricula, MatriculaConsulta } from '../../models/matricula';
import { MatriculaService } from '../../services/matricula-service';
import { UtilService } from '../../services/util-service';

@Component({
  selector: 'app-consulta-matricula',
  imports: [
    CurrencyPipe, DatePipe, MenuComponent, ReactiveFormsModule,
    MatButtonModule, MatFormFieldModule, MatSelectModule, MatToolbarModule,
  ],
  templateUrl: './consulta-matricula.html',
  styleUrl: './consulta-matricula.css',
})
export class ConsultaMatricula {
  private readonly utilService = inject(UtilService);
  private readonly matriculaService = inject(MatriculaService);
  private readonly destroyRef = inject(DestroyRef);

  readonly filtros = new FormGroup({
    idEstudiante: new FormControl<number | null>(null),
    idEstadoMatricula: new FormControl<number | null>(null),
  });
  readonly estudiantes = signal<EstudianteMatricula[]>([]);
  readonly estados = signal<EstadoMatricula[]>([]);
  readonly resultados = signal<MatriculaConsulta[] | null>(null);
  readonly cargandoFiltros = signal(true);
  readonly buscando = signal(false);
  readonly errorFiltros = signal(false);
  readonly errorConsulta = signal('');

  constructor() {
    afterNextRender(() => this.cargarFiltros());
  }

  cargarFiltros(): void {
    this.cargandoFiltros.set(true);
    this.errorFiltros.set(false);

    forkJoin({
      estudiantes: this.utilService.listaEstudiantes(),
      estados: this.utilService.listaEstadoDeMatricula(),
    }).pipe(
      takeUntilDestroyed(this.destroyRef),
      finalize(() => this.cargandoFiltros.set(false)),
    ).subscribe({
      next: ({ estudiantes, estados }) => {
        this.estudiantes.set(estudiantes);
        this.estados.set(estados);
      },
      error: () => this.errorFiltros.set(true),
    });
  }

  buscar(): void {
    const { idEstudiante, idEstadoMatricula } = this.filtros.getRawValue();
    if (this.buscando() || (idEstudiante === null && idEstadoMatricula === null)) {
      return;
    }

    this.buscando.set(true);
    this.errorConsulta.set('');
    this.resultados.set(null);
    this.filtros.disable();

    this.matriculaService.consultar(idEstudiante, idEstadoMatricula).pipe(
      takeUntilDestroyed(this.destroyRef),
      finalize(() => {
        this.buscando.set(false);
        this.filtros.enable();
      }),
    ).subscribe({
      next: resultados => this.resultados.set(resultados),
      error: ({ status }) => {
        this.errorConsulta.set(status === 401 || status === 403
          ? 'Inicia sesión con una cuenta que tenga acceso a Matrícula.'
          : 'No se pudo consultar las matrículas. Inténtalo de nuevo.');
      },
    });
  }
}
