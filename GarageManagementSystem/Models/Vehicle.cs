using System.ComponentModel.DataAnnotations;
using System.Text.Json.Serialization;

namespace GarageManagementSystem.Models
{
    public class Vehicle
    {
        public int Id { get; set; }
        [Required]
        public string ChasisNumber { get; set; }
        [Required]
        public string Model { get; set; }

        [Required]
        [RegularExpression(@"^[A-Z0-9\s-]+$", ErrorMessage = "Use uppercase letters, numbers, and hyphens only.")]
        public string RegistrationNumber { get; set; }

        [Range(1990, 2100, ErrorMessage = "Year must be between 1990 and 2100.")]
        public int ManufacturingYear {  get; set; }

        public Customer? Customer { get; set; }

        [Range(1, int.MaxValue, ErrorMessage = "CustomerId must be provided.")]
        public int CustomerId { get; set; }
    }
}
