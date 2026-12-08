import { Component, inject, OnDestroy } 
from '@angular/core';
import { bootstrapApplication } 
from '@angular/platform-browser';
import { provideHttpClient, withInterceptors } 
from '@angular/common/http';
import { Router, RouterOutlet, provideRouter 
} 
from '@angular/router';
import { FormBuilder, ReactiveFormsModule, Validators } from '@angular/forms';
import { SesionService } from './sesion.service';
import { proteger } from './sesion.guard';
import { credenciales } from './sesion.interceptor';
@Component({standalone:true, imports:[ReactiveFormsModule], template:`<h2>Inicio de sesión</h2><form [formGroup]="form" (ngSubmit)="entrar()"><label for="nombre">Usuario</label><input id="nombre" formControlName="nombre" autocomplete="username"><label for="clave">Contraseña</label><input id="clave" type="password" formControlName="clave" autocomplete="current-password"><button [disabled]="form.invalid || ocupado">Iniciar sesión</button></form><p role="alert">{{mensaje}}</p>`})
class Login {
  s=inject(SesionService); r=inject(Router); 
  form=inject(FormBuilder).nonNullable.group({nombre:['',Validators.required],clave:['',Validators.required]}); 
  mensaje=''; ocupado=false;
  async entrar(){ if(this.form.invalid || this.ocupado)return; this.ocupado=true; 
    try {const {nombre,clave}=this.form.getRawValue(); 
    await this.s.entrar(nombre,clave); 
    await this.r.navigate(['/inicio']);
  } 
    catch(e:any){this.mensaje=e.status===401?'Credenciales incorrectas':e.status===429?'Demasiados intentos. Espere un minuto.':'No se pudo iniciar sesión';} 
    finally{this.ocupado=false;} }
}
@Component({standalone:true,template:`<h2>Bienvenido, {{nombre}}</h2><p>Sesión iniciada correctamente.</p><button (click)="salir()">Cerrar sesión</button><p role="alert">{{mensaje}}</p>`})
class Inicio implements OnDestroy {
  s=inject(SesionService); r=inject(Router); 
  nombre=localStorage.getItem('nombre'); mensaje=''; 
  reloj=setInterval(async()=>{if(!await this.s.validar()) this.r.navigate(['/']);},10000);
  ngOnDestroy(){clearInterval(this.reloj);}
  async salir(){try{await this.s.salir(); 
    await this.r.navigate(['/']);}
    catch{if(!await this.s.validar()) 
      this.r.navigate(['/']); else 
        this.mensaje='No se pudo cerrar sesión. Intente nuevamente.';}}
}
@Component({selector:'app-root',standalone:true,imports:[RouterOutlet],template:`<main><h1>Tarea Semana 6</h1><router-outlet></router-outlet></main>`})
class App {}
bootstrapApplication(App,{providers:[provideHttpClient(withInterceptors([credenciales])),provideRouter([{path:'',component:Login},{path:'inicio',component:Inicio,canActivate:[proteger]},{path:'**',redirectTo:''}])]});
