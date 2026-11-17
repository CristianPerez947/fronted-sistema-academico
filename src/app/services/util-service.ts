import { HttpClient } from '@angular/common/http';
import { Injectable } from '@angular/core';
import { Observable } from 'rxjs';
import { Categoria } from '../models/categoria';
import { Pais } from '../models/pais';
import { Datacatalogo } from '../models/datacatalogo';


@Injectable({
  providedIn: 'root',
})
export class UtilService {

  constructor(private http: HttpClient){}

  listaCategoriaProducto(): Observable<Categoria[]>{
    return this.http.get<Categoria[]>('http://localhost:8091/api/util/listaCategoriaDeProducto')
  }

  listaPaises(): Observable<Pais[]>{
    return this.http.get<Pais[]>('http://localhost:8091/api/util/listaPais')
  }

  listaTipoProveedor(): Observable<Datacatalogo[]>{
    return this.http.get<Datacatalogo[]>('http://localhost:8091/api/util/listaTipoProveedor')
  }
}
