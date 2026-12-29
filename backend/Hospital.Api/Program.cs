using Hospital.Api;
using Hospital.Api.Auth;
using Hospital.Api.Endpoints;
using Hospital.Infrastructure;
using Microsoft.EntityFrameworkCore;

var builder = WebApplication.CreateBuilder(args);

// Add services to the container.
// Learn more about configuring OpenAPI at https://aka.ms/aspnet/openapi
builder.Services.AddOpenApi();
builder.Services.AddValidation();
builder.Services.AddDbContext<HospitalDbContext>(options =>
    options.UseNpgsql(builder.Configuration.GetConnectionString("HospitalDb")));
builder.Services.AddAppAuth();

var app = builder.Build();

// Configure the HTTP request pipeline.
if (app.Environment.IsDevelopment())
{
    app.MapOpenApi().AllowAnonymous();
}

app.UseHttpsRedirection();

app.UseAuthentication();
app.UseAuthorization();

app.MapAuthEndpoints();
app.MapHospitalEndpoints();
app.MapUserEndpoints();
app.MapPatientEndpoints();

await app.SeedAuthAsync();

if (args.Contains("--seed-demo"))
{
    await app.SeedDemoAsync();
    return;
}

app.Run();
