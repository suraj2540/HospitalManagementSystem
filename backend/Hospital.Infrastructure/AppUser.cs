using Microsoft.AspNetCore.Identity;

namespace Hospital.Infrastructure;

public class AppUser : IdentityUser<Guid>
{
    // Null only for the platform owner.
    public Guid? HospitalId { get; set; }
}

public static class Roles
{
    public const string PlatformOwner = nameof(PlatformOwner);
    public const string Admin = nameof(Admin);
    public const string Doctor = nameof(Doctor);
    public const string Receptionist = nameof(Receptionist);

    public static readonly string[] All = [PlatformOwner, Admin, Doctor, Receptionist];
    public static readonly string[] Staff = [Admin, Doctor, Receptionist];
}
