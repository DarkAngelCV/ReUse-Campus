import { Component } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { Router, RouterLink } from '@angular/router';
import { HttpErrorResponse } from '@angular/common/http';
import { AuthService } from '../../core/services/auth.service';

@Component({
  selector: 'app-registro',
  standalone: true,
  imports: [FormsModule, RouterLink],
  templateUrl: './registro.html',
  styleUrl: './registro.css'
})
export class Registro {
  nombre = '';
  correo = '';
  password = '';
  confirmarPassword = '';
  cargando = false;
  error = '';
  exito = '';

  constructor(
    private authService: AuthService,
    private router: Router
  ) {}

  registrar(): void {
    this.error = '';
    this.exito = '';

    if (!this.nombre.trim() || !this.correo.trim() || !this.password) {
      this.error = 'Completa todos los campos.';
      return;
    }

    if (this.nombre.trim().length < 3) {
      this.error = 'El nombre debe tener al menos 3 caracteres.';
      return;
    }

    if (this.password.length < 6) {
      this.error = 'La contraseña debe tener al menos 6 caracteres.';
      return;
    }

    if (this.password !== this.confirmarPassword) {
      this.error = 'Las contraseñas no coinciden.';
      return;
    }

    this.cargando = true;

    this.authService.registrar({
      nombre: this.nombre.trim(),
      correo: this.correo.trim(),
      password: this.password
    }).subscribe({
      next: (respuesta) => {
        this.cargando = false;
        this.exito = respuesta.mensaje;
        this.nombre = '';
        this.correo = '';
        this.password = '';
        this.confirmarPassword = '';
      },
      error: (error: HttpErrorResponse) => {
        this.cargando = false;
        this.error = error.error?.mensaje ||
          'No fue posible conectar con el servidor.';
      }
    });
  }
}
