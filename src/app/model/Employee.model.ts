export class LoginModel{
    emailId: string;
    password: string;

    constructor() {
       this.emailId = '';
       this.password = '';
    }
}

export interface ApiResponse {
   message: string;
   result: boolean;
   data: any;
}

export interface EmployeeList {
      gender: string;
    
      employeeId: number;
      employeeName: string;
      deptId: number;
      deptName: string;
      contactNo: string;
      emailId: string;
      role: string;
}

export class EmployeeModel {
    employeeId: number;
    employeeName: string;        // Changed from employeeName      // Added for API
    deptId: number;
    ContactNo: string;   // Changed from contactNo
    emailId: string;     // Changed from emailId
    role: string;
    password: string;
    gender: string;

    constructor() {
        this.employeeId = 0;
        this.employeeName = '';
        this.deptId = 0;
        this.ContactNo = '';
        this.emailId = '';
        this.role = '';
        this.password = '';
        this.gender = '';
    }
}