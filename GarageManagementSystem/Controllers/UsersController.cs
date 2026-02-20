using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;
using Microsoft.EntityFrameworkCore;
using GarageManagementSystem.Data;
using GarageManagementSystem.Models;

namespace GarageManagementSystem.Controllers
{
    [Route("api/[controller]")]
    [ApiController]
    // Only Owners and Managers can access these endpoints
    [Authorize(Roles = "Owner,Manager")]
    public class UsersController : ControllerBase
    {
        private readonly GarageDbContext _context;

        public UsersController(GarageDbContext context)
        {
            _context = context;
        }

        // GET: api/users
        [HttpGet]
        public async Task<ActionResult<IEnumerable<User>>> GetUsers()
        {
            // Do not return the password hashes to the frontend!
            var users = await _context.Users
                .Select(u => new
                {
                    u.Id,
                    u.Username,
                    u.Role,
                    u.ContactNumber,
                    u.IsActive,
                    u.CreatedAt
                    // Add ContactNumber here if it exists in your User model
                })
                .ToListAsync();

            return Ok(users);
        }

        // POST: api/users (Create new Staff)
        [HttpPost]
        public async Task<ActionResult<User>> CreateUser(User newUser)
        {
            // 1. Check if username already exists
            if (await _context.Users.AnyAsync(u => u.Username == newUser.Username))
            {
                return BadRequest(new { message = "Username already exists." });
            }

            // 2. Check if mobile number already exists
            if (!string.IsNullOrEmpty(newUser.ContactNumber))
            {
                if (await _context.Users.AnyAsync(u => u.ContactNumber == newUser.ContactNumber))
                {
                    return BadRequest(new { message = "Mobile number already exists." });
                }
            }

            // 3. SECURITY CHECK: Ensure a Manager isn't trying to create an Owner
            var currentUserRole = User.Claims.FirstOrDefault(c => c.Type == System.Security.Claims.ClaimTypes.Role)?.Value;

            if (currentUserRole == "Manager" && (newUser.Role.Contains("Owner") || newUser.Role.Contains("Manager")))
            {
                return Forbid();
            }

            // 4. Hash password before saving
            newUser.Password = BCrypt.Net.BCrypt.HashPassword(newUser.Password);
            newUser.CreatedAt = DateTime.UtcNow;
            newUser.IsActive = true;

            _context.Users.Add(newUser);
            await _context.SaveChangesAsync();

            return CreatedAtAction(nameof(GetUsers), new { id = newUser.Id },
                new { newUser.Id, newUser.Username, newUser.Role });
        }


        // DELETE: api/users/5
        [HttpDelete("{id}")]
        public async Task<IActionResult> DeleteUser(int id)
        {
            var user = await _context.Users.FindAsync(id);
            if (user == null)
            {
                return NotFound();
            }

            // Prevent deleting the main Owner account
            if (user.Role.Contains("Owner"))
            {
                return BadRequest(new { message = "Cannot delete the Owner account." });
            }

            _context.Users.Remove(user);
            await _context.SaveChangesAsync();

            return NoContent();
        }
    }
}