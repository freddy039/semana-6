import { Injectable, inject } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { firstValueFrom } from 'rxjs';
@Injectable({providedIn:'root'})
export class SesionService {
  private http = inject(HttpClient);
  async enviar(ruta:string, datos:object) {
    const {token} = await firstValueFrom(this.http.get<{token:string}>('/api/token'));
    return firstValueFrom(this.http.post<{nombre:string}>('/api/'+ruta, datos,{headers:{'X-XSRF-TOKEN':token}}));
  }
  async entrar(nombre:string, clave:string) {
    const r = await this.enviar('login',{nombre,clave}); localStorage.setItem('nombre',r.nombre);
  }
  async validar() {
    try { const r = await firstValueFrom(this.http.get<{nombre:string}>('/api/sesion')); 
    localStorage.setItem('nombre',r.nombre); return true; }
    catch { localStorage.removeItem('nombre'); return false; }
  }
  async salir() { await this.enviar('logout',{}); localStorage.removeItem('nombre'); }
}
