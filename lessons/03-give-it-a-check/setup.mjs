// Lesson 3 builds the rate limiter from SPEC.md. If you skipped lesson 2, this gives you a spec to start from.
export default function setup(h) {
  if (!h.exists('SPEC.md')) {
    h.write('SPEC.md', h.read('lessons/03-give-it-a-check/SPEC.example.md'));
  }
}
