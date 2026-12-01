import { HttpClient, HttpParams } from '@angular/common/http';
import { inject, Injectable } from '@angular/core';
import { AppSettings } from '../app.settings';
import { CursoConsulta, CursoRegistrado, CursoRegistro, CursoReporte } from '../models/curso';

@Injectable({ providedIn: 'root' })
export class CursoService {
  private readonly http = inject(HttpClient);
  private readonly url = AppSettings.API_ENDPOINT + '/cursos';

  registrar(curso: CursoRegistro) {
    return this.http.post<CursoRegistrado>(this.url, curso);
  }

  consultar(idNivel: number | null, idAreaCurso: number | null) {
    let params = new HttpParams();
    if (idNivel !== null) {
      params = params.set('idNivel', idNivel);
    }
    if (idAreaCurso !== null) {
      params = params.set('idAreaCurso', idAreaCurso);
    }
    return this.http.get<CursoConsulta[]>(this.url + '/consulta', { params });
  }

  obtenerReporte() {
    return this.http.get<CursoReporte>(this.url + '/reporte');
  }
}
