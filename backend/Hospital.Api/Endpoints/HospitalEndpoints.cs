using System.ComponentModel.DataAnnotations;
using Hospital.Domain;
using Hospital.Infrastructure;
using Microsoft.EntityFrameworkCore;

namespace Hospital.Api.Endpoints;

public record CreateHospitalRequest([Required, MaxLength(200)] string Name);

public record HospitalResponse(Guid Id, string Name);

public static class HospitalEndpoints
{
    public static void MapHospitalEndpoints(this IEndpointRouteBuilder app)
    {
        var group = app.MapGroup("/hospitals").WithTags("Hospitals");

        group.MapGet("/", async (HospitalDbContext db, CancellationToken ct) =>
            await db.Hospitals
                .OrderBy(h => h.Name)
                .Select(h => new HospitalResponse(h.Id, h.Name))
                .ToListAsync(ct));

        group.MapPost("/", async (CreateHospitalRequest request, HospitalDbContext db, CancellationToken ct) =>
        {
            var hospital = new HospitalOrganization { Name = request.Name.Trim() };
            db.Hospitals.Add(hospital);
            await db.SaveChangesAsync(ct);
            return TypedResults.Created($"/hospitals/{hospital.Id}", new HospitalResponse(hospital.Id, hospital.Name));
        });
    }
}
