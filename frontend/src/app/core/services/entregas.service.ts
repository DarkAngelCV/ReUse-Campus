import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable } from 'rxjs';

export interface Entrega {
  id: number;
  publicacionId: number;
  publicacion: string;
  categoria: string;
  modalidad: string;
  solicitudId: number;
  propietarioId: number;
  propietario: string;
  receptorId: number;
  receptor: string;
  fechaAcuerdo: string;
  fechaEntrega: string | null;
  estado: 'PENDIENTE' | 'COMPLETADA';
}

@Injectable({
  providedIn: 'root'
})
export class EntregasService {
  private readonly apiUrl = 'http://localhost:3000/api/entregas';

  constructor(private http: HttpClient) {}

  obtenerMisEntregas(): Observable<{
    mensaje: string;
    total: number;
    entregas: Entrega[];
  }> {
    return this.http.get<{
      mensaje: string;
      total: number;
      entregas: Entrega[];
    }>(`${this.apiUrl}/mis-entregas`);
  }

  completarEntrega(id: number): Observable<any> {
    return this.http.put(`${this.apiUrl}/${id}/completar`, {});
  }
}
