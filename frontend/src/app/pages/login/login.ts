import { Component } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { Router, RouterLink } from '@angular/router';
import { HttpErrorResponse } from '@angular/common/http';
import { AuthService } from '../../core/services/auth.service';

@Component({
  selector: 'app-login',
  standalone: true,
  imports: [FormsModule, RouterLink],
  templateUrl: './login.html',
  styleUrl: './login.css'
})
export class Login {
  correo = '';
  password = '';
  cargando = false;
  error = '';

  constructor(
    private authService: AuthService,
    private router: Router
  ) {}

  iniciarSesion(): void {
    this.error = '';

    if (!this.correo.trim() || !this.password) {
      this.error = 'Completa todos los campos.';
      return;
    }

    this.cargando = true;

    this.authService.iniciarSesion({
      correo: this.correo.trim(),
      password: this.password
    }).subscribe({
      next: () => {
        this.cargando = false;
        this.router.navigate(['/catalogo']);
      },
      error: (error: HttpErrorResponse) => {
        this.cargando = false;
        this.error = error.error?.mensaje ||
          'No fue posible conectar con el servidor.';
      }
    });
  }
}
