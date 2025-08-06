import { Component, OnInit, ViewChild } from '@angular/core';
import { AbstractControl, FormBuilder, FormGroup, ValidationErrors, ValidatorFn, Validators } from '@angular/forms';
import { ReactiveFormsModule } from '@angular/forms';
import { DepartmentsComponent } from "../departments/departments.component";
import { SkillsComponent } from "../skills/skills.component";
import { debounceTime } from 'rxjs';
import { EmployeeService } from '../../services/employee.service';
import { Employee } from '../../model/employee';

@Component({
  selector: 'app-employee-registration',
  imports: [ReactiveFormsModule, DepartmentsComponent, SkillsComponent],
  templateUrl: './employee-registration.component.html',
  styleUrl: './employee-registration.component.scss'
})

export class EmployeeRegistrationComponent implements OnInit {
  @ViewChild(DepartmentsComponent) departmentsComponent!: DepartmentsComponent;
  @ViewChild(SkillsComponent) skillsComponent!: SkillsComponent;

  registrationForm!: FormGroup;
  isSubmitting: boolean = false;
  formStatus: any;
  employeeCode = '';
  submitMessage = '';
  submitMessageType = ''; // 'success' or 'error'
  
  departments = ['IT', 'HR', 'Marketing', 'Accounting'];
  skillsList = ['Angular', 'NextJS', 'Vue.JS', 'React'];

  constructor(private fb: FormBuilder, private employeeService: EmployeeService) {
    this.registrationForm = this.fb.group({
      firstName: ['', [Validators.required, Validators.minLength(3), Validators.pattern(/^[a-zA-Z\s]+$/)]],
      lastName: ['', [Validators.required, Validators.minLength(3), Validators.pattern(/^[a-zA-Z\s]+$/)]],
      email: ['', [Validators.required, Validators.email]],
      phoneNumber: ['', [Validators.required, Validators.pattern(/^[+]?[1-9]\d{9}$/)]],
      dob: ['', Validators.required],
      joiningDate: ['', Validators.required],
      employeeCode: [{value: '', disabled: true}]
    }, { validators: this.joiningDateAfterDobValidator });
  }

  ngOnInit(): void {
    console.log(this.registrationForm);
  }

  // Validator for joiningDate > dob
  joiningDateAfterDobValidator: ValidatorFn = (control: AbstractControl): ValidationErrors | null => {
    const dob = control.get('dob')?.value;
    const joiningDate = control.get('joiningDate')?.value;
    
    if (!dob || !joiningDate) return null;

    const dobDate = new Date(dob);
    const joinDate = new Date(joiningDate);

    return joinDate > dobDate ? null : { joiningDateInvalid: true };
  };

  generateEmployeeCode() {
    const firstName = this.registrationForm.get('firstName')?.value;
    const lastName = this.registrationForm.get('lastName')?.value;

    if (firstName && lastName && firstName.length >= 3 && lastName.length >= 3) {
      const first = firstName.substring(0, 3).toUpperCase();
      const last = lastName.slice(-3).toUpperCase();
      const random = Math.floor(10000 + Math.random() * 90000);
      this.employeeCode = `${first}_${last}_${random}`;
      this.registrationForm.get('employeeCode')?.setValue(this.employeeCode);
    }
  }

  onSubmit() {
    if (this.registrationForm.valid) {
      // Generate employee code only when submitting
      this.generateEmployeeCode();
      
      this.isSubmitting = true;
      this.submitMessage = '';
      this.submitMessageType = '';

      // Get the form value and enable the employeeCode field to get its value
      const formValue = this.registrationForm.getRawValue();   //getRawValue()--> it will always retrive form value including disable controls.
      
      // Get departments and skills data from child components
      const departmentData = this.departmentsComponent ? {
        department: this.departmentsComponent.selectedDepartment,
        subDepartment: this.departmentsComponent.selectedSubDepartment
      } : { department: '', subDepartment: '' };

      const skillsData = this.skillsComponent ? this.skillsComponent.getAddedSkills() : [];
      
      // Create a comprehensive data object with all form data
      const allFormData = {
        basicInfo: {
          firstName: formValue.firstName,
          lastName: formValue.lastName,
          email: formValue.email,
          phoneNumber: formValue.phoneNumber,
          dateOfBirth: formValue.dob,
          joiningDate: formValue.joiningDate,
          employeeCode: formValue.employeeCode
        },
        departmentInfo: departmentData,
        skills: skillsData,
        formStatus: {
          isSubmitting: this.isSubmitting,
          employeeCode: this.employeeCode,
          timestamp: new Date().toISOString()
        }
      };

      // Log all the form data to console
      console.log('=== EMPLOYEE REGISTRATION FORM DATA ===');
      console.log('Complete Form Data:', allFormData);
      console.log('Basic Information:', allFormData.basicInfo);
      console.log('Department Information:', allFormData.departmentInfo);
      console.log('Skills:', allFormData.skills);
      console.log('Form Status:', allFormData.formStatus);
      console.log('=====================================');

      // Create employee data for service
      const employeeData: Employee = {
        firstName: formValue.firstName,
        lastName: formValue.lastName,
        email: formValue.email,
        phoneNumber: formValue.phoneNumber,
        birthDate: formValue.dob,
        joiningDate: formValue.joiningDate,
        employeeCode: formValue.employeeCode,
        department: departmentData.department,
        subDepartment: departmentData.subDepartment
      };

      this.employeeService.submitEmployee(employeeData).subscribe({
        next: (response) => {
          this.isSubmitting = false;
          this.submitMessage = 'Employee registered successfully!';
          this.submitMessageType = 'success';
          
          // Show alert box for successful submission
          alert('Form submitted successfully! Employee has been registered.');
          
          console.log('Employee submitted successfully:', response);
        },
        error: (error) => {
          this.isSubmitting = false;
          this.submitMessage = 'Error registering employee. Please try again.';
          this.submitMessageType = 'error';
          console.error('Error submitting employee:', error);
          
          // Show alert box for error
          // alert('Error submitting form. Please try again.');
        }
      });
    } else {
      this.markFormGroupTouched();
      alert('Please fill all required fields correctly before submitting.');
    }
  }

  resetForm() {
    this.registrationForm.reset();
    this.employeeCode = '';
    this.submitMessage = '';
    this.submitMessageType = '';
    this.isSubmitting = false;
    
    // Reset form to initial state
    this.registrationForm.patchValue({
      firstName: '',
      lastName: '',
      email: '',
      phoneNumber: '',
      dob: '',
      joiningDate: '',
      employeeCode: ''
    });

    // Reset child components if they exist
    if (this.departmentsComponent) {
      this.departmentsComponent.selectedDepartment = '';
      this.departmentsComponent.selectedSubDepartment = '';
      this.departmentsComponent.subDepartments = [];
    }

    if (this.skillsComponent) {
      this.skillsComponent.addedSkills = [];
      this.skillsComponent.skillsForm.reset();
      this.skillsComponent.editingSkillId = null;
    }
  }

  // Helper method to mark all form controls as touched
  markFormGroupTouched() {
    Object.keys(this.registrationForm.controls).forEach(key => {
      const control = this.registrationForm.get(key);
      control?.markAsTouched();
    });
  }
}
