import { HttpClient } from '@angular/common/http';
import { Injectable } from '@angular/core';
import { Docente } from '../models/docente';
import { Observable } from 'rxjs';

@Injectable({
  providedIn: 'root',
})
export class DocenteService {

    private apiUrl = 'http://localhost:8091/api/docente'; 

    constructor(private http: HttpClient) {}

    registrarDocente(objDocente: Docente): Observable<any> {
      return this.http.post<any>(this.apiUrl, objDocente);
    }
}
