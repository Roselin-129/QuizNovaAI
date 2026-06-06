using System.Linq;
using Microsoft.EntityFrameworkCore;
using QuizNova.API.Data;
using QuizNova.API.DTOs;
using QuizNova.API.Models;

namespace QuizNova.API.Services;

public class QuizService
{
    private readonly ApplicationDbContext _context;

    public QuizService(ApplicationDbContext context)
    {
        _context = context;
    }

    public async Task<Quiz> CreateQuiz(CreateQuizDto dto)
    {
        var quiz = new Quiz
        {
            Title = dto.Title,
            Description = dto.Description,
            CreatedAt = DateTime.UtcNow
        };

        _context.Quizzes.Add(quiz);

        await _context.SaveChangesAsync();

        return quiz;
    }

    public async Task<string> AddQuestion(CreateQuestionDto dto)
    {
        var quiz = await _context.Quizzes.FindAsync(dto.QuizId);

        if (quiz == null)
        {
            return "Quiz not found";
        }

        var question = new Question
        {
            QuestionText = dto.QuestionText,
            OptionA = dto.OptionA,
            OptionB = dto.OptionB,
            OptionC = dto.OptionC,
            OptionD = dto.OptionD,
            CorrectAnswer = dto.CorrectAnswer,
            QuizId = dto.QuizId
        };

        _context.Questions.Add(question);

        await _context.SaveChangesAsync();

        return "Question Added Successfully";
    }

    public async Task<List<Quiz>> GetAllQuizzes()
    {
        return await _context.Quizzes.ToListAsync();
    }

    public async Task<Quiz?> GetQuizById(int id)
    {
        return await _context.Quizzes.FindAsync(id);
    }

    public async Task<List<Question>> GetQuestionsByQuizId(int quizId)
    {
        return await _context.Questions
            .Where(q => q.QuizId == quizId)
            .ToListAsync();
    }

    public async Task<Quiz?> ToggleQuizStatus(int id)
    {
        var quiz = await _context.Quizzes.FindAsync(id);
        if (quiz == null) return null;
        quiz.IsActive = !quiz.IsActive;
        await _context.SaveChangesAsync();
        return quiz;
    }
}