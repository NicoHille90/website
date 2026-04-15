export const CUSTOMER_COOKIE_NAME = "nh_customer_access";

export function isValidCustomerPassword(password: string) {
  const expected = process.env.CUSTOMER_AREA_PASSWORD;
  if (expected == null || expected === "") return false;
  return password === expected;
}
