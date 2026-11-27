import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable } from 'rxjs';

export interface Publicacion {
  id: number;
  titulo: string;
  descripcion: string;
  categoria: string;
  modalidad: 'DONACIÓN' | 'INTERCAMBIO';
  estado: 'DISPONIBLE' | 'RESERVADA' | 'ENTREGADA' | 'CANCELADA';
  fechaPublicacion: string;
  usuarioId: number;
  propietario: string;
}

export interface PublicacionesResponse {
  mensaje: string;
  total: number;
  publicaciones: Publicacion[];
}

@Injectable({
  providedIn: 'root'
})
export class PublicacionesService {
  private readonly apiUrl = 'http://localhost:3000/api/publicaciones';

  constructor(private http: HttpClient) {}

  obtenerPublicaciones(): Observable<PublicacionesResponse> {
    return this.http.get<PublicacionesResponse>(this.apiUrl);
  }

  obtenerMisPublicaciones(): Observable<PublicacionesResponse> {
    return this.http.get<PublicacionesResponse>(
      `${this.apiUrl}/mis-publicaciones`
    );
  }

  crearPublicacion(datos: {
    titulo: string;
    descripcion: string;
    categoria: string;
    modalidad: 'DONACIÓN' | 'INTERCAMBIO';
  }): Observable<any> {
    return this.http.post(this.apiUrl, datos);
  }

  editarPublicacion(id: number, datos: {
    titulo: string;
    descripcion: string;
    categoria: string;
    modalidad: 'DONACIÓN' | 'INTERCAMBIO';
  }): Observable<any> {
    return this.http.put(`${this.apiUrl}/${id}`, datos);
  }

  cancelarPublicacion(id: number): Observable<any> {
    return this.http.put(`${this.apiUrl}/${id}/cancelar`, {});
  }
}
