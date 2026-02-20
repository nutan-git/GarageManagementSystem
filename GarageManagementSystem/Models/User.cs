using System.ComponentModel.DataAnnotations;
using System.ComponentModel.DataAnnotations.Schema;

namespace GarageManagementSystem.Models
{
    public class User
    {
        public int Id { get; set; }

        [Required]
        public string Username { get; set; }

        [Required]
        public string Password { get; set; }

        [Required]
        public string Role { get; set; } // owner, manager, employee, customer

        [Required(ErrorMessage = "Contact number is required")]
        [StringLength(10, MinimumLength = 10, ErrorMessage = "Contact number must be exactly 10 digits")]
        public string ContactNumber { get; set; }

        // Link for "Normal User" (Customer)
        // If Role is "Customer", this ID links to their profile.
        // If Role is "Owner", this is NULL.
        public int? CustomerId { get; set; }

        [ForeignKey("CustomerId")]
        public Customer? CustomerProfile { get; set; }

        public bool IsActive { get; set; } = true; // for soft delete

        public DateTime CreatedAt { get; set; } = DateTime.Now;
    }
}
