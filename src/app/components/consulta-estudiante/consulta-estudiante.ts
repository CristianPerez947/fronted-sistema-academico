import { afterNextRender, Component, DestroyRef, inject, signal } from '@angular/core';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';
import { FormControl, FormGroup, ReactiveFormsModule } from '@angular/forms';
import { MatButtonModule } from '@angular/material/button';
import { MatFormFieldModule } from '@angular/material/form-field';
import { MatSelectModule } from '@angular/material/select';
import { MatToolbarModule } from '@angular/material/toolbar';
import { finalize } from 'rxjs';
import { MenuComponent } from '../../menu/menu.component';
import { Datacatalogo } from '../../models/datacatalogo';
import { EstadoEstudiante, EstudianteConsulta } from '../../models/estudiante';
import { EstudianteService } from '../../services/estudiante-service';
import { UtilService } from '../../services/util-service';

@Component({
  selector: 'app-consulta-estudiante',
  imports: [
    MenuComponent, ReactiveFormsModule, MatButtonModule, MatFormFieldModule,
    MatSelectModule, MatToolbarModule,
  ],
  templateUrl: './consulta-estudiante.html',
  styleUrl: './consulta-estudiante.css',
})
export class ConsultaEstudiante {
  private readonly util = inject(UtilService);
  private readonly estudiantes = inject(EstudianteService);
  private readonly destroyRef = inject(DestroyRef);

  readonly filtros = new FormGroup({
    idCarrera: new FormControl<number | null>(null),
    estado: new FormControl<EstadoEstudiante | null>(null),
  });
  readonly carreras = signal<Pick<Datacatalogo, 'idDataCatalogo' | 'descripcion'>[]>([]);
  readonly resultados = signal<EstudianteConsulta[] | null>(null);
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
    this.util.listaCarrera().pipe(
      takeUntilDestroyed(this.destroyRef),
      finalize(() => this.cargandoFiltros.set(false)),
    ).subscribe({
      next: carreras => this.carreras.set(carreras),
      error: () => this.errorFiltros.set(true),
    });
  }

  buscar(): void {
    const { idCarrera, estado } = this.filtros.getRawValue();
    if (this.buscando() || (idCarrera === null && estado === null)) {
      return;
    }

    this.buscando.set(true);
    this.errorConsulta.set('');
    this.resultados.set(null);
    this.filtros.disable();

    this.estudiantes.consultar(idCarrera, estado).pipe(
      takeUntilDestroyed(this.destroyRef),
      finalize(() => {
        this.buscando.set(false);
        this.filtros.enable();
      }),
    ).subscribe({
      next: resultados => this.resultados.set(resultados),
      error: ({ status }) => {
        this.errorConsulta.set(status === 401 || status === 403
          ? 'Inicia sesión con una cuenta que tenga acceso a Gestión Usuarios.'
          : 'No se pudo consultar a los estudiantes. Inténtalo de nuevo.');
      },
    });
  }
}
