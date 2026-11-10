import { Component, inject } from '@angular/core';
import { RevistaService } from '../../services/revista-service';
import { CommonModule } from '@angular/common';
import { MatToolbar } from '@angular/material/toolbar';

@Component({
  selector: 'app-lista-revista-material',
  imports: [CommonModule, MatToolbar],
  templateUrl: './lista-revista-material.html',
  styleUrl: './lista-revista-material.css',
})
export class ListaRevistaMaterial {

   private readonly revistaService = inject(RevistaService);
}
