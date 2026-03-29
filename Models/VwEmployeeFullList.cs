using System;
using System.Collections.Generic;

namespace WebApplication1.Models;

public partial class VwEmployeeFullList
{
    public string EmployeeName { get; set; } = null!;

    public string Designation { get; set; } = null!;

    public DateOnly? JoiningDate { get; set; }

    public string? MobileNumber { get; set; }

    public decimal Salary { get; set; }
}
