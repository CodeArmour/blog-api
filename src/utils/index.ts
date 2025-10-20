/**
 * Genetrate a random username (e.g. "user-abc1234")
 */

import { title } from "process";

export const generateRandomUsername = (): string => {
  const usernamePrefix = "user-";
  const randomChars = Math.random().toString(36).slice(2); // Generate random alphanumeric string

  const username = usernamePrefix + randomChars;
  
  return username;
};

/**
 * Generate slug
 */
export const genSlug = (title: string): string => {
  const slug = title
  .toLowerCase()
  .trim()
  .replace(/[^a-z0-9]\s-/g,'')
  .replace(/\s+/g,'-')
  .replace(/-+/g, '-');

  const randomChars = Math.random().toString(36).slice(2);
  const uniqueSlug = `${slug}-${randomChars}`;

  return uniqueSlug;
}