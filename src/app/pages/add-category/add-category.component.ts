import { ChangeDetectionStrategy, Component, inject, signal } from '@angular/core';
import { FormBuilder, FormGroup, ReactiveFormsModule, Validators } from '@angular/forms';
import { Router, RouterLink } from '@angular/router';
import { CategoriesService } from '../../services/categories.service';
import { CreateCategoryRequest } from '../../models/category.model';
import {injectMutation, QueryClient} from '@tanstack/angular-query-experimental';
import {lastValueFrom} from 'rxjs';

@Component({
  selector: 'app-add-category',
  standalone: true,
  imports: [ReactiveFormsModule, RouterLink],
  templateUrl: './add-category.component.html',
  styleUrl: './add-category.component.scss',
  changeDetection: ChangeDetectionStrategy.OnPush
})
export class AddCategoryComponent {
  private readonly fb = inject(FormBuilder);
  private readonly router = inject(Router);
  private readonly categoriesService = inject(CategoriesService);
  private readonly queryClient = inject(QueryClient);

  categoryForm: FormGroup = this.fb.group({
    name: ['', [Validators.required, Validators.minLength(2)]],
    image: ['https://placeimg.com/640/480/any', [Validators.required, Validators.pattern('https?://.+')]]
  });

  isSubmitting = signal(false);

  createCategoryMutation = injectMutation(() => ({
    mutationFn: (categoryData: CreateCategoryRequest) =>
      lastValueFrom(this.categoriesService.createCategory(categoryData)),
    onMutate: () => {
      this.isSubmitting.set(true);
    },
    onSuccess: () => {
      // Invalidate categories query to refresh the list
      this.queryClient.invalidateQueries({ queryKey: ['categories'] });
      this.router.navigate(['/categories']);
    },
    onError: (error: any) => {
      console.error('Error creating category:', error);
      this.isSubmitting.set(false);
    },
    onSettled: () => {
      this.isSubmitting.set(false);
    }
  }));

  onSubmit(): void {
    if (this.categoryForm.valid && !this.isSubmitting()) {
      const formData = this.categoryForm.value as CreateCategoryRequest;
      this.createCategoryMutation.mutate(formData);
    } else {
      this.markFormGroupTouched();
    }
  }

  onCancel(): void {
    this.router.navigate(['/categories']);
  }

  private markFormGroupTouched(): void {
    Object.keys(this.categoryForm.controls).forEach(field => {
      const control = this.categoryForm.get(field);
      control?.markAsTouched();
    });
  }

  getFieldError(fieldName: string): string | null {
    const field = this.categoryForm.get(fieldName);

    if (!field?.touched || !field?.errors) {
      return null;
    }

    if (field.errors['required']) {
      return `${fieldName === 'name' ? 'Название' : 'Изображение'} обязательно для заполнения`;
    }

    if (field.errors['minlength']) {
      return 'Название должно содержать минимум 2 символа';
    }

    if (field.errors['pattern']) {
      return 'Введите корректный URL изображения (http:// или https://)';
    }

    return null;
  }

  handleImageError(event: Event): void {
    const img = event.target as HTMLImageElement;
    img.style.display = 'none';
    console.warn('Failed to load image:', img.src);
  }

  handleImageLoad(event: Event): void {
    const img = event.target as HTMLImageElement;
    img.style.display = 'block';
  }
}
