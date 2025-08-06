import { Component, Output, EventEmitter } from '@angular/core';

@Component({
  selector: 'app-departments',
  imports: [],
  templateUrl: './departments.component.html',
  styleUrl: './departments.component.scss'
})
export class DepartmentsComponent {
  departments = [
    { name: 'IT', subs: ['Backend', 'Frontend', 'QA'] },
    { name: 'HR', subs: ['Hiring', 'Administration'] },
    { name: 'Marketing', subs: [] },
    { name: 'Accounting', subs: [] }
  ];
  selectedDepartment: string = '';
  subDepartments: string[] = [];
  selectedSubDepartment: string = '';

  @Output() departmentChange = new EventEmitter<{ department: string, subDepartment: string }>();

  onDepartmentRadioChange(departmentName: string) {
    this.selectedDepartment = departmentName;
    const found = this.departments.find(dep => dep.name === departmentName);
    if (found) {
      this.subDepartments = [...found.subs];
    } else {
      this.subDepartments = [];
    }
    this.selectedSubDepartment = '';
    this.emitChange();
    
  }

  onSubDepartmentRadioChange(subDepartmentName: string) {
    this.selectedSubDepartment = subDepartmentName;
    this.emitChange();
  }

  onSubDepartmentChange(event: Event) {
    this.selectedSubDepartment = (event.target as HTMLSelectElement).value;
    this.emitChange();
  }

  emitChange() {
    this.departmentChange.emit({
      department: this.selectedDepartment,
      subDepartment: this.selectedSubDepartment
    });
  }
}
