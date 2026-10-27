import { Component } from '@angular/core';
import { MatCardModule } from '@angular/material/card';
import { MatFormFieldModule } from '@angular/material/form-field';
import { MatInputModule } from '@angular/material/input';
import { MatSelectModule } from '@angular/material/select';
import { MatDatepickerModule } from '@angular/material/datepicker';
import { MatNativeDateModule } from '@angular/material/core';
import { MatButtonModule } from '@angular/material/button';
import { MatIconModule } from '@angular/material/icon';
import { MatSnackBar, MatSnackBarModule } from '@angular/material/snack-bar';
import { MatChipsModule } from '@angular/material/chips';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { Plato } from '../../models/plato';
import { PlatoService } from '../../services/plato-service';
import Swal from 'sweetalert2'

@Component({
  selector: 'app-registro-plato-material',
  imports: [CommonModule,
    CommonModule,
    FormsModule,
    MatCardModule,
    MatFormFieldModule,
    MatInputModule,
    MatSelectModule,
    MatDatepickerModule,
    MatNativeDateModule,
    MatButtonModule,
    MatIconModule,
    MatSnackBarModule,
    MatChipsModule],
  templateUrl: './registro-plato-material.html',
  styleUrl: './registro-plato-material.css',
})
export class RegistroPlatoMaterial {

  categorias: string[] = ['Entradas', 'Platos de Fondo', 'Postres', 'Bebidas', 'Especialidades'];
  nivelesPicante: string[] = ['Ninguno', 'Bajo', 'Medio', 'Alto'];

  plato: Plato = {
    nombre: '',
    categoria: '',
    precio: '',
    tiempo: 0,
    fechaIncorporacion: new Date(),
    nivelPicante: 'Ninguno',
    descripcion: ''
  };

  constructor(private platoService: PlatoService){}

  enviar(){
    this.platoService.registrarPlato(this.plato).subscribe(
      {
          next: (response) => {
                Swal.fire({
                    title: "UPC : Mensajes",
                    text: response.mensaje,
                    icon: "info"
                  });
          }
      }
    );
  }
}
