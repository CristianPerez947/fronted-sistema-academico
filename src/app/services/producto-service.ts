import { HttpClient } from '@angular/common/http';
import { Injectable } from '@angular/core';
import { Producto } from '../models/producto';
import { Observable } from 'rxjs';

@Injectable({
  providedIn: 'root',
})

export class ProductoService {

   constructor(private http: HttpClient){}

   registrarProducto(producto: Producto): Observable<any> {
       return this.http.post<any>('http://localhost:8091/api/producto', producto);
   }
}
