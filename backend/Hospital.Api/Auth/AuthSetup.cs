using System.Security.Claims;
using Hospital.Infrastructure;
using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Identity;
using Microsoft.Extensions.Options;

namespace Hospital.Api.Auth;

public static class AuthSetup
{
    private const string HospitalClaim = "hospital_id";

    public static void AddAppAuth(this IServiceCollection services)
    {
        services.AddAuthentication(IdentityConstants.BearerScheme)
            .AddBearerToken(IdentityConstants.BearerScheme, options =>
                options.BearerTokenExpiration = TimeSpan.FromHours(8));

        services.AddIdentityCore<AppUser>(options =>
            {
                options.User.RequireUniqueEmail = true;
                options.Password.RequiredLength = 8;
            })
            .AddRoles<IdentityRole<Guid>>()
            .AddEntityFrameworkStores<HospitalDbContext>()
            .AddSignInManager()
            .AddClaimsPrincipalFactory<HospitalClaimsFactory>();

        // Every endpoint needs a signed-in user unless it says otherwise.
        services.AddAuthorizationBuilder()
            .SetFallbackPolicy(new AuthorizationPolicyBuilder().RequireAuthenticatedUser().Build());
    }

    // The hospital always comes from the signed token, never from the request.
    public static Guid HospitalId(this ClaimsPrincipal user) =>
        Guid.Parse(user.FindFirstValue(HospitalClaim)
            ?? throw new InvalidOperationException("The user has no hospital."));

    // Creates the roles, and the platform owner if one is configured and none exists.
    public static async Task SeedAuthAsync(this WebApplication app)
    {
        using var scope = app.Services.CreateScope();
        var roles = scope.ServiceProvider.GetRequiredService<RoleManager<IdentityRole<Guid>>>();
        var users = scope.ServiceProvider.GetRequiredService<UserManager<AppUser>>();

        foreach (var role in Roles.All)
            if (!await roles.RoleExistsAsync(role))
                await roles.CreateAsync(new IdentityRole<Guid>(role));

        if ((await users.GetUsersInRoleAsync(Roles.PlatformOwner)).Count > 0) return;

        var email = app.Configuration["PlatformOwner:Email"];
        var password = app.Configuration["PlatformOwner:Password"];
        if (string.IsNullOrWhiteSpace(email) || string.IsNullOrEmpty(password))
        {
            app.Logger.LogWarning("No platform owner exists. Set PlatformOwner:Email and PlatformOwner:Password in user secrets.");
            return;
        }

        var result = await users.CreateUserAsync(email, password, Roles.PlatformOwner, hospitalId: null);
        if (!result.Succeeded)
            throw new InvalidOperationException("Could not create the platform owner: "
                + string.Join(" ", result.Errors.Select(e => e.Description)));
    }

    public static async Task<IdentityResult> CreateUserAsync(
        this UserManager<AppUser> users, string email, string password, string role, Guid? hospitalId)
    {
        var user = new AppUser { UserName = email.Trim(), Email = email.Trim(), HospitalId = hospitalId };
        var result = await users.CreateAsync(user, password);
        if (!result.Succeeded) return result;

        result = await users.AddToRoleAsync(user, role);
        if (!result.Succeeded) await users.DeleteAsync(user);
        return result;
    }

    // Email and user name are the same, so report a duplicate only once.
    public static Dictionary<string, string[]> ToProblem(this IdentityResult result) => new()
    {
        ["User"] = result.Errors.Where(e => e.Code != "DuplicateUserName").Select(e => e.Description).ToArray()
    };

    private class HospitalClaimsFactory(
        UserManager<AppUser> users, RoleManager<IdentityRole<Guid>> roles, IOptions<IdentityOptions> options)
        : UserClaimsPrincipalFactory<AppUser, IdentityRole<Guid>>(users, roles, options)
    {
        protected override async Task<ClaimsIdentity> GenerateClaimsAsync(AppUser user)
        {
            var identity = await base.GenerateClaimsAsync(user);
            if (user.HospitalId is { } hospitalId)
                identity.AddClaim(new Claim(HospitalClaim, hospitalId.ToString()));
            return identity;
        }
    }
}
