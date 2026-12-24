using Dapper;
using Npgsql;
using server.Models;

var builder = WebApplication.CreateBuilder(args);

var connectionString = builder.Configuration.GetConnectionString("DefaultConnection")
    ?? throw new InvalidOperationException("Connection string 'DefaultConnection' was not found.");

builder.Services.AddSingleton(NpgsqlDataSource.Create(connectionString));

builder.Services.AddCors(options =>
{
    options.AddPolicy("AllowReactApp", policy =>
    {
        policy.WithOrigins("http://localhost:5173").AllowAnyHeader().AllowAnyMethod();
    });
});

var app = builder.Build();

app.UseCors("AllowReactApp");

app.MapGet("/api/notes", async (NpgsqlDataSource dataSource) =>
{
    await using var connection = await dataSource.OpenConnectionAsync();

    var notes = await connection.QueryAsync<Note>(
        """
        SELECT id, content
        FROM note
        ORDER BY id
        """
    );

    return Results.Ok(notes);
});

app.MapPost("/api/notes", async (
    NpgsqlDataSource dataSource,
    CreateNoteRequest request) =>
{
    var content = request.Content?.Trim();

    if (string.IsNullOrWhiteSpace(content))
    {
        return Results.BadRequest("Note text cannot be empty.");
    }

    await using var connection = await dataSource.OpenConnectionAsync();

    var created = await connection.QuerySingleAsync<Note>(
        """
        INSERT INTO note (content)
        VALUES (@Content)
        RETURNING id, content AS "Content"
        """,
        new { Content = content }
    );

    return Results.Created($"/api/notes/{created.Id}", created);
});

app.MapPut("/api/notes/{id:int}", async (
    NpgsqlDataSource dataSource,
    int id,
    UpdateNoteRequest request) =>
{
    var content = request.Content?.Trim();

    if (string.IsNullOrWhiteSpace(content))
    {
        return Results.BadRequest("Note text cannot be empty.");
    }

    await using var connection = await dataSource.OpenConnectionAsync();

    var updated = await connection.QuerySingleOrDefaultAsync<Note>(
        """
        UPDATE note
        SET content = @Content
        WHERE id = @Id
        RETURNING id, content AS "Content"
        """,
        new { Id = id, Content = content }
    );

    return updated is null ? Results.NotFound() : Results.Ok(updated);
});

app.MapDelete("/api/notes/{id:int}", async (
    NpgsqlDataSource dataSource,
    int id) =>
{
    await using var connection = await dataSource.OpenConnectionAsync();

    var rowsDeleted = await connection.ExecuteAsync(
        """
        DELETE FROM note
        WHERE id = @Id
        """,
        new { Id = id }
    );

    return rowsDeleted == 0 ? Results.NotFound() : Results.NoContent();
});

app.Run();

record CreateNoteRequest(string? Content);
record UpdateNoteRequest(string? Content);
