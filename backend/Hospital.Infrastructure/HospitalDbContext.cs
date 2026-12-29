using Hospital.Domain;
using Microsoft.AspNetCore.Identity;
using Microsoft.AspNetCore.Identity.EntityFrameworkCore;
using Microsoft.EntityFrameworkCore;

namespace Hospital.Infrastructure;

public class HospitalDbContext(DbContextOptions<HospitalDbContext> options)
    : IdentityDbContext<AppUser, IdentityRole<Guid>, Guid>(options)
{
    public DbSet<HospitalOrganization> Hospitals => Set<HospitalOrganization>();
    public DbSet<Patient> Patients => Set<Patient>();

    protected override void OnModelCreating(ModelBuilder modelBuilder)
    {
        base.OnModelCreating(modelBuilder);

        modelBuilder.Entity<AppUser>()
            .HasOne<HospitalOrganization>()
            .WithMany()
            .HasForeignKey(u => u.HospitalId)
            .OnDelete(DeleteBehavior.Restrict);

        modelBuilder.Entity<HospitalOrganization>(hospital =>
        {
            hospital.ToTable("Hospitals");
            hospital.Property(h => h.Name).HasMaxLength(200);
        });

        modelBuilder.Entity<Patient>(patient =>
        {
            patient.Property(p => p.FirstName).HasMaxLength(100);
            patient.Property(p => p.LastName).HasMaxLength(100);
            patient.Property(p => p.Gender).HasMaxLength(20);
            patient.Property(p => p.Phone).HasMaxLength(20);

            patient.HasOne(p => p.Hospital)
                .WithMany()
                .HasForeignKey(p => p.HospitalId)
                .OnDelete(DeleteBehavior.Restrict);

            patient.HasIndex(p => new { p.HospitalId, p.LastName, p.FirstName });
        });
    }
}
