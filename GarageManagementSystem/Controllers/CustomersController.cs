using GarageManagementSystem.Data;
using GarageManagementSystem.Models;
using Microsoft.AspNetCore.Mvc;
using Microsoft.EntityFrameworkCore;


namespace GarageManagementSystem.Controllers
{
    [Route("api/[controller]")]
    [ApiController]
    public class CustomersController : ControllerBase
    {
        private readonly GarageDbContext _context;

        public CustomersController(GarageDbContext context)
        {
            _context = context;
        }

        // GET: api/CustomersController
        [HttpGet]
        public async Task<ActionResult<IEnumerable<Customer>>> GetCustomers()
        {
            return await _context.Customers.ToListAsync();
        }

        // GET: api/CustomersController/id
        [HttpGet("{id}")]
        public async Task<ActionResult<Customer>> GetCustomer(int id)
        {
            var customer = await _context.Customers
                .Include(c => c.Vehicles)
                .FirstOrDefaultAsync(c => c.Id == id);

            if (customer == null)
            {
                return NotFound();
            }
            return customer;
        }

        // POST: api/CustomersController
        [HttpPost]
        public async Task<ActionResult<Customer>> PostCustomer(Customer customer)
        {
            try
            {
                customer.Id = 0;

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
                throw; // rethrow other unexpected errors
            }
        }

        [HttpDelete("{id}")]
        public async Task<ActionResult> DeleteCustomer(int id) 
        { 
            var customer = await _context.Customers.FindAsync(id); 
            if (customer == null) 
            { 
                return NotFound(); 
            }

            var hasVehicles = await _context.Vehicles.AnyAsync(v => v.CustomerId == id);
            if (hasVehicles)
            {
                return Conflict("Customer has associated vehicles and cannot be deleted.");
            }

            _context.Customers.Remove(customer); 
            await _context.SaveChangesAsync(); 
            return NoContent(); 
        }

        [HttpPut("{id}")]
        public async Task<ActionResult> PutCustomer(int id, Customer customer) 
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
            return NoContent(); 
        } 
        private bool CustomerExists(int id) 
        { 
            return _context.Customers.Any(e => e.Id == id); 
        }
    }
}
