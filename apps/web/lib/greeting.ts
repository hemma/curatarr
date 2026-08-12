/**
 * Tiny example of testable domain logic living in lib/. Replace with real code;
 * kept only so the template ships a passing unit test and a coverage floor.
 */
export function greeting(name: string): string {
  const trimmed = name.trim();
  if (trimmed === '') {
    return 'Hello, stranger';
  }
  return `Hello, ${trimmed}`;
}
