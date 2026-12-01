import { afterNextRender, Component, DestroyRef, inject, signal } from '@angular/core';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';
import { FormControl, FormGroup, ReactiveFormsModule } from '@angular/forms';
import { MatButtonModule } from '@angular/material/button';
import { MatFormFieldModule } from '@angular/material/form-field';
import { MatSelectModule } from '@angular/material/select';
import { MatToolbarModule } from '@angular/material/toolbar';
import { finalize } from 'rxjs';
import { MenuComponent } from '../../menu/menu.component';
import { CursoConsulta } from '../../models/curso';
import { Datacatalogo } from '../../models/datacatalogo';
import { CursoService } from '../../services/curso-service';
import { UtilService } from '../../services/util-service';

@Component({
  selector: 'app-consulta-curso',
  imports: [
    MenuComponent, ReactiveFormsModule,
    MatButtonModule, MatFormFieldModule, MatSelectModule, MatToolbarModule,
  ],
  templateUrl: './consulta-curso.html',
  styleUrl: './consulta-curso.css',
})
export class ConsultaCurso {
  private readonly utilService = inject(UtilService);
  private readonly cursoService = inject(CursoService);
  private readonly destroyRef = inject(DestroyRef);

  readonly filtros = new FormGroup({
    idNivel: new FormControl<number | null>(null),
    idAreaCurso: new FormControl<number | null>(null),
  });
  readonly niveles = signal<Pick<Datacatalogo, 'idDataCatalogo' | 'descripcion'>[]>([]);
  readonly areas = signal<Pick<Datacatalogo, 'idDataCatalogo' | 'descripcion'>[]>([]);
  readonly resultados = signal<CursoConsulta[] | null>(null);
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

    this.utilService.catalogosCurso().pipe(
      takeUntilDestroyed(this.destroyRef),
      finalize(() => this.cargandoFiltros.set(false)),
    ).subscribe({
      next: ({ niveles, areas }) => {
        this.niveles.set(niveles);
        this.areas.set(areas);
      },
      error: () => this.errorFiltros.set(true),
    });
  }

  buscar(): void {
    const { idNivel, idAreaCurso } = this.filtros.getRawValue();
    if (this.buscando() || (idNivel === null && idAreaCurso === null)) {
      return;
    }

    this.buscando.set(true);
    this.errorConsulta.set('');
    this.resultados.set(null);
    this.filtros.disable();

    this.cursoService.consultar(idNivel, idAreaCurso).pipe(
      takeUntilDestroyed(this.destroyRef),
      finalize(() => {
        this.buscando.set(false);
        this.filtros.enable();
      }),
    ).subscribe({
      next: resultados => this.resultados.set(resultados),
      error: ({ status }) => {
        this.errorConsulta.set(status === 401 || status === 403
          ? 'Inicia sesión con una cuenta que tenga acceso a Gestión Cursos.'
          : 'No se pudo consultar las cursos. Inténtalo de nuevo.');
      },
    });
  }
}
