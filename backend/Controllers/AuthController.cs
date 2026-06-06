using Microsoft.AspNetCore.Mvc;
using QuizNova.API.DTOs;
using QuizNova.API.Services;

namespace QuizNova.API.Controllers;

[ApiController]
[Route("api/[controller]")]
public class AuthController : ControllerBase
{
    private readonly AuthService _authService;

    public AuthController(AuthService authService)
    {
        _authService = authService;
    }

    [HttpPost("register")]
    public async Task<IActionResult> Register(RegisterDto dto)
    {
        var result = await _authService.Register(dto);
        if (result == "Email already exists")
        {
            return BadRequest(new { Message = result });
        }

        return Ok(new { Message = result });
    }

    [HttpPost("login")]
    public async Task<IActionResult> Login(LoginDto dto)
    {
        var result = await _authService.Login(dto);
        if (result == "User not found" || result == "Invalid Password")
        {
            return Unauthorized(new { Message = result });
        }

        return Ok(new { Token = result });
    }

    [HttpGet("users")]
    public IActionResult GetUsers()
   {
    return Ok(_authService.GetUsers());
   }
}