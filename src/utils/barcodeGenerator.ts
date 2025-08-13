import { v4 as uuidv4 } from 'uuid';

/**
 * Generates a unique barcode identifier.
 * We use the first 8 characters of a UUID for a shorter, yet highly unique ID.
 */
export const generateBarcode = (): string => {
  return uuidv4().substring(0, 8).toUpperCase();
};