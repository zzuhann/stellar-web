export type FormData = {
  name: string;
  email: string;
  message: string;
};

export type FormErrors = Partial<Record<keyof FormData, string>>;

export function validate(data: FormData, prefill: string): FormErrors {
  const errors: FormErrors = {};
  if (!data.name.trim()) errors.name = '請輸入暱稱';
  if (!data.email.trim()) {
    errors.email = '請輸入 email';
  } else if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(data.email)) {
    errors.email = '請輸入正確的 email 格式';
  }
  const message = data.message.trim();
  if (!message) errors.message = '請輸入內容';
  // The report template alone says nothing about what is wrong
  else if (prefill && message === prefill.trim()) errors.message = '請寫下哪裡有誤';
  return errors;
}
