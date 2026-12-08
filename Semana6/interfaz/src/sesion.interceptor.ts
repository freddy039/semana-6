import { HttpInterceptorFn } from '@angular/common/http';
export const credenciales: HttpInterceptorFn = (req,next) => next(req.clone({withCredentials:true}));
