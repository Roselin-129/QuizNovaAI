using Microsoft.EntityFrameworkCore;
using QuizNova.API.Data;
using QuizNova.API.DTOs;
using QuizNova.API.Models;

namespace QuizNova.API.Services;

public class AttemptService
{
    private readonly ApplicationDbContext _context;

    public AttemptService(ApplicationDbContext context)
    {
        _context = context;
    }

    public async Task<int> StartQuiz(StartQuizDto dto)
    {
        var quiz = await _context.Quizzes.FindAsync(dto.QuizId);

        if (quiz == null)
        {
            throw new Exception($"Quiz with Id {dto.QuizId} not found");
        }

        if (!quiz.IsActive)
        {
            throw new Exception("This quiz is currently inactive/stopped by the teacher.");
        }

        var userExists = await _context.Users
            .AnyAsync(u => u.Id == dto.UserId);

        if (!userExists)
        {
            throw new Exception($"User with Id {dto.UserId} not found");
        }

        var attempt = new QuizAttempt
        {
            QuizId = dto.QuizId,
            UserId = dto.UserId,
            StartedAt = DateTime.UtcNow,
            Score = 0
        };

        _context.QuizAttempts.Add(attempt);

        await _context.SaveChangesAsync();

        return attempt.Id;
    }

    public async Task<object> SaveAnswer(AnswerQuestionDto dto)
    {
        var attempt = await _context.QuizAttempts
            .FindAsync(dto.AttemptId);

        if (attempt == null)
            throw new Exception("Attempt not found");

        var question = await _context.Questions
            .FindAsync(dto.QuestionId);

        if (question == null)
            throw new Exception("Question not found");

        var existingAnswer = await _context.StudentAnswers
            .FirstOrDefaultAsync(a =>
                a.AttemptId == dto.AttemptId &&
                a.QuestionId == dto.QuestionId);

        if (existingAnswer != null)
        {
            existingAnswer.SelectedAnswer = dto.SelectedAnswer;
        }
        else
        {
            var answer = new StudentAnswer
            {
                AttemptId = dto.AttemptId,
                QuestionId = dto.QuestionId,
                SelectedAnswer = dto.SelectedAnswer
            };

            _context.StudentAnswers.Add(answer);
        }

        await _context.SaveChangesAsync();

        return new
        {
            Message = "Answer saved successfully"
        };
    }

    public async Task<object> SubmitQuiz(int attemptId)
    {
        var attempt = await _context.QuizAttempts.FindAsync(attemptId);

        if (attempt == null)
            throw new Exception("Attempt not found");

        var answers = await _context.StudentAnswers
            .Where(a => a.AttemptId == attemptId)
            .ToListAsync();

        int score = 0;

        foreach (var answer in answers)
        {
            var question = await _context.Questions
                .FindAsync(answer.QuestionId);

            if (question != null &&
                answer.SelectedAnswer == question.CorrectAnswer)
            {
                score++;
            }
        }

        attempt.Score = score;
        attempt.CompletedAt = DateTime.UtcNow;

        await _context.SaveChangesAsync();

        return new
        {
            AttemptId = attempt.Id,
            Score = score
        };
    }
    public async Task<object> GetResult(int attemptId)
{
    var attempt = await _context.QuizAttempts
        .FirstOrDefaultAsync(a => a.Id == attemptId);

    if (attempt == null)
        throw new Exception("Attempt not found");

    return new
    {
        AttemptId = attempt.Id,
        Score = attempt.Score,
        CompletedAt = attempt.CompletedAt
    };
}

    public async Task<List<object>> GetAttemptsByUserId(Guid userId)
    {
        var attempts = await _context.QuizAttempts
            .Where(a => a.UserId == userId)
            .Include(a => a.Quiz)
            .OrderByDescending(a => a.StartedAt)
            .ToListAsync();

        return attempts.Select(a => new
        {
            a.Id,
            a.QuizId,
            QuizTitle = a.Quiz != null ? a.Quiz.Title : "Unknown Quiz",
            a.Score,
            a.StartedAt,
            a.CompletedAt
        } as object).ToList();
    }

    public async Task<List<object>> GetAllAttempts()
    {
        var attempts = await _context.QuizAttempts
            .Include(a => a.Quiz)
            .Include(a => a.User)
            .OrderByDescending(a => a.StartedAt)
            .ToListAsync();

        return attempts.Select(a => new
        {
            a.Id,
            a.QuizId,
            QuizTitle = a.Quiz != null ? a.Quiz.Title : "Unknown Quiz",
            a.UserId,
            UserName = a.User != null ? a.User.Name : "Unknown Student",
            UserEmail = a.User != null ? a.User.Email : "",
            a.Score,
            a.StartedAt,
            a.CompletedAt
        } as object).ToList();
    }
}