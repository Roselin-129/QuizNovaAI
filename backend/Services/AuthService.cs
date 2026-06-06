using System.Linq;
using QuizNova.API.Data;
using QuizNova.API.DTOs;
using QuizNova.API.Models;

namespace QuizNova.API.Services;

public class AuthService
{
    private readonly ApplicationDbContext _context;
    private readonly JwtService _jwtService;

    public AuthService(
        ApplicationDbContext context,
        JwtService jwtService)
    {
        _context = context;
        _jwtService = jwtService;
    }

    public async Task<string> Register(RegisterDto dto)
    {
        var normalizedEmail = dto.Email.Trim().ToLower();
        var existingUser = _context.Users
            .FirstOrDefault(u => u.Email.ToLower() == normalizedEmail);

        if (existingUser != null)
        {
            return "Email already exists";
        }

        var user = new User
        {
            Name = dto.Name,
            Email = normalizedEmail,
            PasswordHash = BCrypt.Net.BCrypt.HashPassword(dto.Password),
            Role = dto.Role,
            CreatedAt = DateTime.UtcNow
        };

        _context.Users.Add(user);

        await _context.SaveChangesAsync();

        return "User Registered Successfully";
    }
    public async Task<string> Login(LoginDto dto)
    {
        var normalizedEmail = dto.Email.Trim().ToLower();
        var user = _context.Users
            .FirstOrDefault(u => u.Email.ToLower() == normalizedEmail);

        if (user == null)
            return "User not found";

        bool validPassword = BCrypt.Net.BCrypt.Verify(
            dto.Password,
            user.PasswordHash);

        if (!validPassword)
            return "Invalid Password";

        var token = _jwtService.GenerateToken(user);

        return token;
    }
    public List<User> GetUsers()
{
    return _context.Users.ToList();
}
}