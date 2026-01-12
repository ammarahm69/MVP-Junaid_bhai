// LocalStorage utilities for data persistence

const STORAGE_KEYS = {
  PRODUCTS: 'products',
  CUSTOMERS: 'customers',
  SALES: 'sales',
  PAYMENTS: 'payments',
  INVOICE_COUNTER: 'invoice_counter'
};

// Generic storage functions
export const getStorage = (key, defaultValue = []) => {
  try {
    const item = localStorage.getItem(key);
    return item ? JSON.parse(item) : defaultValue;
  } catch (error) {
    console.error(`Error reading from localStorage (${key}):`, error);
    return defaultValue;
  }
};

export const setStorage = (key, value) => {
  try {
    localStorage.setItem(key, JSON.stringify(value));
  } catch (error) {
    console.error(`Error writing to localStorage (${key}):`, error);
  }
};

// Products
export const getProducts = () => getStorage(STORAGE_KEYS.PRODUCTS);
export const saveProducts = (products) => setStorage(STORAGE_KEYS.PRODUCTS, products);

// Customers
export const getCustomers = () => getStorage(STORAGE_KEYS.CUSTOMERS);
export const saveCustomers = (customers) => setStorage(STORAGE_KEYS.CUSTOMERS, customers);

// Sales
export const getSales = () => getStorage(STORAGE_KEYS.SALES);
export const saveSales = (sales) => setStorage(STORAGE_KEYS.SALES, sales);

// Payments
export const getPayments = () => getStorage(STORAGE_KEYS.PAYMENTS);
export const savePayments = (payments) => setStorage(STORAGE_KEYS.PAYMENTS, payments);

// Invoice counter
export const getInvoiceCounter = () => {
  const counter = getStorage(STORAGE_KEYS.INVOICE_COUNTER, 0);
  return typeof counter === 'number' ? counter : 0;
};

export const incrementInvoiceCounter = () => {
  const counter = getInvoiceCounter() + 1;
  setStorage(STORAGE_KEYS.INVOICE_COUNTER, counter);
  return counter;
};

export const generateInvoiceNumber = () => {
  const counter = incrementInvoiceCounter();
  const date = new Date();
  const year = date.getFullYear();
  const month = String(date.getMonth() + 1).padStart(2, '0');
  return `INV-${year}${month}-${String(counter).padStart(4, '0')}`;
};
