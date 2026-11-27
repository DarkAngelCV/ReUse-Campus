import { Component, OnInit, ChangeDetectorRef } from '@angular/core';
import { CommonModule } from '@angular/common';
import { Router, RouterLink } from '@angular/router';
import { HttpErrorResponse } from '@angular/common/http';

import { AuthService } from '../../core/services/auth.service';
import {
  Solicitud,
  SolicitudesService
} from '../../core/services/solicitudes.service';

@Component({
  selector: 'app-mis-solicitudes',
  standalone: true,
  imports: [CommonModule, RouterLink],
  templateUrl: './mis-solicitudes.html',
  styleUrl: './mis-solicitudes.css'
})
export class MisSolicitudes implements OnInit {
  solicitudes: Solicitud[] = [];
  cargando = true;
  error = '';
  mensaje = '';
  cancelandoId: number | null = null;
  nombreUsuario = '';

  constructor(
    private solicitudesService: SolicitudesService,
    private authService: AuthService,
    private router: Router,
    private cdr: ChangeDetectorRef
  ) {}

  ngOnInit(): void {
    const usuario = this.authService.obtenerUsuario();

    if (!usuario || !this.authService.estaAutenticado()) {
      this.router.navigate(['/login']);
      return;
    }

    this.nombreUsuario = usuario.nombre;
    this.cargarSolicitudes();
  }

  cargarSolicitudes(): void {
    this.cargando = true;
    this.error = '';

    this.solicitudesService.obtenerMisSolicitudes().subscribe({
      next: (respuesta) => {
        this.solicitudes = respuesta.solicitudes;
        this.cargando = false;
        this.cdr.markForCheck();
      },
      error: (error: HttpErrorResponse) => {
        this.cargando = false;
        this.error =
          error.error?.mensaje ||
          'No fue posible cargar tus solicitudes.';
        this.cdr.markForCheck();
      }
    });
  }

  cancelarSolicitud(solicitud: Solicitud): void {
    if (solicitud.estado !== 'PENDIENTE') {
      return;
    }

    const confirmar = window.confirm(
      `¿Deseas cancelar tu solicitud para "${solicitud.titulo}"?`
    );

    if (!confirmar) {
      return;
    }

    this.cancelandoId = solicitud.id;
    this.error = '';
    this.mensaje = '';

    this.solicitudesService.cancelarSolicitud(solicitud.id).subscribe({
      next: (respuesta) => {
        this.mensaje =
          respuesta.mensaje || 'Solicitud cancelada correctamente.';

        this.cancelandoId = null;
        this.cargarSolicitudes();
        this.cdr.markForCheck();
      },
      error: (error: HttpErrorResponse) => {
        this.cancelandoId = null;
        this.error =
          error.error?.mensaje ||
          'No fue posible cancelar la solicitud.';
        this.cdr.markForCheck();
      }
    });
  }

  obtenerClaseEstado(estado: string): string {
    switch (estado) {
      case 'PENDIENTE':
        return 'pending';
      case 'ACEPTADA':
        return 'accepted';
      case 'RECHAZADA':
        return 'rejected';
      case 'CANCELADA':
        return 'cancelled';
      default:
        return '';
    }
  }

  cerrarSesion(): void {
    this.authService.cerrarSesion();
    this.router.navigate(['/login']);
  }
}
