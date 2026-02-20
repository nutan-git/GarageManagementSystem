using GarageManagementSystem.Data;
using GarageManagementSystem.Models;
using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;
using Microsoft.EntityFrameworkCore;


namespace GarageManagementSystem.Controllers
{
    [Route("api/[controller]")]
    [ApiController]
    [Authorize]
    public class CustomersController : ControllerBase
    {
        private readonly GarageDbContext _context;

        public CustomersController(GarageDbContext context)
        {
            _context = context;
        }

        // GET: api/Customers
        [HttpGet]
        public async Task<ActionResult<IEnumerable<Customer>>> GetCustomers()
        {
            return await _context.Customers
                .Where(c => c.IsActive)
                .ToListAsync();
        }

        // GET: api/Customers/5
        [HttpGet("{id}")]
        public async Task<ActionResult<Customer>> GetCustomer(int id)
        {
            var customer = await _context.Customers
                .Include(c => c.Vehicles)
                .FirstOrDefaultAsync(c => c.Id == id);

            if (customer == null || !customer.IsActive)
            {
                return NotFound();
            }

            return customer;
        }

        // POST: api/Customers
        [HttpPost]
        [Authorize(Roles ="Manager, Owner")]
        public async Task<ActionResult<Customer>> PostCustomer(Customer customer)
        {
            // 1. Check for Smart Reactivation (Soft Deleted Users)
            var existingCustomer = await _context.Customers
                .IgnoreQueryFilters()
                .FirstOrDefaultAsync(c => c.Mobile == customer.Mobile);

            if (existingCustomer != null)
            {
                if (existingCustomer.IsActive)
                {
                    return Conflict("A customer with this mobile number already exists.");
                }

                // Restore logic wrapped in Try-Catch
                try
                {
                    existingCustomer.IsActive = true; // Reactivate!
                    existingCustomer.DeletedAt = null; // Clear the deletion timestamp!

                    await _context.SaveChangesAsync();
                    return Ok(existingCustomer);
                }
                catch (DbUpdateException)
                {
                    throw; // Or handle specific logging here
                }
            }

            // 2. Create New User (Wrapped in Try-Catch)
            try
            {
                customer.Id = 0;
                customer.IsActive = true;

                _context.Customers.Add(customer);
                await _context.SaveChangesAsync();

                return CreatedAtAction(nameof(GetCustomer), new { id = customer.Id }, customer);
            }
            catch (DbUpdateException ex)
            {
                if (ex.InnerException is Npgsql.PostgresException pgEx && pgEx.SqlState == "23505")
                {
                    return Conflict("A customer with same details already exists.");
                }
                throw;
            }
        }

        // PUT: api/Customers/5
        [HttpPut("{id}")]
        [Authorize(Roles = "Manager, Owner")]
        public async Task<IActionResult> PutCustomer(int id, Customer customer)
        {
            if (id != customer.Id)
            {
                return BadRequest();
            }

            _context.Entry(customer).State = EntityState.Modified;

            try
            {
                await _context.SaveChangesAsync();
            }
            catch (DbUpdateConcurrencyException)
            {
                if (!CustomerExists(id))
                {
                    return NotFound();
                }
                else
                {
                    throw;
                }
            }
            catch (DbUpdateException)
            {
                // Handle other database errors if needed
                throw;
            }

            return NoContent();
        }

        // DELETE: api/Customers/5
        [HttpDelete("{id}")]
        [Authorize(Roles = "Manager, Owner")]
        public async Task<IActionResult> DeleteCustomer(int id)
        {
            var customer = await _context.Customers.FindAsync(id);
            if (customer == null)
            {
                return NotFound();
            }

            var hasVehicles = await _context.Vehicles.AnyAsync(v => v.CustomerId == id);
            if (hasVehicles)
            {
                return Conflict(new { message = "Cannot delete customer. They have vehicles assigned." });
            }

            try
            {
                // SOFT DELETE: Just set IsActive to false
                customer.IsActive = false;
                customer.DeletedAt = DateTime.UtcNow;

                await _context.SaveChangesAsync();
            }
            catch (DbUpdateException)
            {
                // Handle potential errors (rare for soft delete, but good to have)
                throw;
            }

            return NoContent();
        }

        private bool CustomerExists(int id)
        {
            return _context.Customers.Any(e => e.Id == id);
        }
    }
}
