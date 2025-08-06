import { Component, Input, OnInit } from '@angular/core';
import { FormArray, FormBuilder, FormGroup, Validators } from '@angular/forms';
import { debounceTime, map, Observable, startWith } from 'rxjs';
import { ReactiveFormsModule } from '@angular/forms';
import { HttpClient } from '@angular/common/http';
import { CommonModule } from '@angular/common';


interface Skill {
  id: number;
  name: string;
  notes: string;
}

@Component({
  selector: 'app-skills',
  imports: [ReactiveFormsModule, CommonModule],
  templateUrl: './skills.component.html',
  styleUrl: './skills.component.scss'
})
export class SkillsComponent implements OnInit {
 skillsForm!: FormGroup;
  skillsList: string[] = [];
  addedSkills: Skill[] = [];
  editingSkillId: number | null = null;
  nextId = 1;

  constructor(private fb: FormBuilder, private http: HttpClient) {}

  ngOnInit(): void {
    this.initForm();
    this.loadSkillsFromJson();
    
    // Add some sample skills for demonstration
    this.addedSkills = [
      { id: 1, name: 'Angular', notes: 'Frontend framework experience' },
      { id: 2, name: 'React', notes: 'Component-based development' },
      { id: 3, name: 'C#', notes: 'Backend development with C#' }
    ];
    this.nextId = 4;
  }

  initForm(): void {
    this.skillsForm = this.fb.group({
      skill: ['', Validators.required],
      notes: ['']
    });
  }

  loadSkillsFromJson(): void {
    this.http.get<{skills: string[]}>('assets/data/skills.json')
      .subscribe({
        next: (data) => {
          this.skillsList = data.skills;
        },
        error: (error) => {
          console.error('Error loading skills:', error);
          // Fallback to default skills if JSON loading fails
          this.skillsList = ['Angular', 'React', 'Vue JS', 'Next JS', 'DotNet', 'Java', 'Python', 'JavaScript', 'TypeScript', 'Node.js'];
        }
      });
  }

  addSkill(): void {
    if (this.skillsForm.valid) {
      const formValue = this.skillsForm.value;
      
      if (this.editingSkillId !== null) {
        // Update existing skill
        const index = this.addedSkills.findIndex(skill => skill.id === this.editingSkillId);
        if (index !== -1) {
          this.addedSkills[index] = {
            id: this.editingSkillId,
            name: formValue.skill,
            notes: formValue.notes
          };
        }
        this.editingSkillId = null;
      } else {
        // Add new skill
        this.addedSkills.push({
          id: this.nextId++,
          name: formValue.skill,
          notes: formValue.notes
        });
      }
      
      this.skillsForm.reset();
    }
  }

  editSkill(skill: Skill): void {
    this.editingSkillId = skill.id;
    this.skillsForm.patchValue({
      skill: skill.name,
      notes: skill.notes
    });
  }

  deleteSkill(skillId: number): void {
    this.addedSkills = this.addedSkills.filter(skill => skill.id !== skillId);
    if (this.editingSkillId === skillId) {
      this.cancelEdit();
    }
  }

  cancelEdit(): void {
    this.editingSkillId = null;
    this.skillsForm.reset();
  }

  getButtonText(): string {
    return this.editingSkillId !== null ? 'Update' : 'Add';
  }

  // Method to get all added skills for parent component
  getAddedSkills(): Skill[] {
    return this.addedSkills;
  }

  // Method to check if at least one skill is added
  hasSkills(): boolean {
    return this.addedSkills.length > 0;
  }
}

  