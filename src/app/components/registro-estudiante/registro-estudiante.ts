import { afterNextRender, Component, DestroyRef, inject, signal } from '@angular/core';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';
import { FormControl, FormGroup, ReactiveFormsModule, Validators } from '@angular/forms';
import { MatButtonModule } from '@angular/material/button';
import { MatFormFieldModule } from '@angular/material/form-field';
import { MatInputModule } from '@angular/material/input';
import { MatSelectModule } from '@angular/material/select';
import { MatToolbarModule } from '@angular/material/toolbar';
import { finalize, firstValueFrom, forkJoin } from 'rxjs';
import Swal from 'sweetalert2';
import { MenuComponent } from '../../menu/menu.component';
import { Datacatalogo } from '../../models/datacatalogo';
import { EstadoEstudiante, EstudianteRegistro, UsuarioEstudiante } from '../../models/estudiante';
import { EstudianteService } from '../../services/estudiante-service';
import { UtilService } from '../../services/util-service';

@Component({
  selector: 'app-registro-estudiante',
  imports: [
    MenuComponent, ReactiveFormsModule, MatButtonModule, MatFormFieldModule,
    MatInputModule, MatSelectModule, MatToolbarModule,
  ],
  templateUrl: './registro-estudiante.html',
  styleUrl: './registro-estudiante.css',
})
export class RegistroEstudiante {
  private readonly util = inject(UtilService);
  private readonly estudiantes = inject(EstudianteService);
  private readonly destroyRef = inject(DestroyRef);

  readonly usuarios = signal<UsuarioEstudiante[]>([]);
  readonly carreras = signal<Pick<Datacatalogo, 'idDataCatalogo' | 'descripcion'>[]>([]);
  readonly cargando = signal(true);
  readonly errorCatalogos = signal('');
  readonly enviando = signal(false);

  readonly formulario = new FormGroup({
    codigoEstudiante: new FormControl('', {
      nonNullable: true,
      validators: [Validators.required, Validators.pattern(/\S/), Validators.maxLength(20)],
    }),
    idUsuario: new FormControl<number | null>(null, Validators.required),
    idCarrera: new FormControl<number | null>(null, Validators.required),
    estado: new FormControl<EstadoEstudiante>('1', { nonNullable: true }),
  });

  constructor() {
    afterNextRender(() => this.cargarCatalogos());
  }

  cargarCatalogos(): void {
    this.cargando.set(true);
    this.errorCatalogos.set('');

    forkJoin({ usuarios: this.util.listaUsuarios(), carreras: this.util.listaCarrera() }).pipe(
      takeUntilDestroyed(this.destroyRef),
      finalize(() => this.cargando.set(false)),
    ).subscribe({
      next: ({ usuarios, carreras }) => {
        this.usuarios.set(usuarios);
        this.carreras.set(carreras);
        if (!usuarios.length || !carreras.length) {
          this.errorCatalogos.set('Se necesita al menos un usuario y una carrera para registrar un estudiante.');
        }
      },
      error: () => this.errorCatalogos.set('No se pudieron cargar los catálogos de Estudiante.'),
    });
  }

  async registrar(): Promise<void> {
    if (this.enviando() || this.cargando() || this.errorCatalogos() || this.formulario.invalid) {
      return;
    }

    const { codigoEstudiante, idUsuario, idCarrera, estado } = this.formulario.getRawValue();
    const usuario = this.usuarios().find(item => item.idUsuario === idUsuario);
    const carrera = this.carreras().find(item => item.idDataCatalogo === idCarrera);
    if (!usuario || !carrera) {
      return;
    }

    const estudiante: EstudianteRegistro = {
      codigoEstudiante: codigoEstudiante.trim(),
      usuario: { idUsuario: usuario.idUsuario },
      carreraCatalogo: { idDataCatalogo: carrera.idDataCatalogo },
      estado,
    };
    if (carrera.descripcion && carrera.descripcion.length <= 100) {
      estudiante.carrera = carrera.descripcion;
    }

    this.enviando.set(true);
    try {
      const confirmacion = await Swal.fire({
        title: '¿Registrar estudiante?',
        text: `Se registrará a ${usuario.nombreCompleto} en ${carrera.descripcion}, con el código ${estudiante.codigoEstudiante}.`,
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
      const resultado = await firstValueFrom(
        this.estudiantes.registrar(estudiante).pipe(takeUntilDestroyed(this.destroyRef)),
      );
      this.formulario.reset();
      await Swal.fire({
        title: 'Estudiante registrado',
        text: `Código: ${estudiante.codigoEstudiante} · ID: ${resultado.idEstudiante}`,
        icon: 'success',
      });
    } catch {
      if (!this.destroyRef.destroyed) {
        await Swal.fire({
          title: 'No se pudo registrar el estudiante',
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
