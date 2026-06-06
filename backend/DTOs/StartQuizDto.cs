namespace QuizNova.API.DTOs;

public class StartQuizDto
{
    public int QuizId { get; set; }

    public Guid UserId { get; set; }
}