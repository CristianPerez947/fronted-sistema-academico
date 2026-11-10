import { Component, inject } from '@angular/core';
import { RevistaService } from '../../services/revista-service';
import { CommonModule } from '@angular/common';
import { MatToolbar } from '@angular/material/toolbar';
import { MatTableModule } from '@angular/material/table';
import { Revista } from '../../models/revista';

@Component({
  selector: 'app-lista-revista-material',
  imports: [CommonModule, MatToolbar, MatTableModule],
  templateUrl: './lista-revista-material.html',
  styleUrl: './lista-revista-material.css',
})
export class ListaRevistaMaterial {

    lstRevistas : Revista[] = [];
    private readonly revistaService = inject(RevistaService);
  displayedColumns: string[] = ['idRevista', 'nombre', 'pais', 'tipoRevista', 'estado'];
    ngOnInit(): void {
        this.revistaService.listaRevista().subscribe(
           {
              next: (response:any) => {
                  this.lstRevistas = response;
                  console.log(">> this.lstRevistas >>",this.lstRevistas);
              }
            }
        );
  
    }
}
