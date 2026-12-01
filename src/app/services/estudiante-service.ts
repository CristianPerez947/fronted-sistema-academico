import { HttpClient, HttpParams } from '@angular/common/http';
import { inject, Injectable } from '@angular/core';
import { AppSettings } from '../app.settings';
import { EstadoEstudiante, EstudianteConsulta, EstudianteRegistro, EstudianteReporte } from '../models/estudiante';

@Injectable({ providedIn: 'root' })
export class EstudianteService {
  private readonly http = inject(HttpClient);
  private readonly url = AppSettings.API_ENDPOINT + '/estudiantes';

  registrar(estudiante: EstudianteRegistro) {
    return this.http.post<{ idEstudiante: number }>(this.url, estudiante);
  }

  consultar(idCarrera: number | null, estado: EstadoEstudiante | null) {
    let params = new HttpParams();
    if (idCarrera !== null) {
      params = params.set('idCarrera', idCarrera);
    }
    if (estado !== null) {
      params = params.set('estado', estado);
    }
    return this.http.get<EstudianteConsulta[]>(this.url + '/consulta', { params });
  }

  obtenerReporte() {
    return this.http.get<EstudianteReporte>(this.url + '/reporte');
  }
}
