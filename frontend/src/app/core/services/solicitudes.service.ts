import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable } from 'rxjs';

export interface Solicitud {
  id: number;
  publicacionId: number;
  solicitanteId: number;
  mensaje: string | null;
  fechaSolicitud: string;
  estado: 'PENDIENTE' | 'ACEPTADA' | 'RECHAZADA' | 'CANCELADA';
  titulo: string;
  categoria: string;
  modalidad: string;
  estadoPublicacion: string;
  propietario: string;
}

export interface SolicitudRecibida {
  id: number;
  publicacionId: number;
  solicitanteId: number;
  mensaje: string | null;
  fechaSolicitud: string;
  estado: 'PENDIENTE' | 'ACEPTADA' | 'RECHAZADA' | 'CANCELADA';
  solicitante: string;
}

@Injectable({
  providedIn: 'root'
})
export class SolicitudesService {
  private readonly apiUrl = 'http://localhost:3000/api/solicitudes';

  constructor(private http: HttpClient) {}

  crearSolicitud(publicacionId: number, mensaje?: string): Observable<any> {
    return this.http.post(this.apiUrl, {
      publicacionId,
      mensaje: mensaje || null
    });
  }

  obtenerMisSolicitudes(): Observable<{
    mensaje: string;
    total: number;
    solicitudes: Solicitud[];
  }> {
    return this.http.get<{
      mensaje: string;
      total: number;
      solicitudes: Solicitud[];
    }>(`${this.apiUrl}/mis-solicitudes`);
  }

  obtenerSolicitudesPorPublicacion(publicacionId: number): Observable<{
    mensaje: string;
    total: number;
    solicitudes: SolicitudRecibida[];
  }> {
    return this.http.get<{
      mensaje: string;
      total: number;
      solicitudes: SolicitudRecibida[];
    }>(`${this.apiUrl}/publicacion/${publicacionId}`);
  }

  aceptarSolicitud(id: number): Observable<any> {
    return this.http.put(`${this.apiUrl}/${id}/aceptar`, {});
  }

  rechazarSolicitud(id: number): Observable<any> {
    return this.http.put(`${this.apiUrl}/${id}/rechazar`, {});
  }

  cancelarSolicitud(id: number): Observable<any> {
    return this.http.put(`${this.apiUrl}/${id}/cancelar`, {});
  }
}
