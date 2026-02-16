using GarageManagementSystem.Data;
using Microsoft.AspNetCore.Mvc;
using Microsoft.EntityFrameworkCore;

namespace GarageManagementSystem.Controllers
{
    [Route("api/[controller]")]
    [ApiController]
    public class DashboardController : ControllerBase
    {
        private readonly GarageDbContext _context;

        public DashboardController(GarageDbContext context)
        {
            _context = context;
        }

        [HttpGet("stats")]
        public async Task<IActionResult> GetStats()
        {
            // 1. Count Total Customers
            var totalCustomers = await _context.Customers.CountAsync();

            // 2. Count Total Vehicles
            var totalVehicles = await _context.Vehicles.CountAsync();

            // 3. Count Jobs that are NOT completed (Pending or In Progress)
            var activeJobs = await _context.ServiceRecords
                .Where(s => s.Status != "Completed" && s.Status != "Delivered")
                .CountAsync();

            // 4. Calculate Total Revenue (Sum of ServiceCost)
            var totalRevenue = await _context.ServiceRecords
                .SumAsync(s => s.ServiceCost);

            return Ok(new
            {
                TotalCustomers = totalCustomers,
                TotalVehicles = totalVehicles,
                ActiveJobs = activeJobs,
                TotalRevenue = totalRevenue
            });
        }
    }
}