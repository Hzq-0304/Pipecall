import { TaskConfig } from "../model/TaskConfig";
import { emitFdSanitizer } from "./emitFdSanitizer";
import { emitMainFlow } from "./emitMainFlow";
import { emitRunInChild } from "./emitRunInChild";
import { emitSeccomp } from "./emitSeccomp";
import { emitSerializer } from "./emitSerializer";

export function generateGrader(config: TaskConfig): string {
  return `#include "task.h"

#include <cerrno>
#include <cstdint>
#include <cstdlib>
#include <cstring>
#include <iostream>
#include <string>
#include <sys/types.h>
#include <sys/wait.h>
#include <unistd.h>

namespace pipecall_internal {

[[noreturn]] inline void accepted_impl() {
    std::cout << "Accepted" << std::endl;
    std::exit(0);
}

[[noreturn]] inline void wrong_answer_impl(const std::string& message) {
    std::cout << "Wrong Answer: " << message << std::endl;
    std::exit(1);
}

[[noreturn]] inline void failed(const std::string& message) {
    std::cerr << "Grader Failed: " << message << std::endl;
    std::exit(2);
}

inline void write_exact(int fd, const void* data, std::size_t size) {
    const char* ptr = static_cast<const char*>(data);
    while (size > 0) {
        ssize_t written = ::write(fd, ptr, size);
        if (written < 0) {
            if (errno == EINTR) {
                continue;
            }
            failed("write() failed: " + std::string(std::strerror(errno)));
        }
        if (written == 0) {
            failed("write() wrote zero bytes");
        }
        ptr += written;
        size -= static_cast<std::size_t>(written);
    }
}

inline void read_exact(int fd, void* data, std::size_t size) {
    char* ptr = static_cast<char*>(data);
    while (size > 0) {
        ssize_t got = ::read(fd, ptr, size);
        if (got < 0) {
            if (errno == EINTR) {
                continue;
            }
            failed("read() failed: " + std::string(std::strerror(errno)));
        }
        if (got == 0) {
            failed("unexpected EOF while reading from child process");
        }
        ptr += got;
        size -= static_cast<std::size_t>(got);
    }
}

${emitSerializer(config)}
${emitFdSanitizer()}
${emitSeccomp()}
${emitRunInChild()}
} // namespace pipecall_internal

[[noreturn]] void accepted() {
    pipecall_internal::accepted_impl();
}

[[noreturn]] void wrong_answer(std::string message) {
    pipecall_internal::wrong_answer_impl(message);
}

[[noreturn]] void failed(std::string message) {
    pipecall_internal::failed(message);
}

${emitMainFlow(config)}
`;
}
