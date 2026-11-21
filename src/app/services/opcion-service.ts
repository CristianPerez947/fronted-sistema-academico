import { HttpClient } from '@angular/common/http';
import { Injectable } from '@angular/core';
import { Observable } from 'rxjs';
import { Opcion } from '../models/opcion';
import { AppSettings } from '../app.settings';

@Injectable({
  providedIn: 'root',
})
export class OpcionService {

  private apiUrl = AppSettings.API_ENDPOINT + '/opcion';

  constructor(private http: HttpClient) {}

  registrarOpcion(obj: Opcion): Observable<any> {
    return this.http.post<any>(this.apiUrl, obj);
  }

  listaActivas(): Observable<Opcion[]> {
    return this.http.get<Opcion[]>(this.apiUrl + '/activas');
  }
}
