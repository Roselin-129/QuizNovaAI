using Microsoft.AspNetCore.Mvc;
using Microsoft.EntityFrameworkCore;
using QuizNova.API.Data;

namespace QuizNova.API.Controllers;

[ApiController]
[Route("api/[controller]")]
public class ResultController : ControllerBase
{
    private readonly ApplicationDbContext _context;

    public ResultController(ApplicationDbContext context)
    {
        _context = context;
    }

    [HttpGet("{id}")]
    public async Task<IActionResult> GetResult(int id)
    {
        var result = await _context.Results
            .FirstOrDefaultAsync(r => r.Id == id);

        if (result == null)
            return NotFound();

        return Ok(result);
    }

    [HttpGet("user/{userId}")]
    public async Task<IActionResult> GetUserResults(int userId)
    {
        var results = await _context.Results
            .Where(r => r.UserId == userId)
            .ToListAsync();

        return Ok(results);
    }
}