import { CommonModule } from '@angular/common';
import { Component, inject, signal, ViewChild, OnInit, AfterViewInit } from '@angular/core';
import { MatIconModule } from '@angular/material/icon';
import { MatTableDataSource, MatTableModule } from '@angular/material/table';
import { MatToolbarModule } from '@angular/material/toolbar';
import { ProveedorService } from '../../services/proveedor-service';
import { UtilService } from '../../services/util-service';
import { FormControl, FormGroup, ReactiveFormsModule } from '@angular/forms';
import { Pais } from '../../models/pais';
import { Datacatalogo } from '../../models/datacatalogo';
import { MatCardModule } from '@angular/material/card';
import { MatFormFieldModule } from '@angular/material/form-field';
import { MatInputModule } from '@angular/material/input';
import { MatSelectModule } from '@angular/material/select';
import { MatButtonModule } from '@angular/material/button';
import Swal from 'sweetalert2';
import { Proveedor } from '../../models/proveedor';
import { MatPaginator, MatPaginatorModule } from '@angular/material/paginator';
import { MatSort, MatSortModule } from '@angular/material/sort';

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
    MatTableModule, 
    MatIconModule,
    ReactiveFormsModule,
    MatCardModule,
    MatFormFieldModule,
    MatInputModule,
    MatSelectModule,
    MatToolbarModule,
    MatButtonModule,
    MatPaginatorModule,   // nuevo
    MatSortModule 
  ],
  templateUrl: './consulta-dinamica-proveedor.html',
  styleUrl: './consulta-dinamica-proveedor.css',
})
export class ConsultaDinamicaProveedor implements OnInit, AfterViewInit{

    private proveedorService = inject(ProveedorService);
    private utilService = inject(UtilService); 

    forms2!: FormGroup<ProveedorFormControls>;
    
    //commbobox
    lstPaises = signal<Pais[]>([]);
    lstTipos = signal<Datacatalogo[]>([]);
  
    //grilla
    dataSource = new MatTableDataSource<Proveedor>([]);
    displayedColumns: string[] = ['idProveedor', 'nombre', 'dni', 'pais', 'tipoProveedor', 'estado', 'fechacreacion'];

    //Para paginación y ordenamiento
    @ViewChild(MatPaginator) paginator!: MatPaginator;
    @ViewChild(MatSort) sort!: MatSort;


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
            }),
            tipo: new FormControl<number | null>(-1, {
              validators: [],
            }),
            estado: new FormControl<number | null>(-1, {
              validators: [],
            }),
         });

         this.utilService.listaPaises().subscribe({
            next: (response: any) => this.lstPaises.set(response),
          });

          this.utilService.listaTipoProveedor().subscribe({
            next: (response: any) => this.lstTipos.set(response),
          });


           // Valor por el que se ordena cada columna (las anidadas necesitan esto)
            this.dataSource.sortingDataAccessor = (p: any, columna: string) => {
              switch (columna) {
                case 'pais':          return p.pais?.nombre?.toLowerCase() ?? '';
                case 'tipoProveedor': return p.tipo?.descripcion?.toLowerCase() ?? '';
                case 'fechacreacion': return p.fechaRegistro ? new Date(p.fechaRegistro).getTime() : 0;
                case 'nombre':
                case 'dni':           return (p[columna] ?? '').toString().toLowerCase();
                default:              return p[columna];   // idProveedor, estado (numéricos)
              }
            };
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
                            this.paginator?.firstPage();
                        },
                        error: (error) => {
                          console.error('Error al filtrar proveedores:', error);
                          Swal.fire('Error', 'No se pudo consultar los proveedores.', 'error');
                        }
                 });
            }
    }); 
  }

   ngAfterViewInit() {
    this.dataSource.paginator = this.paginator;
    this.dataSource.sort = this.sort;
  }
}
