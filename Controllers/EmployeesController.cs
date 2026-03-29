using System;
using System.Linq;
using Microsoft.AspNetCore.Mvc;
using WebApplication1.Models;

namespace WebApplication1.Controllers
{

    public class EmployeesController : Controller
    {
        private readonly EmployeeContext _context;

        public EmployeesController(EmployeeContext context)
        {
            _context = context;
        }

        [HttpPost]
        public IActionResult AddEmployee([FromBody] EmployeeDto dto)
        {
            try
            {
                if (dto == null)
                    return Json(new { success = false, message = "Request body is null" });

                if (!string.IsNullOrWhiteSpace(dto.EmployeeCode) && int.TryParse(dto.EmployeeCode, out var code))
                {
                    var emp = new Employee { EmployeeCode = code, EmployeeName = dto.EmployeeName ?? string.Empty };

                    if (!string.IsNullOrWhiteSpace(dto.DateOfBirth))
                    {
                        if (DateOnly.TryParse(dto.DateOfBirth, out var dob)) emp.DateOfBirth = dob;
                        else if (DateTime.TryParse(dto.DateOfBirth, out var dobDt)) emp.DateOfBirth = DateOnly.FromDateTime(dobDt);
                    }

                    if (!string.IsNullOrWhiteSpace(dto.JoiningDate))
                    {
                        if (DateOnly.TryParse(dto.JoiningDate, out var jd)) emp.JoiningDate = jd;
                        else if (DateTime.TryParse(dto.JoiningDate, out var jdDt)) emp.JoiningDate = DateOnly.FromDateTime(jdDt);
                    }

                    emp.MobileNumber = dto.MobileNumber;
                    emp.Address = dto.Address;
                    emp.Division = dto.Division;
                    emp.District = dto.District;
                    emp.Religion = dto.Religion;

                    if (string.IsNullOrWhiteSpace(emp.EmployeeName))
                        return Json(new { success = false, message = "EmployeeName is required" });

                    _context.Employees.Add(emp);
                    _context.SaveChanges();

                    return Json(new { success = true, message = "Employee inserted successfully" });
                }

                return Json(new { success = false, message = "Invalid or missing EmployeeCode" });
            }
            catch (Exception ex)
            {
                return Json(new { success = false, message = ex.Message });
            }
        }

        [HttpPost]
        public IActionResult AddSalary([FromBody] EmployeeSalaryDto dto)
        {
            try
            {
                if (dto == null)
                    return Json(new { success = false, message = "No data received" });

                if (!int.TryParse(dto.EmployeeCode, out var code))
                    return Json(new { success = false, message = "Invalid Employee Code" });

                var employee = _context.Employees.FirstOrDefault(e => e.EmployeeCode == code);
                if (employee == null)
                    return Json(new { success = false, message = "Employee not found" });


                if (!string.IsNullOrWhiteSpace(dto.EmployeeName) && !string.Equals(employee.EmployeeName, dto.EmployeeName, StringComparison.Ordinal))
                {
                    employee.EmployeeName = dto.EmployeeName;
                    _context.Update(employee);
                }

                var existingSalary = _context.EmployeeSalaries.FirstOrDefault(e => e.EmployeeCode == code);
                if (existingSalary != null)
                {
                    existingSalary.Designation = dto.Designation;
                    existingSalary.Salary = decimal.TryParse(dto.Salary, out var s) ? s : 0;
                    existingSalary.EmployeeName = dto.EmployeeName;
                }
                else
                {
                    var salary = new EmployeeSalary
                    {
                        EmployeeCode = code,
                        EmployeeName = dto.EmployeeName,
                        Designation = dto.Designation,
                        Salary = decimal.TryParse(dto.Salary, out var s) ? s : 0
                    };
                    _context.EmployeeSalaries.Add(salary);
                }

                _context.SaveChanges();
                return Json(new { success = true, message = "Salary saved successfully" });
            }
            catch (Exception ex)
            {
                return Json(new { success = false, message = ex.Message });
            }
        }

        public IActionResult GetAllEmployees()
        {
            var employees = _context.Employees.ToList();
            return Json(employees);
        }

        public IActionResult GetEmployee(int id)
        {
            var employee = _context.Employees.FirstOrDefault(e => e.EmployeeCode == id);
            if (employee == null) return Json(new { success = false, message = "Employee not found" });
            return Json(employee);
        }

        [HttpPost]
        public IActionResult DeleteEmployee(int id)
        {
            var employee = _context.Employees.FirstOrDefault(e => e.EmployeeCode == id);
            if (employee == null) return Json(new { success = false, message = "Employee not found" });
            _context.Employees.Remove(employee);
            _context.SaveChanges();
            return Json(new { success = true });
        }

        public IActionResult GetJoinedEmployeeList(string name, string designation, DateTime? fromDate, DateTime? toDate, decimal? salary)
        {
            var query = from e in _context.Employees
                        join es in _context.EmployeeSalaries on e.EmployeeCode equals es.EmployeeCode into gj
                        from es in gj.DefaultIfEmpty()
                        select new
                        {
                            e.EmployeeCode,
                            EmployeeName = es != null ? es.EmployeeName : e.EmployeeName,
                            Designation = es != null ? es.Designation : null,
                            Salary = es != null ? es.Salary : 0m,
                            e.JoiningDate,
                            e.MobileNumber
                        };

            if (!string.IsNullOrEmpty(name)) query = query.Where(x => x.EmployeeName.Contains(name));
            if (!string.IsNullOrEmpty(designation)) query = query.Where(x => x.Designation.Contains(designation));
            if (fromDate.HasValue) query = query.Where(x => x.JoiningDate >= DateOnly.FromDateTime(fromDate.Value));
            if (toDate.HasValue) query = query.Where(x => x.JoiningDate <= DateOnly.FromDateTime(toDate.Value));
            if (salary.HasValue) query = query.Where(x => x.Salary >= salary.Value);

            var result = query.ToList();
            return Json(result);
        }
    }
}
