import { Component, inject } from '@angular/core';
import { RevistaService } from '../../services/revista-service';
import { Revista } from '../../models/revista';

@Component({
  selector: 'app-lista-revista',
  imports: [],
  templateUrl: './lista-revista.html',
  styleUrl: './lista-revista.css',
})
export class ListaRevista {

  
  lstRevistas : Revista[] = [];
  private readonly revistaService = inject(RevistaService);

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
