using System.ComponentModel.DataAnnotations;
using System.ComponentModel.DataAnnotations.Schema;

namespace GarageManagementSystem.Models
{
    public class ServiceRecord
    {
        public int Id { get; set; }

        [Required]
        public string IssueDescription { get; set; }

        [Column(TypeName = "decimal(18,2)")]
        [Range(0, 1000000, ErrorMessage = "Cost cannot be negative.")]
        public decimal ServiceCost { get; set; }
        public string Status { get; set; } = "Pending";
        public DateTime DateOfService { get; set; } = DateTime.Now;

        [Range(1, int.MaxValue, ErrorMessage = "VehicleId must be provided.")]
        public int VehicleId { get; set; }
        public Vehicle? Vehicle { get; set; }
    }
}
