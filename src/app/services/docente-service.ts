import { HttpClient } from '@angular/common/http';
import { Injectable } from '@angular/core';
import { Docente } from '../models/docente';
import { Observable } from 'rxjs';

@Injectable({
  providedIn: 'root',
})

export class DocenteService {

   constructor(private http: HttpClient){}

   registrarDocente(docente: Docente): Observable<any> {
       return this.http.post<any>('http://localhost:8091/api/docente', docente);
   }
}
