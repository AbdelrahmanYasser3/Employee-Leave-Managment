import { Component, ElementRef, OnInit, ViewChild, inject } from '@angular/core';
import { AsyncPipe, CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { employeeServices } from '../../services/employee';

@Component({
  selector: 'app-leave',
  standalone: true,
  imports: [CommonModule, FormsModule],
  templateUrl: './leave.html',
  styleUrl: './leave.css'
})
export class Leave implements OnInit {
  private employeeServices = inject(employeeServices);

  @ViewChild("leaveModal") leaveModal!: ElementRef;
  @ViewChild("approvalModal") approvalModal!: ElementRef;

  // Data properties
  leaveRequests: any[] = [];
  employees: any[] = [];
  leaveTypes: any[] = [];
  departments: any[] = [];
  
  // Form objects
  leaveRequest: any = {
    employeeId: 0,
    leaveTypeId: 0,
    fromDate: '',
    toDate: '',
    reason: '',
    status: 'Pending'
  };

  selectedLeave: any = null;
  isLoading = false;

  // Statistics
  stats = {
    total: 0,
    pending: 0,
    approved: 0,
    rejected: 0
  };

  ngOnInit(): void {
    this.loadData();
  }

  loadData() {
    this.isLoading = true;
    // Load employees, leave types, and existing leave requests
    this.loadEmployees();
    this.loadLeaveTypes();
    this.loadLeaveRequests();
  }

  loadEmployees() {
    this.employeeServices.getAllEmployees().subscribe({
      next: (response: any) => {
        if (response && response.data) {
          this.employees = response.data;
        }
      },
      error: (error) => {
        console.error('Error loading employees:', error);
      }
    });
  }

  loadLeaveTypes() {
    // Mock data for leave types - replace with actual API call
    this.leaveTypes = [
      { id: 1, name: 'Annual Leave', days: 21 },
      { id: 2, name: 'Sick Leave', days: 10 },
      { id: 3, name: 'Personal Leave', days: 5 },
      { id: 4, name: 'Maternity Leave', days: 90 },
      { id: 5, name: 'Paternity Leave', days: 14 }
    ];
  }

  loadLeaveRequests() {
    // Mock data for leave requests - replace with actual API call
    this.leaveRequests = [
      {
        id: 1,
        employeeName: 'John Doe',
        employeeId: 1,
        leaveType: 'Annual Leave',
        fromDate: '2024-01-15',
        toDate: '2024-01-17',
        reason: 'Family vacation',
        status: 'Pending',
        days: 3,
        submittedDate: '2024-01-10'
      },
      {
        id: 2,
        employeeName: 'Jane Smith',
        employeeId: 2,
        leaveType: 'Sick Leave',
        fromDate: '2024-01-20',
        toDate: '2024-01-21',
        reason: 'Not feeling well',
        status: 'Approved',
        days: 2,
        submittedDate: '2024-01-18'
      },
      {
        id: 3,
        employeeName: 'Mike Johnson',
        employeeId: 3,
        leaveType: 'Personal Leave',
        fromDate: '2024-01-25',
        toDate: '2024-01-25',
        reason: 'Personal appointment',
        status: 'Rejected',
        days: 1,
        submittedDate: '2024-01-22'
      }
    ];
    this.calculateStats();
    this.isLoading = false;
  }

  calculateStats() {
    this.stats.total = this.leaveRequests.length;
    this.stats.pending = this.leaveRequests.filter(req => req.status === 'Pending').length;
    this.stats.approved = this.leaveRequests.filter(req => req.status === 'Approved').length;
    this.stats.rejected = this.leaveRequests.filter(req => req.status === 'Rejected').length;
  }

  openLeaveModal() {
    if (this.leaveModal) {
      this.leaveModal.nativeElement.style.display = "block";
      this.resetLeaveForm();
    }
  }

  closeLeaveModal() {
    if (this.leaveModal) {
      this.leaveModal.nativeElement.style.display = "none";
    }
  }

  openApprovalModal(leave: any) {
    this.selectedLeave = leave;
    if (this.approvalModal) {
      this.approvalModal.nativeElement.style.display = "block";
    }
  }

  closeApprovalModal() {
    if (this.approvalModal) {
      this.approvalModal.nativeElement.style.display = "none";
      this.selectedLeave = null;
    }
  }

  resetLeaveForm() {
    this.leaveRequest = {
      employeeId: 0,
      leaveTypeId: 0,
      fromDate: '',
      toDate: '',
      reason: '',
      status: 'Pending'
    };
  }

  calculateDays() {
    if (this.leaveRequest.fromDate && this.leaveRequest.toDate) {
      const from = new Date(this.leaveRequest.fromDate);
      const to = new Date(this.leaveRequest.toDate);
      const diffTime = Math.abs(to.getTime() - from.getTime());
      const diffDays = Math.ceil(diffTime / (1000 * 60 * 60 * 24)) + 1;
      return diffDays;
    }
    return 0;
  }

  submitLeaveRequest() {
    if (!this.validateLeaveForm()) {
      return;
    }

    const newLeave = {
      id: this.leaveRequests.length + 1,
      employeeName: this.employees.find(emp => emp.employeeId === this.leaveRequest.employeeId)?.employeeName || 'Unknown',
      employeeId: this.leaveRequest.employeeId,
      leaveType: this.leaveTypes.find(type => type.id === this.leaveRequest.leaveTypeId)?.name || 'Unknown',
      fromDate: this.leaveRequest.fromDate,
      toDate: this.leaveRequest.toDate,
      reason: this.leaveRequest.reason,
      status: 'Pending',
      days: this.calculateDays(),
      submittedDate: new Date().toISOString().split('T')[0]
    };

    this.leaveRequests.unshift(newLeave);
    this.calculateStats();
    this.closeLeaveModal();
    alert('Leave request submitted successfully!');
  }

  validateLeaveForm(): boolean {
    if (!this.leaveRequest.employeeId) {
      alert('Please select an employee');
      return false;
    }
    if (!this.leaveRequest.leaveTypeId) {
      alert('Please select a leave type');
      return false;
    }
    if (!this.leaveRequest.fromDate) {
      alert('Please select from date');
      return false;
    }
    if (!this.leaveRequest.toDate) {
      alert('Please select to date');
      return false;
    }
    if (!this.leaveRequest.reason.trim()) {
      alert('Please enter a reason');
      return false;
    }
    if (new Date(this.leaveRequest.fromDate) > new Date(this.leaveRequest.toDate)) {
      alert('From date cannot be after to date');
      return false;
    }
    return true;
  }

  approveLeave() {
    if (this.selectedLeave) {
      this.selectedLeave.status = 'Approved';
      this.calculateStats();
      this.closeApprovalModal();
      alert('Leave request approved!');
    }
  }

  rejectLeave() {
    if (this.selectedLeave) {
      this.selectedLeave.status = 'Rejected';
      this.calculateStats();
      this.closeApprovalModal();
      alert('Leave request rejected!');
    }
  }

  deleteLeave(leaveId: number) {
    if (confirm('Are you sure you want to delete this leave request?')) {
      this.leaveRequests = this.leaveRequests.filter(req => req.id !== leaveId);
      this.calculateStats();
      alert('Leave request deleted successfully!');
    }
  }

  getStatusBadgeClass(status: string): string {
    switch (status) {
      case 'Pending': return 'badge bg-warning';
      case 'Approved': return 'badge bg-success';
      case 'Rejected': return 'badge bg-danger';
      default: return 'badge bg-secondary';
    }
  }

  getEmployeeName(employeeId: number): string {
    const employee = this.employees.find(emp => emp.employeeId === employeeId);
    return employee ? employee.employeeName : 'Unknown';
  }
}
