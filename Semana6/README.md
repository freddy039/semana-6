# Tarea Semana 6
Requisitos: .NET 8 SDK, Node.js 22 y VS Code. Abrir Semana6.

Terminal 1 (PowerShell):
```powershell
cd servidor
dotnet dev-certs https --trust
$env:LOGIN_USUARIO='admin'
$env:LOGIN_CLAVE='Clave123'
dotnet run --urls https://localhost:7043
```
Terminal 2 (desde Semana6):
```powershell
cd interfaz
npm.cmd install
npm.cmd start
```
Abrir https://localhost:4200 y aceptar el certificado local de desarrollo si aparece. Usuario: admin, clave: Clave123 

Pruebas: entrar con clave incorrecta, entrar correctamente, abrir /inicio sin sesión, cerrar sesión, esperar 15 minutos para comprobar expiración. En DevTools comprobar localStorage (solo nombre) y cookie HttpOnly/Secure/SameSite. Cinco intentos por minuto. pruebas.http contiene solicitudes de ejemplo; para login/logout copiar el token de /api/token y conservar cookies en el cliente HTTP. Obtener un token nuevo después de iniciar sesión. Grabar una demostración real antes de entregar. No se incluye video ni evidencia de ejecución.
