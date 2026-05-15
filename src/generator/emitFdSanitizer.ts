export function emitFdSanitizer(): string {
  return `inline void sanitize_child_file_descriptors(int keep_fd) {
    (void)keep_fd;
    // Reserved for a future strict mode that closes unrelated file descriptors.
}
`;
}
