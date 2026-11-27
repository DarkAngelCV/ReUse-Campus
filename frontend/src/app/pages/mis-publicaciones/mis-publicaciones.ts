import { Component, OnInit, ChangeDetectorRef } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { Router, RouterLink } from '@angular/router';
import { HttpErrorResponse } from '@angular/common/http';

import { AuthService } from '../../core/services/auth.service';
import {
  Publicacion,
  PublicacionesService
} from '../../core/services/publicaciones.service';
import {
  SolicitudRecibida,
  SolicitudesService
} from '../../core/services/solicitudes.service';

@Component({
  selector: 'app-mis-publicaciones',
  standalone: true,
  imports: [CommonModule, FormsModule, RouterLink],
  templateUrl: './mis-publicaciones.html',
  styleUrl: './mis-publicaciones.css'
})
export class MisPublicaciones implements OnInit {
  publicaciones: Publicacion[] = [];

  cargando = true;
  guardando = false;
  error = '';
  mensaje = '';
  nombreUsuario = '';

  editandoId: number | null = null;

  formulario = {
    titulo: '',
    descripcion: '',
    categoria: '',
    modalidad: 'DONACIÓN' as 'DONACIÓN' | 'INTERCAMBIO'
  };

  solicitudesPorPublicacion: Record<number, SolicitudRecibida[]> = {};
  publicacionesExpandidas: number[] = [];
  cargandoSolicitudes: number[] = [];
  procesandoSolicitud: number | null = null;

  constructor(
    private publicacionesService: PublicacionesService,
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
    this.cargarPublicaciones();
  }

  cargarPublicaciones(): void {
    this.cargando = true;
    this.error = '';

    this.publicacionesService.obtenerMisPublicaciones().subscribe({
      next: (respuesta) => {
        this.publicaciones = respuesta.publicaciones;
        this.cargando = false;
        this.cdr.markForCheck();
      },
      error: (error: HttpErrorResponse) => {
        this.cargando = false;
        this.error =
          error.error?.mensaje || 'No fue posible cargar tus publicaciones.';
        this.cdr.markForCheck();
      }
    });
  }

  guardarPublicacion(): void {
    if (
      !this.formulario.titulo.trim() ||
      !this.formulario.descripcion.trim() ||
      !this.formulario.categoria.trim()
    ) {
      this.error = 'Completa todos los campos antes de continuar.';
      return;
    }

    this.guardando = true;
    this.error = '';
    this.mensaje = '';

    const datos = {
      titulo: this.formulario.titulo.trim(),
      descripcion: this.formulario.descripcion.trim(),
      categoria: this.formulario.categoria.trim(),
      modalidad: this.formulario.modalidad
    };

    const operacion = this.editandoId
      ? this.publicacionesService.editarPublicacion(this.editandoId, datos)
      : this.publicacionesService.crearPublicacion(datos);

    operacion.subscribe({
      next: (respuesta) => {
        this.mensaje =
          respuesta.mensaje || 'Publicación guardada correctamente.';
        this.guardando = false;
        this.limpiarFormulario();
        this.cargarPublicaciones();
        this.cdr.markForCheck();
      },
      error: (error: HttpErrorResponse) => {
        this.guardando = false;
        this.error =
          error.error?.mensaje || 'No fue posible guardar la publicación.';
        this.cdr.markForCheck();
      }
    });
  }

  editarPublicacion(publicacion: Publicacion): void {
    if (publicacion.estado !== 'DISPONIBLE') {
      return;
    }

    this.editandoId = publicacion.id;
    this.formulario = {
      titulo: publicacion.titulo,
      descripcion: publicacion.descripcion,
      categoria: publicacion.categoria,
      modalidad: publicacion.modalidad
    };

    this.error = '';
    this.mensaje = '';
    window.scrollTo({ top: 0, behavior: 'smooth' });
  }

  cancelarPublicacion(publicacion: Publicacion): void {
    if (publicacion.estado !== 'DISPONIBLE') {
      return;
    }

    const confirmar = window.confirm(
      `¿Deseas cancelar la publicación "${publicacion.titulo}"?`
    );

    if (!confirmar) {
      return;
    }

    this.error = '';
    this.mensaje = '';

    this.publicacionesService.cancelarPublicacion(publicacion.id).subscribe({
      next: (respuesta) => {
        this.mensaje =
          respuesta.mensaje || 'Publicación cancelada correctamente.';
        this.cargarPublicaciones();
      },
      error: (error: HttpErrorResponse) => {
        this.error =
          error.error?.mensaje || 'No fue posible cancelar la publicación.';
        this.cdr.markForCheck();
      }
    });
  }

  limpiarFormulario(): void {
    this.editandoId = null;
    this.formulario = {
      titulo: '',
      descripcion: '',
      categoria: '',
      modalidad: 'DONACIÓN'
    };
  }

  alternarSolicitudes(publicacion: Publicacion): void {
    const id = publicacion.id;

    if (this.publicacionesExpandidas.includes(id)) {
      this.publicacionesExpandidas =
        this.publicacionesExpandidas.filter((item) => item !== id);
      return;
    }

    this.publicacionesExpandidas.push(id);

    if (this.solicitudesPorPublicacion[id]) {
      return;
    }

    this.cargandoSolicitudes.push(id);

    this.solicitudesService.obtenerSolicitudesPorPublicacion(id).subscribe({
      next: (respuesta) => {
        this.solicitudesPorPublicacion[id] = respuesta.solicitudes;
        this.quitarCargaSolicitudes(id);
        this.cdr.markForCheck();
      },
      error: (error: HttpErrorResponse) => {
        this.error =
          error.error?.mensaje || 'No fue posible cargar las solicitudes.';
        this.quitarCargaSolicitudes(id);
        this.publicacionesExpandidas =
          this.publicacionesExpandidas.filter((item) => item !== id);
        this.cdr.markForCheck();
      }
    });
  }

  quitarCargaSolicitudes(id: number): void {
    this.cargandoSolicitudes =
      this.cargandoSolicitudes.filter((item) => item !== id);
  }

  procesarSolicitud(
    solicitud: SolicitudRecibida,
    accion: 'aceptar' | 'rechazar'
  ): void {
    const confirmar = window.confirm(
      accion === 'aceptar'
        ? '¿Deseas aceptar esta solicitud? La publicación quedará reservada y las demás solicitudes pendientes serán rechazadas.'
        : '¿Deseas rechazar esta solicitud?'
    );

    if (!confirmar) {
      return;
    }

    this.procesandoSolicitud = solicitud.id;
    this.error = '';
    this.mensaje = '';

    const operacion =
      accion === 'aceptar'
        ? this.solicitudesService.aceptarSolicitud(solicitud.id)
        : this.solicitudesService.rechazarSolicitud(solicitud.id);

    operacion.subscribe({
      next: (respuesta) => {
        this.mensaje =
          respuesta.mensaje ||
          (accion === 'aceptar'
            ? 'Solicitud aceptada correctamente.'
            : 'Solicitud rechazada correctamente.');

        this.procesandoSolicitud = null;
        this.solicitudesPorPublicacion = {};
        this.publicacionesExpandidas = [];
        this.cargarPublicaciones();
        this.cdr.markForCheck();
      },
      error: (error: HttpErrorResponse) => {
        this.procesandoSolicitud = null;
        this.error =
          error.error?.mensaje || 'No fue posible procesar la solicitud.';
        this.cdr.markForCheck();
      }
    });
  }

  obtenerClaseEstado(estado: string): string {
    switch (estado) {
      case 'DISPONIBLE':
        return 'available';
      case 'RESERVADA':
        return 'reserved';
      case 'ENTREGADA':
        return 'delivered';
      case 'CANCELADA':
        return 'cancelled';
      case 'PENDIENTE':
        return 'pending';
      case 'ACEPTADA':
        return 'accepted';
      case 'RECHAZADA':
        return 'rejected';
      default:
        return '';
    }
  }

  cerrarSesion(): void {
    this.authService.cerrarSesion();
    this.router.navigate(['/login']);
  }
}
