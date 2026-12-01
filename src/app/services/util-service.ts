import { HttpClient } from '@angular/common/http';
import { Injectable } from '@angular/core';
import { forkJoin, Observable } from 'rxjs';
import { Categoria } from '../models/categoria';
import { Pais } from '../models/pais';
import { Datacatalogo } from '../models/datacatalogo';
import { UsuarioEstudiante } from '../models/estudiante';
import { EstadoMatricula, EstudianteMatricula, SeccionMatricula } from '../models/matricula';
import { AppSettings } from '../app.settings';


@Injectable({
  providedIn: 'root',
})
export class UtilService {

  constructor(private http: HttpClient){}

  listaCategoriaProducto(): Observable<Categoria[]>{
    return this.http.get<Categoria[]>(AppSettings.API_ENDPOINT + '/util/listaCategoriaDeProducto')
  }

  listaPaises(): Observable<Pais[]>{
    return this.http.get<Pais[]>(AppSettings.API_ENDPOINT + '/util/listaPais')
  }

  listaTipoProveedor(): Observable<Datacatalogo[]>{
    return this.http.get<Datacatalogo[]>(AppSettings.API_ENDPOINT + '/util/listaTipoProveedor')
  }

  catalogosCurso() {
    return forkJoin({
      niveles: this.http.get<Pick<Datacatalogo, 'idDataCatalogo' | 'descripcion'>[]>(
        AppSettings.API_ENDPOINT + '/util/listaNivelAcademico',
      ),
      areas: this.http.get<Pick<Datacatalogo, 'idDataCatalogo' | 'descripcion'>[]>(
        AppSettings.API_ENDPOINT + '/util/listaAreaDeCurso',
      ),
    });
  }

  listaUsuarios() {
    return this.http.get<UsuarioEstudiante[]>(AppSettings.API_ENDPOINT + '/util/listaUsuarios');
  }

  listaCarrera() {
    return this.http.get<Pick<Datacatalogo, 'idDataCatalogo' | 'descripcion'>[]>(
      AppSettings.API_ENDPOINT + '/util/listaCarrera',
    );
  }

  listaEstudiantes(): Observable<EstudianteMatricula[]> {
    return this.http.get<EstudianteMatricula[]>(AppSettings.API_ENDPOINT + '/util/listaEstudiantes');
  }

  listaSecciones(): Observable<SeccionMatricula[]> {
    return this.http.get<SeccionMatricula[]>(AppSettings.API_ENDPOINT + '/util/listaSecciones');
  }

  listaEstadoDeMatricula(): Observable<EstadoMatricula[]> {
    return this.http.get<EstadoMatricula[]>(AppSettings.API_ENDPOINT + '/util/listaEstadoDeMatricula');
  }
}
