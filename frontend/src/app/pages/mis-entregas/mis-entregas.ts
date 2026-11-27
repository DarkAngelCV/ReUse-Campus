import { Component, OnInit, ChangeDetectorRef } from '@angular/core';
import { CommonModule } from '@angular/common';
import { Router, RouterLink } from '@angular/router';
import { HttpErrorResponse } from '@angular/common/http';

import { AuthService } from '../../core/services/auth.service';
import {
  Entrega,
  EntregasService
} from '../../core/services/entregas.service';

@Component({
  selector: 'app-mis-entregas',
  standalone: true,
  imports: [CommonModule, RouterLink],
  templateUrl: './mis-entregas.html',
  styleUrl: './mis-entregas.css'
})
export class MisEntregas implements OnInit {
  entregas: Entrega[] = [];
  cargando = true;
  error = '';
  mensaje = '';
  procesandoId: number | null = null;
  nombreUsuario = '';
  usuarioId = 0;

  constructor(
    private entregasService: EntregasService,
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
    this.usuarioId = Number(usuario.id);

    this.cargarEntregas();
  }

  cargarEntregas(): void {
    this.cargando = true;
    this.error = '';

    this.entregasService.obtenerMisEntregas().subscribe({
      next: (respuesta) => {
        this.entregas = respuesta.entregas;
        this.cargando = false;
        this.cdr.markForCheck();
      },
      error: (error: HttpErrorResponse) => {
        this.cargando = false;
        this.error =
          error.error?.mensaje ||
          'No fue posible cargar el historial de entregas.';
        this.cdr.markForCheck();
      }
    });
  }

  completarEntrega(entrega: Entrega): void {
    const confirmar = window.confirm(
      `¿Confirmas que se realizó la entrega de "${entrega.publicacion}"?`
    );

    if (!confirmar) {
      return;
    }

    this.procesandoId = entrega.id;
    this.mensaje = '';
    this.error = '';

    this.entregasService.completarEntrega(entrega.id).subscribe({
      next: (respuesta) => {
        this.mensaje =
          respuesta.mensaje || 'Entrega completada correctamente.';

        this.procesandoId = null;
        this.cargarEntregas();
        this.cdr.markForCheck();
      },
      error: (error: HttpErrorResponse) => {
        this.procesandoId = null;
        this.error =
          error.error?.mensaje || 'No fue posible completar la entrega.';
        this.cdr.markForCheck();
      }
    });
  }

  esPropietario(entrega: Entrega): boolean {
    return entrega.propietarioId === this.usuarioId;
  }

  cerrarSesion(): void {
    this.authService.cerrarSesion();
    this.router.navigate(['/login']);
  }
}
