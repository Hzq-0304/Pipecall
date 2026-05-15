export function emitRunInChild(): string {
  return `template <class Ret, class Func>
Ret run_in_child(Func func) {
    int pipe_fds[2];
    if (::pipe(pipe_fds) != 0) {
        failed("pipe() failed: " + std::string(std::strerror(errno)));
    }

    pid_t pid = ::fork();
    if (pid < 0) {
        ::close(pipe_fds[0]);
        ::close(pipe_fds[1]);
        failed("fork() failed: " + std::string(std::strerror(errno)));
    }

    if (pid == 0) {
        ::close(pipe_fds[0]);
        sanitize_child_file_descriptors(pipe_fds[1]);
        install_seccomp_if_enabled();
        try {
            Ret value = func();
            pipe_write(pipe_fds[1], value);
            ::close(pipe_fds[1]);
            ::_exit(0);
        } catch (const std::exception& error) {
            std::cerr << "child exception: " << error.what() << std::endl;
            ::close(pipe_fds[1]);
            ::_exit(2);
        } catch (...) {
            std::cerr << "child exception: unknown" << std::endl;
            ::close(pipe_fds[1]);
            ::_exit(2);
        }
    }

    ::close(pipe_fds[1]);
    Ret value = pipe_read<Ret>(pipe_fds[0]);
    ::close(pipe_fds[0]);

    int status = 0;
    while (::waitpid(pid, &status, 0) < 0) {
        if (errno == EINTR) {
            continue;
        }
        failed("waitpid() failed: " + std::string(std::strerror(errno)));
    }

    if (!WIFEXITED(status)) {
        failed("child process did not exit normally");
    }
    if (WEXITSTATUS(status) != 0) {
        failed("child process exited with code " + std::to_string(WEXITSTATUS(status)));
    }

    return value;
}
`;
}
