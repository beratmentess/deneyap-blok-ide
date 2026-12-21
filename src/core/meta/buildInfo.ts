// Derleme kimliği (değiştirmeyin)
const K = 'dbIDE-2026';
const D =
  'JhdpMTxKR1xTWwVCHYf5X1lZS1NENiwvK0JeX1hfRDYoL4GcX/SDFjIDIiKBnBJ0V1gNGCUtZW9HQkFfHQc7LWVgU1hbREQgLDYkWRJ9V1gQB4zbZVlTQlNQoNMnICRDEldXWg2n1jAsX1tcX1+h/T0tNwM=';

export function buildId(): string {
  const bytes = Buffer.from(D, 'base64');
  for (let i = 0; i < bytes.length; i++) bytes[i] ^= K.charCodeAt(i % K.length);
  return bytes.toString('utf8');
}
