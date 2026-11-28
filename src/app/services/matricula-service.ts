import { HttpClient, HttpParams } from '@angular/common/http';
import { inject, Injectable } from '@angular/core';
import { AppSettings } from '../app.settings';
import { MatriculaConsulta, MatriculaRegistrada, MatriculaRegistro, MatriculaReporte } from '../models/matricula';

@Injectable({ providedIn: 'root' })
export class MatriculaService {
  private readonly http = inject(HttpClient);
  private readonly url = AppSettings.API_ENDPOINT + '/matriculas';

  registrar(matricula: MatriculaRegistro) {
    return this.http.post<MatriculaRegistrada>(this.url, matricula);
  }

  consultar(idEstudiante: number | null, idEstadoMatricula: number | null) {
    let params = new HttpParams();
    if (idEstudiante !== null) {
      params = params.set('idEstudiante', idEstudiante);
    }
    if (idEstadoMatricula !== null) {
      params = params.set('idEstadoMatricula', idEstadoMatricula);
    }
    return this.http.get<MatriculaConsulta[]>(this.url + '/consulta', { params });
  }

  obtenerReporte() {
    return this.http.get<MatriculaReporte>(this.url + '/reporte');
  }
}
