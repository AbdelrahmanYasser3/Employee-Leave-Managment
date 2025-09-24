import { Component, inject } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { LoginModel } from '../../model/Employee.model';
import { employeeServices } from '../../services/employee';
import { Router } from '@angular/router';
@Component({
  selector: 'app-login',
  imports: [FormsModule],
  templateUrl: './login.html',
  styleUrl: './login.css'
})
export class Login {

  loginObj: LoginModel = new LoginModel();

  employeeServices = inject(employeeServices)
  router = inject(Router);

  onLogin() {
    this.employeeServices.onLogin(this.loginObj).subscribe({
      next: (result: any) => {
        if (result.result) {
          localStorage.setItem('token', result.token);
          localStorage.setItem('user', JSON.stringify(result.user));
          this.router.navigateByUrl("/dashboard")
        }else{
          alert('Login failed: ' + result.message);
          this.router.navigate(['/login']);
        }

      },
      error: (error) => {
        console.error('Login failed', error);
      }
    });
  }




}
