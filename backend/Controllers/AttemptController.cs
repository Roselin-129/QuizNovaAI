using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;
using QuizNova.API.DTOs;
using QuizNova.API.Services;
using System.Security.Claims;

namespace QuizNova.API.Controllers;

[ApiController]
[Route("api/[controller]")]

public class AttemptController : ControllerBase
{
    private readonly AttemptService _attemptService;

    public AttemptController(AttemptService attemptService)
    {
        _attemptService = attemptService;
    }

    [HttpPost("start")]
    public async Task<IActionResult> StartQuiz(StartQuizDto dto)
    {
        try
        {
            var userId = User.FindFirstValue(ClaimTypes.NameIdentifier);
            dto.UserId = Guid.Parse(userId!);

            var attemptId = await _attemptService.StartQuiz(dto);

            return Ok(new { AttemptId = attemptId });
        }
        catch (Exception ex)
        {
            return BadRequest(new { Message = ex.Message });
        }
    }

    [HttpPost("answer")]
    public async Task<IActionResult> SaveAnswer(AnswerQuestionDto dto)
    {
        var result = await _attemptService.SaveAnswer(dto);
        return Ok(result);
    }

    [HttpPost("submit")]
    public async Task<IActionResult> SubmitQuiz(SubmitQuizDto dto)
    {
        var result = await _attemptService.SubmitQuiz(dto.AttemptId);
        return Ok(result);
    }

    [HttpGet("{attemptId}/result")]
    public async Task<IActionResult> GetResult(int attemptId)
    {
        var result = await _attemptService.GetResult(attemptId);
        return Ok(result);
    }

    [HttpGet("my-attempts")]
    public async Task<IActionResult> GetMyAttempts()
    {
        var userId = User.FindFirstValue(ClaimTypes.NameIdentifier);
        if (string.IsNullOrEmpty(userId))
            return Unauthorized(new { Message = "Unauthorized" });

        var attempts = await _attemptService.GetAttemptsByUserId(Guid.Parse(userId));
        return Ok(attempts);
    }

    [HttpGet("all-attempts")]
    public async Task<IActionResult> GetAllAttempts()
    {
        var attempts = await _attemptService.GetAllAttempts();
        return Ok(attempts);
    }
}