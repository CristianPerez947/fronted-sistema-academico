import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable } from 'rxjs';
import { Plato } from '../models/plato';

@Injectable({
  providedIn: 'root',
})
export class PlatoService {

   // Ajusta la URL base según la ruta de tu controlador en Spring Boot
  private apiUrl = 'http://localhost:8091/api/plato'; 

  constructor(private http: HttpClient) {}

  registrarPlato(plato: Plato): Observable<any> {
    return this.http.post<any>(this.apiUrl, plato);
  }

}

