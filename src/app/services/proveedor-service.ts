import { HttpClient, HttpParams } from '@angular/common/http';
import { Injectable } from '@angular/core';

@Injectable({
  providedIn: 'root',
})
export class ProveedorService {

   constructor(private http: HttpClient) { }

   consultaDinamica(vnombre: string, vdni: string, vestado: number, vtipo: number, vpais: number) {
        
        const params = new HttpParams()
        .set('nombre', vnombre)
        .set('dni', vdni)
        .set('estado', vestado)
        .set('tipo', vtipo)
        .set('pais', vpais);
        
        return this.http.get('http://localhost:8091/api/proveedor/consultaDinamica' , { params });  
   }
}
