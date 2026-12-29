using System.ComponentModel.DataAnnotations;
using Hospital.Api.Auth;
using Hospital.Domain;
using Hospital.Infrastructure;
using Microsoft.AspNetCore.Identity;
using Microsoft.EntityFrameworkCore;

namespace Hospital.Api.Endpoints;

public record CreateHospitalRequest(
    [Required, MaxLength(200)] string Name,
    [Required, EmailAddress] string AdminEmail,
    [Required] string AdminPassword);

public record CreateAdminRequest([Required, EmailAddress] string Email, [Required] string Password);

public record HospitalResponse(Guid Id, string Name);

public static class HospitalEndpoints
{
    public static void MapHospitalEndpoints(this IEndpointRouteBuilder app)
    {
        var group = app.MapGroup("/hospitals").WithTags("Hospitals")
            .RequireAuthorization(policy => policy.RequireRole(Roles.PlatformOwner));

        group.MapGet("/", async (HospitalDbContext db, CancellationToken ct) =>
            await db.Hospitals
                .OrderBy(h => h.Name)
                .Select(h => new HospitalResponse(h.Id, h.Name))
                .ToListAsync(ct));

        // A hospital and its first admin are saved together, or not at all.
        group.MapPost("/", async (CreateHospitalRequest request, HospitalDbContext db,
            UserManager<AppUser> users, CancellationToken ct) =>
        {
            await using var transaction = await db.Database.BeginTransactionAsync(ct);

            var hospital = new HospitalOrganization { Name = request.Name.Trim() };
            db.Hospitals.Add(hospital);
            await db.SaveChangesAsync(ct);

            var result = await users.CreateUserAsync(
                request.AdminEmail, request.AdminPassword, Roles.Admin, hospital.Id);
            if (!result.Succeeded) return Results.ValidationProblem(result.ToProblem());

            await transaction.CommitAsync(ct);
            return Results.Created($"/hospitals/{hospital.Id}", new HospitalResponse(hospital.Id, hospital.Name));
        });

        // For a hospital that has no admin yet, or needs another one.
        group.MapPost("/{hospitalId:guid}/admins", async (Guid hospitalId, CreateAdminRequest request,
            HospitalDbContext db, UserManager<AppUser> users, CancellationToken ct) =>
        {
            var hospital = await db.Hospitals.SingleOrDefaultAsync(h => h.Id == hospitalId, ct);
            if (hospital is null) return Results.NotFound();

            var result = await users.CreateUserAsync(request.Email, request.Password, Roles.Admin, hospitalId);
            return result.Succeeded
                ? Results.Ok(new HospitalResponse(hospital.Id, hospital.Name))
                : Results.ValidationProblem(result.ToProblem());
        });
    }
}
