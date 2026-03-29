(function () {

    var app = angular.module('loginApp', []);

    app.controller('LoginCtrl', ['$http', '$window',function ($http, $window) {

            var vm = this;

            vm.employeeName = '';
            vm.employeeCode = '';
            vm.error = null;
            vm.currentPage = '/view_list.html';
            vm.allEmployees = [];

            vm.filter = {
                name: '',
                designation: '',
                fromDate: '',
                toDate: '',
                salary: ''
            };

            if (!vm.showLogin && vm.currentPage === '/view_list.html') {
                setTimeout(function () { vm.fetchJoinedData(); }, 0);
            }

            vm.employee = {
                EmployeeCode: '',
                EmployeeName: '',
                DateOfBirth: '',
                JoiningDate: '',
                MobileNumber: '',
                Address: '',
                Division: '',
                District: '',
                Religion: ''
            };

            vm.salaryData = {
                EmployeeCode: '',
                EmployeeName: '',
                Designation: '',
                Salary: ''
            };


            vm.designations = [
                'Software Engineer',
                'Senior Software Engineer',
                'Lead Engineer',
                'Project Manager',
                'QA Engineer',
                'HR Officer',
                'Accountant',
                'Intern'
            ];

            
        vm.districtsByDivision = {
            'Dhaka': ['Dhaka', 'Gazipur', 'Narayanganj', 'Kishoreganj', 'Manikganj', 'Madaripur', 'Munshiganj', 'Narsingdi', 'Faridpur', 'Shariatpur', 'Tangail', 'Gopalganj', 'Rajbari'],

            'Chattogram': ['Chattogram', "Cox's Bazar", 'Feni', 'Khagrachari', 'Brahmanbaria', 'Noakhali', 'Rangamati', 'Cumilla', 'Lakshmipur', 'Chandpur'],

            'Rajshahi': ['Rajshahi', 'Natore', 'Pabna', 'Bogura', 'Naogaon', 'Joypurhat', 'Sirajganj', 'Chapainawabganj'],

            'Khulna': ['Khulna', 'Jashore', 'Satkhira', 'Bagerhat', 'Chuadanga', 'Kushtia', 'Magura', 'Meherpur', 'Narail'],

            'Sylhet': ['Sylhet', 'Moulvibazar', 'Habiganj', 'Sunamganj'],

            'Barishal': ['Barishal', 'Barguna', 'Bhola', 'Jhalokati', 'Patuakhali', 'Pirojpur'],

            'Rangpur': ['Rangpur', 'Dinajpur', 'Lalmonirhat', 'Nilphamari', 'Panchagarh', 'Thakurgaon', 'Kurigram', 'Gaibandha'],

            'Mymensingh': ['Mymensingh', 'Jamalpur', 'Sherpur', 'Netrokona']
        }

            vm.getDistricts = function () {
                var div = vm.employee.Division;
                return vm.districtsByDivision[div] || [];
            };

            vm.onDivisionChange = function () {
                var districts = vm.getDistricts();
                if (districts.indexOf(vm.employee.District) === -1) {
                    vm.employee.District = '';
                }
            };

            

            vm.fetchJoinedData = function () {

                console.log('fetchJoinedData calling /Employees/GetJoinedEmployeeList');
                $http.get('/Employees/GetJoinedEmployeeList')
                    .then(function (response) {
                        console.log('GetJoinedEmployeeList response', response);
                        var data = response.data || [];

                        vm.allEmployees = data.map(function (it) {
                            return {
                                employeeCode: it.employeeCode || it.EmployeeCode,
                                employeeName: it.employeeName || it.EmployeeName,
                                designation: it.designation || it.Designation || null,
                                salary: it.salary || it.Salary || 0,
                            joiningDate: it.joiningDate || it.JoiningDate || null,
                            mobileNumber: it.mobileNumber || it.MobileNumber || null,
                            fromDate: null,
                            toDate: null
                            };
                        });

                        if (!vm.allEmployees || vm.allEmployees.length === 0) {
                            console.log('No joined results, fetching all employees');
                            $http.get('/Employees/GetAllEmployees')
                                .then(function (r2) {
                                    vm.allEmployees = (r2.data || []).map(function (e) {
                                        return {
                                            employeeCode: e.employeeCode || e.EmployeeCode,
                                            employeeName: e.employeeName || e.EmployeeName,
                                            designation: null,
                                            salary: 0,
                                            joiningDate: e.joiningDate || e.JoiningDate || null,
                                            mobileNumber: e.mobileNumber || e.MobileNumber || null
                                        };
                                    });
                                })
                                .catch(function (err) {
                                    console.error('Error fetching all employees fallback:', err);
                                });
                        }

                    })
                    .catch(function (error) {

                        console.error('Error fetching data:', error);

                    });

            };

            vm.searchEmployees = function () {

                var params = {
                    name: vm.filter.name,
                    designation: vm.filter.designation,
                    fromDate: vm.filter.fromDate,
                    toDate: vm.filter.toDate,
                    salary: vm.filter.salary
                };

                $http.get('/Employees/GetJoinedEmployeeList', { params: params })
                    .then(function (response) {
                        var data = response.data || [];
                        vm.allEmployees = data.map(function (it) {
                            return {
                                employeeCode: it.employeeCode || it.EmployeeCode,
                                employeeName: it.employeeName || it.EmployeeName,
                                designation: it.designation || it.Designation || null,
                                salary: it.salary || it.Salary || 0,
                                joiningDate: it.joiningDate || it.JoiningDate || null,
                                mobileNumber: it.mobileNumber || it.MobileNumber || null
                            };
                        });

                    })
                    .catch(function (error) {

                        console.error('Filter error:', error);

                    });

            };



            vm.goToPage1 = function () {
                vm.currentPage = '/page1.html';

            };

            vm.goToPage2 = function () {
                vm.currentPage = '/page2.html';

            };

            vm.goToView = function () {
                vm.currentPage = '/view_list.html';
                vm.fetchJoinedData();
            };

 
            vm.editing = false;
            vm.editModel = {};

            vm.openEdit = function (emp) {
                console.log('openEdit called', emp);
                vm.editing = true;
                vm.editModel = {
                    employeeCode: emp.employeeCode,
                    employeeName: emp.employeeName,
                    designation: emp.designation,
                    fromDate: emp.fromDate || emp.joiningDate ? (emp.joiningDate.split('T')[0] || '') : '',
                    toDate: emp.toDate || '',
                    salary: emp.salary
                };
            };

            vm.closeEdit = function () {
                vm.editing = false;
                vm.editModel = {};
            };

            vm.saveEdit = function () {
                var payload = {
                    EmployeeCode: vm.editModel.employeeCode ? vm.editModel.employeeCode.toString() : '',
                    EmployeeName: vm.editModel.employeeName || '',
                    Designation: vm.editModel.designation || '',
                    Salary: vm.editModel.salary ? vm.editModel.salary.toString() : ''
                    ,FromDate: vm.editModel.fromDate || '',
                    ToDate: vm.editModel.toDate || ''
                };

                $http.post('/Employees/AddSalary', payload)
                    .then(function (response) {
                        if (response.data && response.data.success) {
                            vm.fetchJoinedData();
                            vm.closeEdit();
                        } else {
                            alert(response.data.message || 'Save failed');
                        }
                    })
                    .catch(function () {
                        alert('Server error while saving');
                    });
            };

            vm.success = null;
            vm.isSavingEmployee = false;

            vm.saveEmployee = function () {
                vm.success = null;
                vm.error = null;
                vm.isSavingEmployee = true;

                $http.post('/Employees/AddEmployee', vm.employee)
                    .then(function (response) {
                        vm.isSavingEmployee = false;
                        if (response.data && response.data.success) {
                            vm.success = response.data.message || 'Employee saved successfully';
                            vm.employee = {};
                        } else {
                            vm.error = response.data.message || 'Save failed';
                        }
                    })
                    .catch(function () {
                        vm.isSavingEmployee = false;
                        vm.error = 'Server error';
                    });
            };

            vm.salarySuccess = null;
            vm.salaryError = null;
            vm.isSavingSalary = false;

            vm.saveSalary = function () {
                vm.salaryError = null;
                vm.salarySuccess = null;
                vm.isSavingSalary = true;

                var payload = {
                    EmployeeCode: vm.salaryData.EmployeeCode ? vm.salaryData.EmployeeCode.toString() : '',
                    EmployeeName: vm.salaryData.EmployeeName || '',
                    Designation: vm.salaryData.Designation || '',
                    Salary: vm.salaryData.Salary ? vm.salaryData.Salary.toString() : ''
                };

                $http.post('/Employees/AddSalary', payload)
                    .then(function (response) {
                        vm.isSavingSalary = false;
                        if (response.data && response.data.success) {
                            vm.salarySuccess = response.data.message || 'Salary saved successfully';
                            vm.salaryData = {};
                        } else {
                            vm.salaryError = response.data.message || 'Save failed';
                        }
                    })
                    .catch(function () {
                        vm.isSavingSalary = false;
                        vm.salaryError = 'Server error';
                    });
            };

        }]);

})();