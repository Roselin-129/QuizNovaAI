namespace QuizNova.API.DTOs;

public class AnswerQuestionDto
{
    public int AttemptId { get; set; }

    public int QuestionId { get; set; }

    public string SelectedAnswer { get; set; } = string.Empty;
}