using System.ComponentModel.DataAnnotations;
using System.Security.Claims;
using Hospital.Infrastructure;
using Microsoft.AspNetCore.Identity;
using Microsoft.EntityFrameworkCore;

namespace Hospital.Api.Endpoints;

public record LoginRequest([Required] string Email, [Required] string Password);

public record MeResponse(string Email, string Role, string? HospitalName);

public static class AuthEndpoints
{
    public static void MapAuthEndpoints(this IEndpointRouteBuilder app)
    {
        var group = app.MapGroup("/auth").WithTags("Auth");

        group.MapPost("/login", async (LoginRequest request, SignInManager<AppUser> signIn) =>
        {
            // On success the bearer handler writes the token response itself.
            signIn.AuthenticationScheme = IdentityConstants.BearerScheme;
            var result = await signIn.PasswordSignInAsync(
                request.Email.Trim(), request.Password, isPersistent: false, lockoutOnFailure: true);
            return result.Succeeded ? Results.Empty : Results.Unauthorized();
        }).AllowAnonymous();

        group.MapGet("/me", async (ClaimsPrincipal principal, UserManager<AppUser> users,
            HospitalDbContext db, CancellationToken ct) =>
        {
            var user = await users.GetUserAsync(principal);
            if (user is null) return Results.Unauthorized();

            var hospitalName = await db.Hospitals
                .Where(h => h.Id == user.HospitalId)
                .Select(h => h.Name)
                .SingleOrDefaultAsync(ct);
            var role = (await users.GetRolesAsync(user)).Single();
            return Results.Ok(new MeResponse(user.Email!, role, hospitalName));
        });
    }
}
