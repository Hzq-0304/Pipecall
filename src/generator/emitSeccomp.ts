export function emitSeccomp(): string {
  return `inline void install_seccomp_if_enabled() {
    // Reserved for a future strict mode. Phase 1 intentionally does not install seccomp.
}
`;
}
