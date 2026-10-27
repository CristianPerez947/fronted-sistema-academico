import { Component } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { Plato } from '../../models/plato';
import { PlatoService } from '../../services/plato-service';

@Component({
  selector: 'app-registro-plato',
  standalone: true,
  imports: [CommonModule, FormsModule],
  templateUrl: './registro-plato.html',
  styleUrls: ['./registro-plato.css']
})
export class RegistroPlato {
  
  plato: Plato = {
    nombre: '',
    categoria: '',
    descripcion: '',
    precio: '',
    tiempo: 0,
    fechaIncorporacion: new Date(),
    nivelPicante: ''
  };

  mensajeExito: string = '';
  mensajeError: string = '';

  constructor(private platoService: PlatoService) {}

  registrar() {
    this.platoService.registrarPlato(this.plato).subscribe({
      next: (response) => {
        this.mensajeExito = response.mensaje; // "Registro exitoso"
        this.mensajeError = '';
        console.log('Objeto guardado:', response.data);
        this.limpiarFormulario();
      },
      error: (error) => {
        console.error('Error al registrar:', error);
        this.mensajeError = 'Ocurrió un error al registrar el plato.';
        this.mensajeExito = '';
      }
    });
  }

  limpiarFormulario() {
    this.plato = {
      nombre: '',
      categoria: '',
      descripcion: '',
      precio: '',
      tiempo: 0,
      fechaIncorporacion: new Date(),
      nivelPicante: ''
    };
  }
}

