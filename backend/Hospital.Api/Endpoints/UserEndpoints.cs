using System.ComponentModel.DataAnnotations;
using System.Security.Claims;
using Hospital.Api.Auth;
using Hospital.Infrastructure;
using Microsoft.AspNetCore.Identity;
using Microsoft.EntityFrameworkCore;

namespace Hospital.Api.Endpoints;

public record CreateUserRequest(
    [Required, EmailAddress] string Email, [Required] string Password, [Required] string Role);

public record UserResponse(Guid Id, string Email, string Role);

public static class UserEndpoints
{
    public static void MapUserEndpoints(this IEndpointRouteBuilder app)
    {
        var group = app.MapGroup("/users").WithTags("Users")
            .RequireAuthorization(policy => policy.RequireRole(Roles.Admin));

        group.MapGet("/", async (ClaimsPrincipal user, HospitalDbContext db, CancellationToken ct) =>
        {
            var hospitalId = user.HospitalId();
            return await (
                from u in db.Users
                where u.HospitalId == hospitalId
                join ur in db.UserRoles on u.Id equals ur.UserId
                join r in db.Roles on ur.RoleId equals r.Id
                orderby u.Email
                select new UserResponse(u.Id, u.Email!, r.Name!)).ToListAsync(ct);
        });

        group.MapPost("/", async (CreateUserRequest request, ClaimsPrincipal user, UserManager<AppUser> users) =>
        {
            // Staff roles only, so an admin cannot create a platform owner.
            if (!Roles.Staff.Contains(request.Role))
                return Results.ValidationProblem(new Dictionary<string, string[]>
                {
                    [nameof(request.Role)] = ["Choose Admin, Doctor or Receptionist."]
                });

            var result = await users.CreateUserAsync(
                request.Email, request.Password, request.Role, user.HospitalId());
            return result.Succeeded ? Results.Created() : Results.ValidationProblem(result.ToProblem());
        });
    }
}
