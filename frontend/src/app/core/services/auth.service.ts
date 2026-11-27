import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable, tap } from 'rxjs';

export interface UsuarioAuth {
  id: number;
  nombre: string;
  correo: string;
  rol: string;
}

export interface RegistroRequest {
  nombre: string;
  correo: string;
  password: string;
}

export interface LoginRequest {
  correo: string;
  password: string;
}

export interface LoginResponse {
  mensaje: string;
  token: string;
  usuario: UsuarioAuth;
}

@Injectable({
  providedIn: 'root'
})
export class AuthService {
  private readonly apiUrl = 'http://localhost:3000/api/usuarios';

  constructor(private http: HttpClient) {}

  registrar(datos: RegistroRequest): Observable<{
    mensaje: string;
    usuario: UsuarioAuth;
  }> {
    return this.http.post<{
      mensaje: string;
      usuario: UsuarioAuth;
    }>(`${this.apiUrl}/registro`, datos);
  }

  iniciarSesion(datos: LoginRequest): Observable<LoginResponse> {
    return this.http
      .post<LoginResponse>(`${this.apiUrl}/login`, datos)
      .pipe(
        tap((respuesta) => {
          localStorage.setItem('token', respuesta.token);
          localStorage.setItem(
            'usuario',
            JSON.stringify(respuesta.usuario)
          );
        })
      );
  }

  obtenerToken(): string | null {
    return localStorage.getItem('token');
  }

  obtenerUsuario(): UsuarioAuth | null {
    const usuario = localStorage.getItem('usuario');

    return usuario ? JSON.parse(usuario) as UsuarioAuth : null;
  }

  obtenerPerfil(): Observable<{
    mensaje: string;
    usuario: UsuarioAuth;
  }> {
    return this.http.get<{
      mensaje: string;
      usuario: UsuarioAuth;
    }>(`${this.apiUrl}/perfil`);
  }

  cerrarSesion(): void {
    localStorage.removeItem('token');
    localStorage.removeItem('usuario');
  }

  estaAutenticado(): boolean {
    return !!this.obtenerToken();
  }
}
