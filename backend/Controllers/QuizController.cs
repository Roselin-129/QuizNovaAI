using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;
using QuizNova.API.DTOs;
using QuizNova.API.Services;

namespace QuizNova.API.Controllers;

[Authorize] // 🔐 secure everything by default
[ApiController]
[Route("api/[controller]")]
public class QuizController : ControllerBase
{
    private readonly QuizService _quizService;

    public QuizController(QuizService quizService)
    {
        _quizService = quizService;
    }

    [HttpPost("create")]
    public async Task<IActionResult> CreateQuiz(CreateQuizDto dto)
    {
        var result = await _quizService.CreateQuiz(dto);
        return Ok(result);
    }

    [HttpPost("add-question")]
    public async Task<IActionResult> AddQuestion(CreateQuestionDto dto)
    {
        var result = await _quizService.AddQuestion(dto);
        return Ok(result);
    }

    [HttpPost("add-questions-bulk")]
    public async Task<IActionResult> AddQuestionsBulk(List<CreateQuestionDto> dtos)
    {
        if (dtos == null || dtos.Count == 0)
        {
            return BadRequest("No questions to add.");
        }

        foreach (var dto in dtos)
        {
            await _quizService.AddQuestion(dto);
        }

        return Ok("Bulk questions added successfully.");
    }

    [HttpPost("parse-file")]
    public async Task<IActionResult> ParseQuestionsFile(IFormFile file)
    {
        if (file == null || file.Length == 0)
        {
            return BadRequest("No file uploaded or file is empty.");
        }

        try
        {
            using (var reader = new StreamReader(file.OpenReadStream()))
            {
                var fileContent = await reader.ReadToEndAsync();
                var questions = Helpers.QuestionParser.ParseQuestions(fileContent, file.FileName);
                return Ok(questions);
            }
        }
        catch (Exception ex)
        {
            return BadRequest(ex.Message);
        }
    }

    [HttpPost("generate-from-file")]
    public async Task<IActionResult> GenerateQuestionsFromFile(
        [FromForm] IFormFile file,
        [FromForm] int numQuestions)
    {
        if (file == null || file.Length == 0)
        {
            return BadRequest("No file uploaded or file is empty.");
        }
        if (numQuestions <= 0)
        {
            numQuestions = 5;
        }

        try
        {
            string fileContent;
            using (var reader = new StreamReader(file.OpenReadStream()))
            {
                fileContent = await reader.ReadToEndAsync();
            }

            var generatedQuestions = Helpers.QuestionGenerator.GenerateQuestions(fileContent, numQuestions);

            if (generatedQuestions == null || generatedQuestions.Count == 0)
            {
                return BadRequest("Could not generate any questions from the provided text. Ensure it has enough factual sentences.");
            }

            return Ok(new { count = generatedQuestions.Count, questions = generatedQuestions });
        }
        catch (Exception ex)
        {
            return BadRequest(ex.Message);
        }
    }

    [AllowAnonymous]
    [HttpGet]
    public async Task<IActionResult> GetAllQuizzes()
    {
        var quizzes = await _quizService.GetAllQuizzes();
        return Ok(quizzes);
    }

    [AllowAnonymous]
    [HttpGet("{id}/questions")]
    public async Task<IActionResult> GetQuestionsByQuizId(int id)
    {
        var questions = await _quizService.GetQuestionsByQuizId(id);
        return Ok(questions);
    }

    [HttpPut("{id}/toggle-status")]
    public async Task<IActionResult> ToggleQuizStatus(int id)
    {
        var quiz = await _quizService.ToggleQuizStatus(id);
        if (quiz == null)
        {
            return NotFound("Quiz not found");
        }
        return Ok(quiz);
    }
}