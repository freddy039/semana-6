using Microsoft.AspNetCore.Authentication;
using Microsoft.AspNetCore.Authentication.Cookies;
using Microsoft.AspNetCore.Antiforgery;
using System.Security.Claims;
using System.Threading.RateLimiting;
var builder = WebApplication.CreateBuilder(args);
builder.Services.AddSingleton<Usuarios>();
builder.Services.AddAntiforgery(o => { o.HeaderName = "X-XSRF-TOKEN"; o.Cookie.SecurePolicy = CookieSecurePolicy.Always; });
builder.Services.AddAuthentication(CookieAuthenticationDefaults.AuthenticationScheme).AddCookie(o => {
    o.Cookie.Name = "Semana6.Sesion"; o.Cookie.HttpOnly = true; o.Cookie.SecurePolicy = CookieSecurePolicy.Always; o.Cookie.SameSite = SameSiteMode.Strict;
    o.ExpireTimeSpan = TimeSpan.FromMinutes(15); o.SlidingExpiration = false;
    o.Events.OnRedirectToLogin = c => { c.Response.StatusCode = 401; return Task.CompletedTask; };
    o.Events.OnRedirectToAccessDenied = c => { c.Response.StatusCode = 403; return Task.CompletedTask; };
});
builder.Services.AddAuthorization();
builder.Services.AddRateLimiter(o => { o.RejectionStatusCode = 429; o.AddPolicy("login", c => RateLimitPartition.GetFixedWindowLimiter(c.Connection.RemoteIpAddress?.ToString() ?? "local", _ => new FixedWindowRateLimiterOptions { PermitLimit = 5, Window = TimeSpan.FromMinutes(1) })); });
var app = builder.Build();
app.UseAuthentication(); app.UseAuthorization(); app.UseRateLimiter();
app.MapGet("/api/token", (HttpContext c, IAntiforgery a) => Results.Ok(new { token = a.GetAndStoreTokens(c).RequestToken }));
app.MapPost("/api/login", async (Acceso datos, HttpContext c, Usuarios usuarios, IAntiforgery a) => {
    if (!await a.IsRequestValidAsync(c)) return Results.StatusCode(403);
    if (string.IsNullOrWhiteSpace(datos.Nombre) || string.IsNullOrWhiteSpace(datos.Clave)) return Results.BadRequest();
    if (!usuarios.Validar(datos)) return Results.Unauthorized();
    await c.SignInAsync(new ClaimsPrincipal(new ClaimsIdentity(new[] { new Claim(ClaimTypes.Name, datos.Nombre) }, CookieAuthenticationDefaults.AuthenticationScheme)));
    return Results.Ok(new { nombre = datos.Nombre });
}).RequireRateLimiting("login");
app.MapGet("/api/sesion", (HttpContext c) => Results.Ok(new { nombre = c.User.Identity!.Name })).RequireAuthorization();
app.MapPost("/api/logout", async (HttpContext c, IAntiforgery a) => {
    if (!await a.IsRequestValidAsync(c)) return Results.StatusCode(403);
    await c.SignOutAsync(); return Results.Ok();
}).RequireAuthorization();
app.Run();
record Acceso(string Nombre, string Clave);
class Usuarios(IConfiguration config) {
    public bool Validar(Acceso a) => !string.IsNullOrEmpty(config["LOGIN_CLAVE"]) && a.Nombre == config["LOGIN_USUARIO"] && a.Clave == config["LOGIN_CLAVE"];
}
