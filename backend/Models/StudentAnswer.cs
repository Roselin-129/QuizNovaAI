namespace QuizNova.API.Models;

public class StudentAnswer
{
    public int Id { get; set; }

    public int AttemptId { get; set; }

    public int QuestionId { get; set; }

    public string SelectedAnswer { get; set; } = string.Empty;

    public QuizAttempt? Attempt { get; set; }

    public Question? Question { get; set; }
}