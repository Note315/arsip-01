export type AdminLoginState = {
  error?: string;
};

export type ProductFormState = {
  error?: string;
  success?: string;
  fieldErrors?: Record<string, string[] | undefined>;
  values?: ProductFormValues;
};

export type ProductFormValues = {
  title: string;
  price: string;
  originalPrice: string;
  category: string;
  condition: string;
  usageDuration: string;
  completeness: string;
  defectsNote: string;
  description: string;
  location: string;
  status: string;
  published: boolean;
};

export type AdminMutationState = {
  error?: string;
  success?: string;
};
