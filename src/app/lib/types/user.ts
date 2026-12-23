export interface SavedAddress {
  _id: string;
  label: string;
  details: string;
  phone: string;
  city: string;
  postalCode: string;
  isDefault: boolean;
}

export type AddressInput = Omit<SavedAddress, '_id' | 'isDefault'> & { isDefault?: boolean };

export interface User {
  age: number;
  createdAt: string;
  deletedAt: null;
  email: string;
  gender?: 'Male' | 'Female';
  nameDetails: { firstName: string; maidenName: string; lastName: string };
  password?: string;
  role?: 'user' | 'admin';
  addresses?: SavedAddress[];
  updatedAt: string;
  __v: number;
  _id: string;
}

export interface ProfileForm {
  firstName: string;
  maidenName: string;
  lastName: string;
  age: number | null;
  gender: 'Male' | 'Female' | '';
}

export interface PasswordForm {
  currentPassword: string;
  newPassword: string;
  confirmPassword: string;
}
