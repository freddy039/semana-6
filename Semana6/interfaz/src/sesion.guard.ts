import { inject } from '@angular/core';
import { CanActivateFn, Router } from '@angular/router';
import { SesionService } from './sesion.service';
export const proteger: CanActivateFn = async () => 
    { const s=inject(SesionService), r=inject(Router); return await s.validar() || r.createUrlTree(['/']); };
