using GarageManagementSystem.Data;
using GarageManagementSystem.DTO;
using GarageManagementSystem.Models;
using Microsoft.AspNetCore.Mvc;
using Microsoft.EntityFrameworkCore;
using Microsoft.IdentityModel.Tokens;
using System.IdentityModel.Tokens.Jwt;
using System.Security.Claims;
using System.Text;

namespace GarageManagementSystem.Controllers
{
    [Route("api/[controller]")]
    [ApiController]
    public class AuthController : ControllerBase
    {
        private readonly GarageDbContext _context;
        private readonly IConfiguration _configuration;

        public AuthController(GarageDbContext context, IConfiguration configuration)
        {
            _context = context;
            _configuration = configuration;
        }

        [HttpPost("login")]
        public async Task<IActionResult> Login([FromBody] LoginRequest request)
        {
            // 1. Find user by Username
            var user = await _context.Users
                .FirstOrDefaultAsync(u => u.Username == request.Username);

            // 2. Validate User & Password
            if (user == null || !BCrypt.Net.BCrypt.Verify(request.Password, user.Password))
            {
                return Unauthorized(new { message = "Invalid Username or Password" });
            }

            // 3. Check if account is active
            if (!user.IsActive)
            {
                return Unauthorized(new { message = "Account is disabled. Contact Admin." });
            }

            // 4. Generate the JWT Token
            var token = GenerateJwtToken(user);

            // 5. Return Token + User Info
            return Ok(new
            {
                message = "Login Successful",
                token,
                userId = user.Id,
                username = user.Username,
                role = user.Role,
                customerId = user.CustomerId
            });
        }

        // --- HELPER METHOD: GENERATE TOKEN ---
        private string GenerateJwtToken(User user)
        {
            var jwtKey = _configuration["Jwt:Key"]
                ?? throw new Exception("JWT Key is missing in appsettings.json");

            var jwtIssuer = _configuration["Jwt:Issuer"]
                ?? throw new Exception("JWT Issuer is missing in appsettings.json");

            var jwtAudience = _configuration["Jwt:Audience"]
                ?? throw new Exception("JWT Audience is missing in appsettings.json");

            var securityKey = new SymmetricSecurityKey(Encoding.UTF8.GetBytes(jwtKey));
            var credentials = new SigningCredentials(securityKey, SecurityAlgorithms.HmacSha256);

            var claims = new List<Claim>
            {
                new Claim(JwtRegisteredClaimNames.Sub, user.Username),
                new Claim(JwtRegisteredClaimNames.Jti, Guid.NewGuid().ToString()),
                new Claim("id", user.Id.ToString()),

                // Important for [Authorize(Roles="Owner")]
                new Claim(ClaimTypes.Role, user.Role)
            };

            if (user.CustomerId.HasValue)
            {
                claims.Add(new Claim("customerId", user.CustomerId.Value.ToString()));
            }

            var token = new JwtSecurityToken(
                issuer: jwtIssuer,
                audience: jwtAudience,
                claims: claims,
                expires: DateTime.UtcNow.AddHours(1),
                signingCredentials: credentials
            );

            return new JwtSecurityTokenHandler().WriteToken(token);
        }
    }
}
