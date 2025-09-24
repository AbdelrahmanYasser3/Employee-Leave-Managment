import { HttpClient } from '@angular/common/http';
import { Injectable } from '@angular/core';
import { map, Observable, pipe } from 'rxjs';
import { ApiResponse } from '../model/Employee.model';

@Injectable({
  providedIn: 'root'
})
export class employeeServices {
  constructor(private http: HttpClient) { }
  onLogin(object: any) {
    return this.http.post("https://freeapi.miniprojectideas.com/api/EmployeeLeave/Login", object);
  }


  getAllEmployees(): Observable<ApiResponse> {
    return this.http.get<ApiResponse>("https://freeapi.miniprojectideas.com/api/EmployeeLeave/GetEmployees");
  }

  
  getDept(){
    return this.http.get("https://freeapi.miniprojectideas.com/api/EmployeeLeave/GetDepartments").pipe(
      map((res : any)=> res.data)
    );
  }

    getRoles(){
    return this.http.get("https://freeapi.miniprojectideas.com/api/EmployeeLeave/GetAllRoles").pipe(
      map((res : any)=> res.data)
    );
  }

   onSaveNewEmployee(object: any) {
    return this.http.post("https://freeapi.miniprojectideas.com/api/EmployeeLeave/CreateEmployee", object);
  }

  onUpdateEmployee(object: any) {
    return this.http.put("https://freeapi.miniprojectideas.com/api/EmployeeLeave/UpdateEmployee", object);
  }

  onDeleteEmployee(id: number) {
    return this.http.delete("https://freeapi.miniprojectideas.com/api/EmployeeLeave/DeleteEmployee?empId=" + id);
  }

}