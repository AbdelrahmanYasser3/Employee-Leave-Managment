import { Component, ElementRef, OnInit, ViewChild, inject } from '@angular/core';
import { AsyncPipe, CommonModule } from '@angular/common';
import { employeeServices } from '../../services/employee';
import { EmployeeList, EmployeeModel } from '../../model/Employee.model';
import { Observable } from 'rxjs';
import { FormsModule } from "@angular/forms";

@Component({
  selector: 'app-employee',
  standalone: true,
  imports: [CommonModule, AsyncPipe, FormsModule],
  templateUrl:'./employee.html',
  styleUrls: ['./employee.css']
})
export class Employee implements OnInit {

  private employeeServices = inject(employeeServices);

  employeeList: EmployeeList[] = [];

  @ViewChild("newModal") newModel!: ElementRef;
  employeeObj: EmployeeModel = new EmployeeModel();

  deptList$: Observable<any[]> = new Observable<any[]>;
  roleList$: Observable<any[]> = new Observable<any[]>;

  ngOnInit(): void {
    this.getEmployees();
    this.deptList$ = this.employeeServices.getDept();
    this.roleList$ = this.employeeServices.getRoles();
  }

  getEmployees() {
    console.log('Starting to fetch employees...');
    this.employeeServices.getAllEmployees().subscribe({
      next: (response: any) => {
        console.log('Raw response received:', response);

        let employeeData: any = null;

        if (response && response.data) {
          employeeData = response.data;
        } else if (Array.isArray(response)) {
          employeeData = response;
        } else if (response && Array.isArray(response.result)) {
          employeeData = response.result;
        } else if (response && typeof response === 'object') {
          employeeData = response;
        }

        if (employeeData) {
          if (Array.isArray(employeeData)) {
            this.employeeList = employeeData;
          } else {
            this.employeeList = [employeeData];
          }
        } else {
          this.employeeList = [];
        }

        console.log('Final Employee List:', this.employeeList);
        console.log('List length:', this.employeeList.length);
      },
      error: (error) => {
        console.error('Error fetching employees:', error);
        this.employeeList = [];
      }
    });
  }
  openModel() {
    if (this.newModel) {
      this.newModel.nativeElement.style.display = "block";
      this.resetForm(); // Reset form when opening
      const modelTitle = document.getElementById('addEmployeeModelLabel');
      if (modelTitle) {
        modelTitle.innerHTML = 'Add New Employee';
      }
      const saveButton = this.newModel.nativeElement.querySelector('.btn-primary');
      if (saveButton) {
        saveButton.innerHTML = 'Add Employee';
      }
    }
  }

  generateUsername(empName: string): string {
    if (!empName) return '';
    // Remove spaces and special characters, convert to lowercase
    return empName.toLowerCase()
      .replace(/[^a-z0-9]/g, '')
      .substring(0, 8); // Limit to 8 characters
  }

  onEmpNameChange() {
    if (this.employeeObj.employeeName) {
      this.employeeObj.employeeName = this.generateUsername(this.employeeObj.employeeName);
    }
  }

  closeModel() {
    if (this.newModel) {
      this.newModel.nativeElement.style.display = "none";
    }
    this.resetForm();
  } 

  resetForm() {
    this.employeeObj = new EmployeeModel();
  }

  onSaveEmployee() {
    if (this.employeeObj.employeeId !== 0) {
      this.onUpdateEmployee();
    } else {
      // Log the current object for debugging
      console.log('Employee object before validation:', this.employeeObj);
      
      // Basic validation with detailed logging
      const validationErrors = [];
      
      if (!this.employeeObj.employeeName || this.employeeObj.employeeName.trim() === '') {
        validationErrors.push('Employee Name is required');
      }

      if (!this.employeeObj.emailId || this.employeeObj.emailId.trim() === '') {
        validationErrors.push('Email is required');
      }
      if (!this.employeeObj.ContactNo || this.employeeObj.ContactNo.trim() === '') {
        validationErrors.push('Contact Number is required');
      }
      if (!this.employeeObj.password || this.employeeObj.password.trim() === '') {
        validationErrors.push('Password is required');
      }
      if (!this.employeeObj.deptId || this.employeeObj.deptId === 0) {
        validationErrors.push('Department is required');
      }
      if (!this.employeeObj.role || this.employeeObj.role.trim() === '') {
        validationErrors.push('Role is required');
      }
      if (!this.employeeObj.gender || this.employeeObj.gender.trim() === '') {
        validationErrors.push('Gender is required');
      }

      if (validationErrors.length > 0) {
        alert("Please fill all required fields:\n" + validationErrors.join('\n'));
        return;
      }

      console.log('Employee object being sent to API:', this.employeeObj);

      this.employeeServices.onSaveNewEmployee(this.employeeObj).subscribe({
        next: (res: any) => {
          console.log('API Response:', res);
          if (res.result) {
            this.getEmployees();
            alert("New employee added successfully");
            this.closeModel();
          } else {
            // Handle validation errors
            if (res.message && typeof res.message === 'object') {
              let errorMessage = "Validation errors:\n";
              Object.keys(res.message).forEach(key => {
                if (Array.isArray(res.message[key])) {
                  errorMessage += `- ${key}: ${res.message[key].join(', ')}
`;
                }
              });
              alert(errorMessage);
            } else {
              alert(res.message || "Error while adding new employee");
            }
          }
        },
        error: (error) => {
          console.error('Error saving employee:', error);
          if (error.error && error.error.message) {
            alert(`Error: ${error.error.message}`);
          } else {
            alert("Error while adding new employee");
          }
        }
      })
    }
  }

  onEdit(item: EmployeeList) {
    this.employeeObj = new EmployeeModel();
    this.employeeObj.employeeId = item.employeeId;
    this.employeeObj.employeeName = item.employeeName;
    this.employeeObj.emailId = item.emailId;
    this.employeeObj.ContactNo = item.contactNo;
    this.employeeObj.deptId = item.deptId;
    this.employeeObj.gender = item.gender;
    this.employeeObj.role = item.role;
    this.openModel();
    const modelTitle = document.getElementById('addEmployeeModelLabel');
    if (modelTitle) {
      modelTitle.innerHTML = 'Edit Employee';
    }
    const saveButton = this.newModel.nativeElement.querySelector('.btn-primary');
    if (saveButton) {
      saveButton.innerHTML = 'Update Employee';
    }
  }

  onDelete(employeeId: number) {
    const isConfirm = confirm('Are you sure you want to delete this employee?');
    if (isConfirm) {
      this.employeeServices.onDeleteEmployee(employeeId).subscribe({
        next: (res: any) => {
          if (res.result) {
            this.getEmployees();
            alert('Employee deleted successfully');
          } else {
            alert(res.message);
          }
        },
        error: (error) => {
          console.error('Error deleting employee:', error);
          alert('Error while deleting employee');
        }
      });
    }
  }

  onUpdateEmployee() {
    this.employeeServices.onUpdateEmployee(this.employeeObj).subscribe({
      next: (res: any) => {
        if (res.result) {
          this.getEmployees();
          alert('Employee updated successfully');
          this.closeModel();
        } else {
          alert(res.message);
        }
      },
      error: (error) => {
        console.error('Error updating employee:', error);
        alert('Error while updating employee');
      }
    });
  }
}