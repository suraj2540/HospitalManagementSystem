namespace Hospital.Domain;

// A tenant. Named to avoid clashing with the root "Hospital" namespace.
public class HospitalOrganization
{
    public Guid Id { get; set; } = Guid.NewGuid();
    public required string Name { get; set; }
    public DateTime CreatedAt { get; set; } = DateTime.UtcNow;
}
