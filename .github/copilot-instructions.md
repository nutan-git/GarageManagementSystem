# Copilot Instructions

## General Guidelines
- First general instruction
- Second general instruction

## Code Style
- Use specific formatting rules
- Follow naming conventions

## Project-Specific Rules
- Updated `CustomersController.PostCustomer` to catch `DbUpdateException` and return `409 Conflict` for PostgreSQL duplicate-key (23505) errors.
- Consolidated service controllers and added unique constraints in `GarageDbContext`.
- Added server-side foreign key existence checks.
- Enhanced single-item GETs by using `Include`.