export interface LocalizedText {
  en: string;
  ar: string;
}

export interface StoreSettings {
  storeName: string;
  announcement: LocalizedText;
  contact: {
    phone: string;
    email: string;
    supportEmail: string;
    address: LocalizedText;
  };
  social: {
    facebook: string;
    instagram: string;
    twitter: string;
  };
  currency: string;
  shippingFee: number;
  freeShippingThreshold: number;
  defaultLanguage: 'en' | 'ar';
}

export const DEFAULT_SETTINGS: StoreSettings = {
  storeName: 'Exclusive',
  announcement: {
    en: 'Summer Sale For All Swim Suits And Free Express Delivery - OFF 50%!',
    ar: 'تخفيضات الصيف على جميع ملابس السباحة مع توصيل سريع مجاني - خصم 50%!',
  },
  contact: {
    phone: '+88015-88888-9999',
    email: 'customer@exclusive.com',
    supportEmail: 'support@exclusive.com',
    address: {
      en: '111 Bijoy sarani, Dhaka, DH 1515, Bangladesh.',
      ar: '111 بيجوي ساراني، دكا، DH 1515، بنغلاديش.',
    },
  },
  social: { facebook: '', instagram: '', twitter: '' },
  currency: '$',
  shippingFee: 0,
  freeShippingThreshold: 140,
  defaultLanguage: 'en',
};
