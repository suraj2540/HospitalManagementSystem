using Hospital.Api.Auth;
using Hospital.Domain;
using Hospital.Infrastructure;
using Microsoft.AspNetCore.Identity;
using Microsoft.EntityFrameworkCore;

namespace Hospital.Api;

// Made-up data for local development: dotnet run -- --seed-demo
public static class DemoData
{
    public static async Task SeedDemoAsync(this WebApplication app)
    {
        if (!app.Environment.IsDevelopment())
            throw new InvalidOperationException("Demo data is for development only.");

        var password = app.Configuration["Demo:Password"]
            ?? throw new InvalidOperationException("Set Demo:Password in user secrets first.");

        using var scope = app.Services.CreateScope();
        var db = scope.ServiceProvider.GetRequiredService<HospitalDbContext>();
        var users = scope.ServiceProvider.GetRequiredService<UserManager<AppUser>>();

        (string Name, string Domain, string[] Patients)[] hospitals =
        [
            ("Demo City Hospital", "city.demo.example",
                ["Aarav Sharma", "Priya Patil", "Rohan Deshmukh", "Sneha Kulkarni", "Vikram Joshi", "Ananya Iyer"]),
            ("Demo Care Clinic", "care.demo.example",
                ["Meera Nair", "Arjun Mehta", "Kavya Reddy", "Imran Shaikh"])
        ];

        foreach (var (name, domain, patients) in hospitals)
        {
            // Safe to run again: an existing demo hospital is left alone.
            if (await db.Hospitals.AnyAsync(h => h.Name == name)) continue;

            await using var transaction = await db.Database.BeginTransactionAsync();
            var hospital = new HospitalOrganization { Name = name };
            db.Hospitals.Add(hospital);

            for (var i = 0; i < patients.Length; i++)
            {
                var parts = patients[i].Split(' ');
                db.Patients.Add(new Patient
                {
                    HospitalId = hospital.Id,
                    FirstName = parts[0],
                    LastName = parts[1],
                    DateOfBirth = new DateOnly(1960 + i * 7, 1 + i, 5 + i * 3),
                    Gender = parts[0] is "Priya" or "Sneha" or "Ananya" or "Meera" or "Kavya" ? "Female" : "Male",
                    Phone = $"00000000{i:00}"
                });
            }
            await db.SaveChangesAsync();

            foreach (var role in Roles.Staff)
            {
                var result = await users.CreateUserAsync(
                    $"{role.ToLowerInvariant()}@{domain}", password, role, hospital.Id);
                if (!result.Succeeded)
                    throw new InvalidOperationException(
                        string.Join(" ", result.Errors.Select(e => e.Description)));
            }

            await transaction.CommitAsync();
            Console.WriteLine($"Created {name}: {patients.Length} patients, {Roles.Staff.Length} staff.");
        }
    }
}
