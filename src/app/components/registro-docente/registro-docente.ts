import { CommonModule } from '@angular/common';
import { Component, OnInit, inject } from '@angular/core';
import { FormControl, FormGroup, ReactiveFormsModule, Validators } from '@angular/forms';
import { MatFormFieldModule } from '@angular/material/form-field';
import { MatCardModule } from '@angular/material/card';
import { MatInputModule } from '@angular/material/input';
import { MatSelectModule } from '@angular/material/select';
import { MatButtonModule } from '@angular/material/button';
import { MatIconModule } from '@angular/material/icon';
import { MatToolbarModule } from '@angular/material/toolbar';
import { MatSnackBarModule } from '@angular/material/snack-bar';
import { MatProgressSpinnerModule } from '@angular/material/progress-spinner';
import Swal from 'sweetalert2';
import { DocenteService } from '../../services/docente-service';
import { UbigeoService } from '../../services/ubigeo-service';
import { Docente } from '../../models/docente';
import { Ubigeo } from '../../models/ubigeo';

interface DocenteFormControls {
  nombres: FormControl<string>;
  departamento: FormControl<string | null>;
  provincia: FormControl<string | null>;
  distrito: FormControl<number | null>; // idUbigeo
}

@Component({
  selector: 'app-registro-docente',
  imports: [
    CommonModule,
    ReactiveFormsModule,
    MatCardModule,
    MatFormFieldModule,
    MatInputModule,
    MatSelectModule,
    MatButtonModule,
    MatIconModule,
    MatToolbarModule,
    MatSnackBarModule,
    MatProgressSpinnerModule],
  templateUrl: './registro-docente.html',
  styleUrl: './registro-docente.css',
})
export class RegistroDocente implements OnInit {

  private readonly ubigeoService = inject(UbigeoService);
  private readonly docenteService = inject(DocenteService);

  forms!: FormGroup<DocenteFormControls>;

  lstDepartamentos: string[] = [];
  lstProvincias: string[] = [];
  lstDistritos: Ubigeo[] = [];

  ngOnInit(): void {

    this.forms = new FormGroup<DocenteFormControls>({
      nombres: new FormControl('', {
        nonNullable: true,
        validators: [Validators.required, Validators.minLength(3), Validators.maxLength(80)],
        updateOn: 'blur',
      }),
      departamento: new FormControl<string | null>(null, {
        validators: [Validators.required],
      }),
      provincia: new FormControl<string | null>({ value: null, disabled: true }, {
        validators: [Validators.required],
      }),
      distrito: new FormControl<number | null>({ value: null, disabled: true }, {
        validators: [Validators.required],
      }),
    });

    // Carga inicial de departamentos
    this.ubigeoService.listaDepartamento().subscribe({
      next: (response: string[]) => {
        this.lstDepartamentos = response;
      }
    });

    // Departamento -> carga provincias
    this.forms.controls.departamento.valueChanges.subscribe((dep) => {
      this.lstProvincias = [];
      this.lstDistritos = [];
      this.forms.controls.provincia.reset(null);
      this.forms.controls.distrito.reset(null);
      this.forms.controls.distrito.disable();

      if (dep) {
        this.forms.controls.provincia.enable();
        this.ubigeoService.listaProvincia(dep).subscribe({
          next: (response: string[]) => {
            this.lstProvincias = response;
          }
        });
      } else {
        this.forms.controls.provincia.disable();
      }
    });

    // Provincia -> carga distritos
    this.forms.controls.provincia.valueChanges.subscribe((pro) => {
      this.lstDistritos = [];
      this.forms.controls.distrito.reset(null);

      const dep = this.forms.controls.departamento.value;
      if (dep && pro) {
        this.forms.controls.distrito.enable();
        this.ubigeoService.listaDistrito(dep, pro).subscribe({
          next: (response: Ubigeo[]) => {
            this.lstDistritos = response;
          }
        });
      } else {
        this.forms.controls.distrito.disable();
      }
    });

  }

  /** Mensaje de error por control */
  getError(controlName: keyof DocenteFormControls): string {
    const ctrl = this.forms.get(controlName);
    if (!ctrl || !ctrl.errors || !ctrl.touched) return '';

    if (ctrl.hasError('required')) return 'Este campo es obligatorio';
    if (ctrl.hasError('minlength'))
      return `Mínimo ${ctrl.errors['minlength'].requiredLength} caracteres`;
    if (ctrl.hasError('maxlength'))
      return `Máximo ${ctrl.errors['maxlength'].requiredLength} caracteres`;
    return '';
  }

  enviar() {

    if (this.forms.invalid) {
      this.forms.markAllAsTouched();
      return;
    }

    const raw = this.forms.getRawValue();
    const datos: Docente = {
      nombres: raw.nombres,
      ubigeo: {
        idUbigeo: raw.distrito as number,
        departamento: raw.departamento as string,
        provincia: raw.provincia as string,
        distrito: this.lstDistritos.find(d => d.idUbigeo === raw.distrito)?.distrito ?? ''
      },
    };

    this.docenteService.registrarDocente(datos).subscribe({
      next: (response: any) => {
        Swal.fire({
          title: 'UPC : Mensajes',
          text: response?.mensaje ?? 'Docente registrado correctamente',
          icon: 'info',
        });
        this.limpiar();
      },
      error: () => {
        Swal.fire({
          title: 'UPC : Mensajes',
          text: 'No se pudo registrar el docente',
          icon: 'error',
        });
      }
    });

  }

  private limpiar(): void {
    this.forms.reset();
    this.forms.controls.provincia.disable();
    this.forms.controls.distrito.disable();
    this.lstProvincias = [];
    this.lstDistritos = [];
  }

}
