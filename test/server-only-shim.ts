// Stands in for the "server-only" package in tests. That package's default
// export unconditionally throws outside a bundler that applies its
// "react-server" export condition (Next.js does; plain Node/Vitest doesn't),
// so importing modules that start with `import "server-only"` would
// otherwise fail immediately here even though nothing server-only is
// actually exercised by the test.
export {};
