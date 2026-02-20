using System.ComponentModel.DataAnnotations;
using System.Collections.Generic;

namespace GarageManagementSystem.Models
{
    public class Customer
    {
        public int Id { get; set; }

        [Required(ErrorMessage = "Customer Name is required.")]
        [StringLength(100)] // Limit name length to 100
        [RegularExpression(@"^[a-zA-Z\s\.\-']+$", ErrorMessage = "Name contains invalid characters.")]
        public string Name { get; set; }

        [Required]
        [StringLength(10, MinimumLength = 10, ErrorMessage = "Mobile number must be exactly 10 digits.")]
        [RegularExpression(@"^[0-9]+$", ErrorMessage = "Mobile number must contain only numbers.")]
        public string Mobile { get; set; }

        [EmailAddress(ErrorMessage = "Please enter a valid email format.")]
        public string? Email { get; set; }

        public string? Address { get; set; }

        public string? City { get; set; }

        // Navigation — allow Include(...) to load vehicles for a customer
        public List<Vehicle> Vehicles { get; set; } = new();

        public bool IsActive { get; set; } = true; // deault to visible.

        public DateTime? DeletedAt { get; set; } // For soft delete timestamp
    }
}
