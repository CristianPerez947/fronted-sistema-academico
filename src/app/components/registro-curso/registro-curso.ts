import { afterNextRender, Component, DestroyRef, inject, signal } from '@angular/core';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';
import { FormControl, FormGroup, ReactiveFormsModule, Validators } from '@angular/forms';
import { MatButtonModule } from '@angular/material/button';
import { MatFormFieldModule } from '@angular/material/form-field';
import { MatInputModule } from '@angular/material/input';
import { MatSelectModule } from '@angular/material/select';
import { MatToolbarModule } from '@angular/material/toolbar';
import { finalize, firstValueFrom } from 'rxjs';
import Swal from 'sweetalert2';
import { MenuComponent } from '../../menu/menu.component';
import { CursoRegistro } from '../../models/curso';
import { Datacatalogo } from '../../models/datacatalogo';
import { CursoService } from '../../services/curso-service';
import { UtilService } from '../../services/util-service';

@Component({
  selector: 'app-registro-curso',
  imports: [
    MenuComponent,
    ReactiveFormsModule,
    MatButtonModule,
    MatFormFieldModule,
    MatInputModule,
    MatSelectModule,
    MatToolbarModule,
  ],
  templateUrl: './registro-curso.html',
  styleUrl: './registro-curso.css',
})
export class RegistroCurso {
  private readonly util = inject(UtilService);
  private readonly cursos = inject(CursoService);
  private readonly destroyRef = inject(DestroyRef);

  readonly niveles = signal<Pick<Datacatalogo, 'idDataCatalogo' | 'descripcion'>[]>([]);
  readonly areas = signal<Pick<Datacatalogo, 'idDataCatalogo' | 'descripcion'>[]>([]);
  readonly cargando = signal(true);
  readonly errorCatalogos = signal('');
  readonly enviando = signal(false);

  readonly formulario = new FormGroup({
    codigoCurso: new FormControl('', {
      nonNullable: true,
      validators: [Validators.required, Validators.pattern(/\S/), Validators.maxLength(20)],
    }),
    nombre: new FormControl('', {
      nonNullable: true,
      validators: [Validators.required, Validators.pattern(/\S/), Validators.maxLength(100)],
    }),
    idNivel: new FormControl<number | null>(null, Validators.required),
    idAreaCurso: new FormControl<number | null>(null, Validators.required),
    creditos: new FormControl<number | null>(3, [
      Validators.required, Validators.pattern(/^\d+$/), Validators.max(2147483647),
    ]),
    estado: new FormControl<'1' | '0'>('1', { nonNullable: true }),
  });

  constructor() {
    afterNextRender(() => this.cargarCatalogos());
  }

  cargarCatalogos(): void {
    this.cargando.set(true);
    this.errorCatalogos.set('');
    this.util.catalogosCurso().pipe(
      takeUntilDestroyed(this.destroyRef),
      finalize(() => this.cargando.set(false)),
    ).subscribe({
      next: ({ niveles, areas }) => {
        this.niveles.set(niveles);
        this.areas.set(areas);
        if (!niveles.length || !areas.length) {
          this.errorCatalogos.set('Se necesita al menos un nivel académico y un área para registrar un curso.');
        }
      },
      error: () => this.errorCatalogos.set('No se pudieron cargar los catálogos de Curso.'),
    });
  }

  async registrar(): Promise<void> {
    if (this.enviando() || this.cargando() || this.errorCatalogos() || this.formulario.invalid) {
      return;
    }

    const { codigoCurso, nombre, idNivel, idAreaCurso, creditos, estado } = this.formulario.getRawValue();
    const nivel = this.niveles().find(item => item.idDataCatalogo === idNivel);
    const area = this.areas().find(item => item.idDataCatalogo === idAreaCurso);
    if (!nivel || !area || creditos === null) {
      return;
    }

    const curso: CursoRegistro = {
      codigoCurso: codigoCurso.trim(),
      nombre: nombre.trim(),
      nivel: { idDataCatalogo: nivel.idDataCatalogo },
      areaCurso: { idDataCatalogo: area.idDataCatalogo },
      creditos,
      estado,
    };

    this.enviando.set(true);
    try {
      const confirmacion = await Swal.fire({
        title: '¿Registrar curso?',
        text: `Se registrará ${curso.codigoCurso} · ${curso.nombre} en ${nivel.descripcion}, área ${area.descripcion}.`,
        icon: 'warning',
        showCancelButton: true,
        confirmButtonText: 'Sí, registrar',
        cancelButtonText: 'Cancelar',
        focusCancel: true,
      });
      if (!confirmacion.isConfirmed || this.destroyRef.destroyed) {
        return;
      }

      this.formulario.disable();
      const resultado = await firstValueFrom(this.cursos.registrar(curso).pipe(takeUntilDestroyed(this.destroyRef)));
      this.formulario.reset({ creditos: 3 });
      await Swal.fire({
        title: 'Curso registrado',
        text: `Código: ${curso.codigoCurso} · ID: ${resultado.idCurso}`,
        icon: 'success',
      });
    } catch {
      if (!this.destroyRef.destroyed) {
        await Swal.fire({
          title: 'No se pudo registrar el curso',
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
