using GarageManagementSystem.Data;
using Microsoft.EntityFrameworkCore;

namespace GarageManagementSystem.Services
{
    public class CleanupService : BackgroundService
    {
        private readonly IServiceProvider _serviceProvider;

        public CleanupService(IServiceProvider serviceProvider)
        {
            _serviceProvider = serviceProvider;
        }

        protected override async Task ExecuteAsync(CancellationToken stoppingToken)
        {
            // Run this loop until the app stops
            while (!stoppingToken.IsCancellationRequested)
            {
                // 1. Calculate the cutoff date (30 days ago)
                var cutoffDate = DateTime.UtcNow.AddDays(-30);

                // 2. Create a "Scope" to get the Database Context
                // (We need this because BackgroundService is a Singleton, but DbContext is Scoped)
                using (var scope = _serviceProvider.CreateScope())
                {
                    var context = scope.ServiceProvider.GetRequiredService<GarageDbContext>();

                    // 3. Find customers who are Inactive AND were deleted more than 30 days ago
                    var oldRecords = await context.Customers
                        .IgnoreQueryFilters() // Look at "hidden" records
                        .Where(c => !c.IsActive && c.DeletedAt != null && c.DeletedAt < cutoffDate)
                        .ToListAsync(stoppingToken);

                    if (oldRecords.Any())
                    {
                        // 4. Permanently Delete them (Hard Delete)
                        context.Customers.RemoveRange(oldRecords);
                        await context.SaveChangesAsync(stoppingToken);

                        // (Optional: You could log here "Deleted X old records")
                    }
                }

                // 5. Sleep for 24 hours before checking again
                // (Use TimeSpan.FromMinutes(1) if you want to test it quickly!)
                await Task.Delay(TimeSpan.FromHours(24), stoppingToken);
            }
        }
    }
}