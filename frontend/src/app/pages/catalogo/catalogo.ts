import {
  Component,
  OnInit,
  ChangeDetectorRef
} from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { Router, RouterLink } from '@angular/router';
import { HttpErrorResponse } from '@angular/common/http';

import { AuthService } from '../../core/services/auth.service';
import {
  Publicacion,
  PublicacionesService
} from '../../core/services/publicaciones.service';
import { SolicitudesService } from '../../core/services/solicitudes.service';

@Component({
  selector: 'app-catalogo',
  standalone: true,
  imports: [CommonModule, FormsModule, RouterLink],
  templateUrl: './catalogo.html',
  styleUrl: './catalogo.css'
})
export class Catalogo implements OnInit {
  publicaciones: Publicacion[] = [];
  solicitudesPendientes = new Set<number>();

  busqueda = '';
  categoriaSeleccionada = 'TODAS';

  cargando = true;
  cargandoSolicitudes = false;

  error = '';
  mensaje = '';

  usuarioId = 0;
  nombreUsuario = '';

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

    this.usuarioId = usuario.id;
    this.nombreUsuario = usuario.nombre;

    this.cargarPublicaciones();
    this.cargarMisSolicitudes();
  }

  cargarPublicaciones(): void {
    this.cargando = true;
    this.error = '';

    this.publicacionesService.obtenerPublicaciones().subscribe({
      next: (respuesta) => {
        this.publicaciones = respuesta.publicaciones;
        this.cargando = false;

        this.cdr.markForCheck();
      },
      error: (error: HttpErrorResponse) => {
        this.cargando = false;
        this.error =
          error.error?.mensaje ||
          'No fue posible cargar las publicaciones.';

        this.cdr.markForCheck();
      }
    });
  }

  cargarMisSolicitudes(): void {
    this.cargandoSolicitudes = true;

    this.solicitudesService.obtenerMisSolicitudes().subscribe({
      next: (respuesta) => {
        const pendientes = respuesta.solicitudes
          .filter((solicitud) => solicitud.estado === 'PENDIENTE')
          .map((solicitud) => solicitud.publicacionId);

        this.solicitudesPendientes = new Set(pendientes);
        this.cargandoSolicitudes = false;

        this.cdr.markForCheck();
      },
      error: (error: HttpErrorResponse) => {
        this.cargandoSolicitudes = false;
        this.error =
          error.error?.mensaje ||
          'No fue posible consultar tus solicitudes.';

        this.cdr.markForCheck();
      }
    });
  }

  get publicacionesFiltradas(): Publicacion[] {
    return this.publicaciones.filter((publicacion) => {
      const texto = this.busqueda.toLowerCase();

      const coincideBusqueda =
        publicacion.titulo.toLowerCase().includes(texto) ||
        publicacion.descripcion.toLowerCase().includes(texto) ||
        publicacion.categoria.toLowerCase().includes(texto) ||
        publicacion.propietario.toLowerCase().includes(texto);

      const coincideCategoria =
        this.categoriaSeleccionada === 'TODAS' ||
        publicacion.categoria === this.categoriaSeleccionada;

      return coincideBusqueda && coincideCategoria;
    });
  }

  get categorias(): string[] {
    return [
      ...new Set(this.publicaciones.map((p) => p.categoria))
    ];
  }

  get totalDisponibles(): number {
    return this.publicaciones.filter(
      (p) => p.estado === 'DISPONIBLE'
    ).length;
  }

  puedeSolicitar(publicacion: Publicacion): boolean {
    return (
      publicacion.estado === 'DISPONIBLE' &&
      publicacion.usuarioId !== this.usuarioId
    );
  }

  yaSolicito(publicacionId: number): boolean {
    return this.solicitudesPendientes.has(publicacionId);
  }

  solicitar(publicacion: Publicacion): void {
    if (this.yaSolicito(publicacion.id)) {
      this.mensaje =
        'Ya tienes una solicitud pendiente para esta publicación.';
      return;
    }

    const confirmar = window.confirm(
      `¿Deseas solicitar "${publicacion.titulo}"?`
    );

    if (!confirmar) {
      return;
    }

    this.mensaje = '';
    this.error = '';

    this.solicitudesService.crearSolicitud(publicacion.id).subscribe({
      next: (respuesta) => {
        this.solicitudesPendientes.add(publicacion.id);

        this.mensaje =
          respuesta.mensaje || 'Solicitud enviada correctamente.';

        this.cdr.markForCheck();
      },
      error: (error: HttpErrorResponse) => {
        this.error =
          error.error?.mensaje ||
          'No fue posible enviar la solicitud.';

        this.cargarMisSolicitudes();
        this.cdr.markForCheck();
      }
    });
  }

  cerrarSesion(): void {
    this.authService.cerrarSesion();
    this.router.navigate(['/login']);
  }
}
