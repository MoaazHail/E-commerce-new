import { Component, computed, effect, inject, input, OnDestroy, output, signal, untracked } from '@angular/core';
import { FormControl, FormGroup, Validators } from '@angular/forms';
import { finalize } from 'rxjs';
import { ProductService } from '../../../core/services/poduct.service';
import { NotifyService } from '../../../core/services/notify.service';
import { Product } from '../../../lib/types/product';
import { Categories } from '../../../lib/types/category';
import { resolveImageUrl } from '../../pipes/image-url.pipe';

type ImageMode = 'upload' | 'url';

const MAX_IMAGE_SIZE = 2 * 1024 * 1024; // must match the backend limit
const IMAGE_TYPES = ['image/jpeg', 'image/png', 'image/webp', 'image/gif'];

/**
 * Add / edit product form (dashboard). Pass [product]="null" to add a new one.
 * The form is fully reset every time the input changes, so no data leaks between
 * "Edit" and "Add".
 */
@Component({
  selector: 'app-product-form',
  standalone: false,
  templateUrl: './product-form.html',
  styleUrl: './product-form.css',
})
export class ProductForm implements OnDestroy {
  private _productService = inject(ProductService);
  private _notify = inject(NotifyService);

  product = input<Product | null>(null);
  categories = input<Categories[]>([]);

  saved = output<Product>();
  cancelled = output<void>();

  isEdit = computed(() => !!this.product());
  saving = signal(false);
  errorApi = signal<string | null>(null);

  imageMode = signal<ImageMode>('upload');
  imageFile = signal<File | null>(null);
  imageError = signal<string | null>(null);
  preview = signal<string | null>(null);
  private _objectUrl: string | null = null;

  form = new FormGroup({
    name: new FormControl('', { nonNullable: true, validators: [Validators.required] }),
    description: new FormControl('', { nonNullable: true, validators: [Validators.required] }),
    category: new FormControl('', { nonNullable: true, validators: [Validators.required] }),
    price: new FormControl<number | null>(null, [Validators.required, Validators.min(0)]),
    stock: new FormControl<number | null>(null, [Validators.required, Validators.min(0)]),
    imageUrl: new FormControl('', { nonNullable: true, validators: [Validators.pattern(/^https?:\/\/.+/i)] }),
  });

  constructor() {
    effect(() => {
      const product = this.product();
      untracked(() => this.resetForm(product));
    });

    // Old products may store the category with a different case ("groceries" vs "Groceries")
    effect(() => {
      const categories = this.categories();
      untracked(() => {
        const control = this.form.controls.category;
        const match = categories.find((c) => c.name.toLowerCase() === control.value.toLowerCase());
        if (match && match.name !== control.value) control.setValue(match.name);
      });
    });
  }

  ngOnDestroy(): void {
    this.revokePreview();
  }

  hasError(control: keyof typeof this.form.controls, error = 'required'): boolean {
    const c = this.form.controls[control];
    return c.hasError(error) && (c.dirty || c.touched);
  }

  setImageMode(mode: ImageMode) {
    this.imageMode.set(mode);
    this.imageError.set(null);
    this.updatePreviewFromState();
  }

  onFileSelected(event: Event) {
    const file = (event.target as HTMLInputElement).files?.[0] ?? null;
    this.imageError.set(null);

    if (file && !IMAGE_TYPES.includes(file.type)) {
      this.imageError.set('productForm.imageTypeError');
      return;
    }
    if (file && file.size > MAX_IMAGE_SIZE) {
      this.imageError.set('productForm.imageSizeError');
      return;
    }

    this.imageFile.set(file);
    this.updatePreviewFromState();
  }

  onUrlChange() {
    this.updatePreviewFromState();
  }

  removeSelectedFile(input: HTMLInputElement) {
    input.value = '';
    this.imageFile.set(null);
    this.updatePreviewFromState();
  }

  submit() {
    if (this.form.invalid || this.imageError()) {
      this.form.markAllAsTouched();
      return;
    }

    this.saving.set(true);
    this.errorApi.set(null);

    const request = this.isEdit()
      ? this._productService.updateProduct(this.toFormData(), this.product()!._id)
      : this._productService.addProduct(this.toFormData());

    request.pipe(finalize(() => this.saving.set(false))).subscribe({
      next: (payload) => {
        this._notify.success(this.isEdit() ? 'productForm.updated' : 'productForm.added');
        this.saved.emit(payload.data);
      },
      error: (err) => this.errorApi.set(err?.error?.message || 'common.somethingWrong'),
    });
  }

  private toFormData(): FormData {
    const { name, description, category, price, stock, imageUrl } = this.form.getRawValue();
    const data = new FormData();
    data.append('name', name.trim());
    data.append('description', description.trim());
    data.append('category', category);
    data.append('price', String(price));
    data.append('stock', String(stock));

    const file = this.imageFile();
    if (this.imageMode() === 'upload' && file) data.append('image', file);
    if (this.imageMode() === 'url' && imageUrl.trim()) data.append('imageUrl', imageUrl.trim());
    return data;
  }

  private resetForm(product: Product | null) {
    const isExternal = !!product?.image && /^https?:\/\//i.test(product.image);

    const category = product?.category ?? '';
    const knownCategory = this.categories().find((c) => c.name.toLowerCase() === category.toLowerCase());

    this.form.reset({
      name: product?.name ?? '',
      description: product?.description ?? '',
      category: knownCategory?.name ?? category,
      price: product?.price ?? null,
      stock: product?.stock ?? null,
      imageUrl: isExternal ? product!.image : '',
    });
    this.imageMode.set(isExternal ? 'url' : 'upload');
    this.imageFile.set(null);
    this.imageError.set(null);
    this.errorApi.set(null);
    this.updatePreviewFromState();
  }

  private updatePreviewFromState() {
    this.revokePreview();
    const file = this.imageFile();
    const url = this.form.controls.imageUrl;

    if (this.imageMode() === 'upload' && file) {
      this._objectUrl = URL.createObjectURL(file);
      this.preview.set(this._objectUrl);
    } else if (this.imageMode() === 'url' && url.value && url.valid) {
      this.preview.set(url.value);
    } else {
      // Fall back to the current product image
      this.preview.set(this.product()?.image ? resolveImageUrl(this.product()!.image) : null);
    }
  }

  private revokePreview() {
    if (this._objectUrl) URL.revokeObjectURL(this._objectUrl);
    this._objectUrl = null;
  }
}
