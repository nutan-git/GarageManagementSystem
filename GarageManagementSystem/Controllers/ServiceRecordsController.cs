using GarageManagementSystem.Data;
using GarageManagementSystem.Models;
using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;
using Microsoft.EntityFrameworkCore;


namespace GarageManagementSystem.Controllers
{
    [Route("api/[controller]")]
    [ApiController]
    public class ServiceRecordsController : ControllerBase
    {
        private readonly GarageDbContext _context;

        public ServiceRecordsController(GarageDbContext context)
        {
            _context = context;
        }

        // GET: api/ServiceRecords
        [HttpGet]
        public async Task<ActionResult<IEnumerable<ServiceRecord>>> GetServiceRecords()
        {
            return await _context.ServiceRecords
                .Include(sr => sr.Vehicle)
                .ThenInclude(v => v.Customer)
                .ToListAsync();
        }

        [HttpGet("{id}")]
        public async Task<ActionResult<ServiceRecord>> GetServiceRecord(int id)
        {
            var serviceRecord = await _context.ServiceRecords
                .Include(sr => sr.Vehicle)
                .ThenInclude(v => v.Customer)
                .FirstOrDefaultAsync(sr => sr.Id == id);

            if (serviceRecord == null)
            {
                return NotFound();
            }
            return serviceRecord;
        }

        [HttpPost]
        public async Task<ActionResult<ServiceRecord>> PostServiceRecord(ServiceRecord serviceRecord)
        {
            // Validate referenced Vehicle exists
            var vehicleExists = await _context.Vehicles.AnyAsync(v => v.Id == serviceRecord.VehicleId);
            if (!vehicleExists)
            {
                return BadRequest("VehicleId does not exist.");
            }

            _context.ServiceRecords.Add(serviceRecord);
            await _context.SaveChangesAsync();
            return CreatedAtAction(nameof(GetServiceRecord), new { id = serviceRecord.Id }, serviceRecord);
        }

        [HttpPut("{id}")]
        public async Task<IActionResult> PutServiceRecord(int id, ServiceRecord serviceRecord)
        {
            if (id != serviceRecord.Id)
            {
                return BadRequest();
            }

            // Ensure referenced vehicle exists
            var vehicleExists = await _context.Vehicles.AnyAsync(v => v.Id == serviceRecord.VehicleId);
            if (!vehicleExists)
            {
                return BadRequest("VehicleId does not exist.");
            }

            _context.Entry(serviceRecord).State = EntityState.Modified;

            try
            {
                await _context.SaveChangesAsync();
            }
            catch (DbUpdateConcurrencyException)
            {
                if (!ServiceRecordExists(id))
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

        [HttpDelete("{id}")]
        [Authorize(Roles = "Owner,Manager")]
        public async Task<ActionResult> DeleteServiceRecord(int id)
        {
            var serviceRecord = await _context.ServiceRecords.FindAsync(id);
            if (serviceRecord == null)
            {
                return NotFound();
            }
            _context.ServiceRecords.Remove(serviceRecord);
            await _context.SaveChangesAsync();
            return NoContent();
        }

        private bool ServiceRecordExists(int id)
        {
            return _context.ServiceRecords.Any(e => e.Id == id);
        }
    }
}
