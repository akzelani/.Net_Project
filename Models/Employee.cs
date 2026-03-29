using System;
using System.Collections.Generic;

namespace WebApplication1.Models;

public partial class Employee
{
    public int EmployeeCode { get; set; }

    public string EmployeeName { get; set; } = null!;

    public DateOnly? DateOfBirth { get; set; }

    public DateOnly? JoiningDate { get; set; }

    public string? MobileNumber { get; set; }

    public string? Address { get; set; }

    public string? Division { get; set; }

    public string? District { get; set; }
    public string? Religion { get; set; }

    public virtual EmployeeSalary? EmployeeSalary { get; set; }
}
