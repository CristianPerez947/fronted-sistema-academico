import { HttpClient } from '@angular/common/http';
import { Injectable } from '@angular/core';
import { Observable } from 'rxjs';
import { Ubigeo } from '../models/ubigeo';

@Injectable({
  providedIn: 'root',
})
export class UbigeoService {

  private apiUrl = 'http://localhost:8091/api/ubigeo';

  constructor(private http: HttpClient) {}

  listaDepartamento(): Observable<string[]> {
    return this.http.get<string[]>(`${this.apiUrl}/listaDepartamento`);
  }

  listaProvincia(departamento: string): Observable<string[]> {
    return this.http.get<string[]>(`${this.apiUrl}/listaProvincia/${encodeURIComponent(departamento)}`);
  }

  listaDistrito(departamento: string, provincia: string): Observable<Ubigeo[]> {
    return this.http.get<Ubigeo[]>(
      `${this.apiUrl}/listaDistrito/${encodeURIComponent(departamento)}/${encodeURIComponent(provincia)}`
    );
  }
}
