import { CommonModule } from '@angular/common';
import { Component } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { ZXingScannerModule } from '@zxing/ngx-scanner';

interface Producto {
  nombre: string;
  cantidad: number;
  lote: string;
  correoDestino?: string; // 👈 Nuevo campo
}

interface Notificacion {
  mensaje: string;
  tipo: 'exito' | 'error' | 'info';
}

@Component({
  selector: 'app-home',
  imports: [CommonModule, FormsModule, ZXingScannerModule],
  templateUrl: './home.html',
  styleUrl: './home.css'
})
export class Home {
  productos: Producto[] = [];
  nuevoProducto: Producto = { nombre: '', cantidad: 0, lote: '', correoDestino: '' };
  notificaciones: Notificacion[] = [];
  mostrarScanner = false;

  private mostrarNotificacion(mensaje: string, tipo: 'exito' | 'error' | 'info') {
    const notif: Notificacion = { mensaje, tipo };
    this.notificaciones.push(notif);
    setTimeout(() => {
      this.notificaciones = this.notificaciones.filter(n => n !== notif);
    }, 3000);
  }

  escanearQR(resultado: string) {
    try {
      // Formato esperado: "NOMBRE|LOTE|CANTIDAD"
      const [nombre, lote, cantidad] = resultado.split('|');
      this.nuevoProducto.nombre = nombre || '';
      this.nuevoProducto.lote = lote || '';
      this.nuevoProducto.cantidad = cantidad ? parseInt(cantidad, 10) : 0;

      this.mostrarNotificacion("📷 QR leído correctamente", "exito");
      this.mostrarScanner = false;
    } catch {
      this.mostrarNotificacion("❌ Formato de QR inválido", "error");
    }
  }

  agregarProducto() {
    if (this.nuevoProducto.nombre && this.nuevoProducto.cantidad > 0 && this.nuevoProducto.lote && this.nuevoProducto.correoDestino) {
      const productoExistente = this.productos.find(
        p => p.nombre.toLowerCase() === this.nuevoProducto.nombre.toLowerCase() &&
             p.lote.toLowerCase() === this.nuevoProducto.lote.toLowerCase()
      );

      if (productoExistente) {
        productoExistente.cantidad += this.nuevoProducto.cantidad;
        this.mostrarNotificacion("🔄 Producto actualizado correctamente", "info");
      } else {
        const productoAgregado = { ...this.nuevoProducto };
        this.productos.push(productoAgregado);

        fetch("http://localhost:3000/enviar-correo", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify(productoAgregado)
        })
        .then(res => res.json())
        .then(data => {
          this.mostrarNotificacion(data.mensaje || "✅ Producto agregado y enviado con éxito", "exito");
        })
        .catch(err => {
          console.error("Error enviando correo:", err);
          this.mostrarNotificacion("❌ Error enviando producto al servidor", "error");
        });
      }

      this.nuevoProducto = { nombre: '', cantidad: 0, lote: '', correoDestino: '' };
    } else {
      this.mostrarNotificacion("⚠️ Por favor complete todos los campos", "error");
    }
  }

  eliminarProducto(index: number) {
    this.productos.splice(index, 1);
    this.mostrarNotificacion("🗑 Producto eliminado", "info");
  }
}
