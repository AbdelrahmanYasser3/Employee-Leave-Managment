import { CommonModule } from '@angular/common';
import { Component, OnInit } from '@angular/core';
import { employeeServices } from '../../services/employee';

@Component({
  selector: 'app-dashboard',
  imports: [CommonModule],
  templateUrl: './dashboard.html',
  styleUrl: './dashboard.css'
})
export class Dashboard implements OnInit {
  employeeCount: number = 0;
  employeeList: any[] = [];

  constructor(private empService: employeeServices) { }

  ngOnInit(): void {
    this.loadAllEmployee();
  }

  loadAllEmployee() {
    this.empService.getAllEmployees().subscribe((res: any) => {
      this.employeeList = res.data;
      this.employeeCount = this.employeeList.length;
    })
  }
}
