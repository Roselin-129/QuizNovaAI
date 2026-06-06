using Microsoft.EntityFrameworkCore;
using QuizNova.API.Models;

namespace QuizNova.API.Data;

public class ApplicationDbContext : DbContext
{
    public ApplicationDbContext(
        DbContextOptions<ApplicationDbContext> options)
        : base(options)
    {
    }

    public DbSet<User> Users { get; set; }

    public DbSet<Quiz> Quizzes { get; set; }

    public DbSet<Question> Questions { get; set; }

    public DbSet<QuizAttempt> QuizAttempts { get; set; }

    public DbSet<StudentAnswer> StudentAnswers { get; set; }

    public DbSet<Result> Results { get; set; }
}