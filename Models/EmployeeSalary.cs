using System;
using System.Collections.Generic;

namespace WebApplication1.Models;

public partial class EmployeeSalary
{
    public int EmployeeCode { get; set; }

    public string EmployeeName { get; set; } = null!;

    public string Designation { get; set; } = null!;

    public decimal Salary { get; set; }


    public virtual Employee EmployeeCodeNavigation { get; set; } = null!;
}
