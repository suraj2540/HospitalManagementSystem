using System.ComponentModel.DataAnnotations;
using Hospital.Domain;
using Hospital.Infrastructure;
using Microsoft.AspNetCore.Http.HttpResults;
using Microsoft.EntityFrameworkCore;

namespace Hospital.Api.Endpoints;

public record CreatePatientRequest(
    [Required, MaxLength(100)] string FirstName,
    [Required, MaxLength(100)] string LastName,
    [Required] DateOnly? DateOfBirth,
    [Required, MaxLength(20)] string Gender,
    [Required, MaxLength(20)] string Phone);

public record PatientResponse(
    Guid Id, string FirstName, string LastName, DateOnly DateOfBirth, string Gender, string Phone);

public static class PatientEndpoints
{
    // Every query is scoped by hospitalId. This is not access control: that needs login.
    public static void MapPatientEndpoints(this IEndpointRouteBuilder app)
    {
        var group = app.MapGroup("/hospitals/{hospitalId:guid}/patients").WithTags("Patients");

        group.MapGet("/", async Task<Results<Ok<List<PatientResponse>>, NotFound>> (
            Guid hospitalId, HospitalDbContext db, CancellationToken ct) =>
        {
            if (!await db.Hospitals.AnyAsync(h => h.Id == hospitalId, ct))
                return TypedResults.NotFound();

            var patients = await db.Patients
                .Where(p => p.HospitalId == hospitalId)
                .OrderBy(p => p.LastName).ThenBy(p => p.FirstName)
                .Select(p => new PatientResponse(p.Id, p.FirstName, p.LastName, p.DateOfBirth, p.Gender, p.Phone))
                .ToListAsync(ct);
            return TypedResults.Ok(patients);
        });

        group.MapGet("/{patientId:guid}", async Task<Results<Ok<PatientResponse>, NotFound>> (
            Guid hospitalId, Guid patientId, HospitalDbContext db, CancellationToken ct) =>
        {
            var patient = await db.Patients
                .Where(p => p.HospitalId == hospitalId && p.Id == patientId)
                .Select(p => new PatientResponse(p.Id, p.FirstName, p.LastName, p.DateOfBirth, p.Gender, p.Phone))
                .SingleOrDefaultAsync(ct);
            return patient is null ? TypedResults.NotFound() : TypedResults.Ok(patient);
        });

        group.MapPost("/", async Task<Results<Created<PatientResponse>, NotFound, ValidationProblem>> (
            Guid hospitalId, CreatePatientRequest request, HospitalDbContext db, CancellationToken ct) =>
        {
            var dateOfBirth = request.DateOfBirth!.Value;
            if (dateOfBirth > DateOnly.FromDateTime(DateTime.Today))
                return TypedResults.ValidationProblem(new Dictionary<string, string[]>
                {
                    [nameof(request.DateOfBirth)] = ["Date of birth cannot be in the future."]
                });

            if (!await db.Hospitals.AnyAsync(h => h.Id == hospitalId, ct))
                return TypedResults.NotFound();

            var patient = new Patient
            {
                HospitalId = hospitalId,
                FirstName = request.FirstName.Trim(),
                LastName = request.LastName.Trim(),
                DateOfBirth = dateOfBirth,
                Gender = request.Gender.Trim(),
                Phone = request.Phone.Trim()
            };
            db.Patients.Add(patient);
            await db.SaveChangesAsync(ct);

            return TypedResults.Created(
                $"/hospitals/{hospitalId}/patients/{patient.Id}",
                new PatientResponse(patient.Id, patient.FirstName, patient.LastName,
                    patient.DateOfBirth, patient.Gender, patient.Phone));
        });
    }
}
