export type AdminLoginState = {
  error?: string;
};

export type ProductFormState = {
  error?: string;
  success?: string;
  fieldErrors?: Record<string, string[] | undefined>;
};

export type AdminMutationState = {
  error?: string;
  success?: string;
};
