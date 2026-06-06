namespace QuizNova.API.Models;

public class QuizAttempt
{
    public int Id { get; set; }

    public int QuizId { get; set; }

    public Guid UserId { get; set; }

    public int Score { get; set; }

    public DateTime StartedAt { get; set; }

    public DateTime? CompletedAt { get; set; }

    public Quiz? Quiz { get; set; }

    public User? User { get; set; }
}