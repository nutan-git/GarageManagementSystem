using Microsoft.EntityFrameworkCore;

namespace GarageManagementSystem.Data
{
    public class DbInitializer
    {
        public static void Initialize(GarageDbContext context)
        {
            // 1. Auto-apply migrations on startup
            context.Database.Migrate();

            // Check if there are any users already in the database
            if (context.Users.Any())
            {
                return; // DB has been seeded
            }

            // Create an admin user with hashed password
            var adminUser = new Models.User
            {
                Username = "Nutan",
                Password = BCrypt.Net.BCrypt.HashPassword("Nutan@123"),
                Role = "Owner",
                ContactNumber = "9999999999",
                IsActive = true,
                CreatedAt = DateTime.UtcNow
            };

            // Add the admin user to the database
            context.Users.Add(adminUser);
            context.SaveChanges();
        }
    }
}
