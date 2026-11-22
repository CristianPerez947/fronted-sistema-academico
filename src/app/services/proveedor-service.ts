import { HttpClient, HttpParams } from '@angular/common/http';
import { Injectable } from '@angular/core';
import { Observable } from 'rxjs';
import { AppSettings } from '../app.settings';

const baseUrl = AppSettings.API_ENDPOINT + '/proveedor';

@Injectable({
  providedIn: 'root',
})
export class ProveedorService {

   constructor(private http: HttpClient) { }

   consultaDinamica(vnombre: string, vdni: string, vestado: number, vtipo: number, vpais: number) {
        const params = new HttpParams()
        .set('nombre', vnombre)
        .set('dni', vdni)
        .set('estado', vestado)
        .set('tipo', vtipo)
        .set('pais', vpais);
        return this.http.get(baseUrl + '/consultaDinamica', { params });
   }

   // ===== CRUD =====

   registraProveedor(obj: any): Observable<any> {
        return this.http.post<any>(baseUrl, obj);
   }

   actualizaProveedor(obj: any): Observable<any> {
        return this.http.put<any>(baseUrl + '/actualizaProveedor', obj);
   }

   eliminaProveedor(id: number): Observable<any> {
        return this.http.delete<any>(baseUrl + '/eliminaPorId/' + id);
   }
}
