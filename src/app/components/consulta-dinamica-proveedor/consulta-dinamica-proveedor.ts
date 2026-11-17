import { CommonModule } from '@angular/common';
import { Component, inject } from '@angular/core';
import { MatIconModule } from '@angular/material/icon';
import { MatTableDataSource, MatTableModule } from '@angular/material/table';
import { MatToolbar, MatToolbarModule } from '@angular/material/toolbar';
import { ProveedorService } from '../../services/proveedor-service';
import { UtilService } from '../../services/util-service';
import { FormControl, FormGroup, ReactiveFormsModule } from '@angular/forms';
import { Categoria } from '../../models/categoria';
import { Pais } from '../../models/pais';
import { Datacatalogo } from '../../models/datacatalogo';
import { MatCardModule } from '@angular/material/card';
import { MatFormFieldModule } from '@angular/material/form-field';
import { MatInputModule } from '@angular/material/input';
import { MatSelectModule } from '@angular/material/select';
import { MatDatepickerModule } from '@angular/material/datepicker';
import { MatNativeDateModule } from '@angular/material/core';
import { MatButtonModule } from '@angular/material/button';
import Swal from 'sweetalert2';
import { Proveedor } from '../../models/proveedor';

interface ProveedorFormControls {
  nombre: FormControl<string>;
  dni: FormControl<string>;
  pais: FormControl<number | null>;
  tipo: FormControl<number | null>;
  estado: FormControl<number | null>;
}

@Component({
  selector: 'app-consulta-dinamica-proveedor',
  imports: [CommonModule, 
    MatToolbar, 
    MatTableModule, 
    MatIconModule,
    ReactiveFormsModule,
    MatCardModule,
    MatFormFieldModule,
    MatInputModule,
    MatSelectModule,
    MatIconModule,
    MatToolbarModule,
    MatButtonModule
  ],
  templateUrl: './consulta-dinamica-proveedor.html',
  styleUrl: './consulta-dinamica-proveedor.css',
})
export class ConsultaDinamicaProveedor {

    private proveedorService = inject(ProveedorService);
    private utilService = inject(UtilService); 

    forms2!: FormGroup<ProveedorFormControls>;
    
    //commbobox
    lstPaises: Pais[] = [];
    lstTipos: Datacatalogo[] = [];
  
    //grilla
    dataSource = new MatTableDataSource<Proveedor>([]);
    displayedColumns: string[] = ['idProveedor', 'nombre', 'pais', 'tipoProveedor', 'estado', 'fechacreacion'];


    ngOnInit() {
            this.forms2 = new FormGroup<ProveedorFormControls>({
            nombre: new FormControl('', {
              nonNullable: true,
              validators: [],
            }),
              dni: new FormControl('', {
              nonNullable: true,
              validators: [],
            }),
            pais: new FormControl<number | null>(-1, {
              validators: [],
              updateOn: 'blur',
            }),
            tipo: new FormControl<number | null>(-1, {
              validators: [],
              updateOn: 'blur',
            }),
            estado: new FormControl<number | null>(-1, {
              validators: [],
              updateOn: 'blur',
            }),
         });

        this.utilService.listaPaises().subscribe({
            next: (response:any) => {
                this.lstPaises = response;
            }
        });

         this.utilService.listaTipoProveedor().subscribe({
            next: (response:any) => {
                this.lstTipos = response;
            }
        });

    }


    filtrar() {
        Swal.fire({
            title: '¿Desea filtrar los proveedores?',
            text: 'Se aplicarán los filtros seleccionados.',
            icon: 'question',
            showCancelButton: true,
            confirmButtonText: 'Sí, filtrar',
            cancelButtonText: 'Cancelar'
        }).then((result) => {
            if (result.isConfirmed) {
                const raw = this.forms2.getRawValue();
                this.proveedorService.consultaDinamica(raw.nombre, raw.dni, raw.estado as number, raw.tipo as number, raw.pais as number)
                    .subscribe({
                        next: (response:any) => {
                            console.log('Proveedores filtrados:', response);
                            this.dataSource.data = response;
                        },
                        error: (error) => {
                            console.error('Error al filtrar proveedores:', error);
                        }
                 });
            }
    }); 
  }
}
