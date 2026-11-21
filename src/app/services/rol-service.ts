import { HttpClient } from '@angular/common/http';
import { Injectable } from '@angular/core';
import { Observable } from 'rxjs';
import { Rol, RolRegistro } from '../models/rol';
import { AppSettings } from '../app.settings';

@Injectable({
  providedIn: 'root',
})
export class RolService {

  private apiUrl = AppSettings.API_ENDPOINT + '/rol';

  constructor(private http: HttpClient) {}

  registrarRol(obj: RolRegistro): Observable<any> {
    return this.http.post<any>(this.apiUrl, obj);
  }

  listaActivos(): Observable<Rol[]> {
    return this.http.get<Rol[]>(this.apiUrl + '/activos');
  }
}
