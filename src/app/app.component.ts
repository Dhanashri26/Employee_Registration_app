import { Component } from '@angular/core';
import { RouterOutlet } from '@angular/router';
import { EmployeeRegistrationComponent } from "./components/employee-registration/employee-registration.component";


@Component({
  selector: 'app-root',
  imports: [EmployeeRegistrationComponent],
  templateUrl: './app.component.html',
  styleUrl: './app.component.scss'
})
export class AppComponent {
  title = 'employee_registration_app';
}
