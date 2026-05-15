import { TaskConfig } from "../model/TaskConfig";
import { typeNodeToCpp } from "../model/TypeNode";

export function emitSerializer(config: TaskConfig): string {
  const customSerializers = config.types
    .map((type) => {
      const writeLines = type.fields.map((field) => `        pipe_write(fd, value.${field.name});`).join("\n");
      const readLines = type.fields
        .map((field) => `        value.${field.name} = pipe_read<${typeNodeToCpp(field.type)}>(fd);`)
        .join("\n");
      return `template <>
struct PipeSerializer<${type.name}> {
    static void write(int fd, const ${type.name}& value) {
${writeLines || "        (void)fd;\n        (void)value;"}
    }

    static ${type.name} read(int fd) {
        ${type.name} value{};
${readLines || "        (void)fd;"}
        return value;
    }
};`;
    })
    .join("\n\n");

  return `template <class T>
struct PipeSerializer;

template <class T>
void pipe_write(int fd, const T& value) {
    PipeSerializer<T>::write(fd, value);
}

template <class T>
T pipe_read(int fd) {
    return PipeSerializer<T>::read(fd);
}

template <>
struct PipeSerializer<int> {
    static void write(int fd, const int& value) {
        write_exact(fd, &value, sizeof(value));
    }

    static int read(int fd) {
        int value{};
        read_exact(fd, &value, sizeof(value));
        return value;
    }
};

template <>
struct PipeSerializer<long long> {
    static void write(int fd, const long long& value) {
        write_exact(fd, &value, sizeof(value));
    }

    static long long read(int fd) {
        long long value{};
        read_exact(fd, &value, sizeof(value));
        return value;
    }
};

template <>
struct PipeSerializer<char> {
    static void write(int fd, const char& value) {
        write_exact(fd, &value, sizeof(value));
    }

    static char read(int fd) {
        char value{};
        read_exact(fd, &value, sizeof(value));
        return value;
    }
};

template <>
struct PipeSerializer<bool> {
    static void write(int fd, const bool& value) {
        std::uint8_t byte = value ? 1 : 0;
        write_exact(fd, &byte, sizeof(byte));
    }

    static bool read(int fd) {
        std::uint8_t byte{};
        read_exact(fd, &byte, sizeof(byte));
        return byte != 0;
    }
};

template <>
struct PipeSerializer<double> {
    static void write(int fd, const double& value) {
        write_exact(fd, &value, sizeof(value));
    }

    static double read(int fd) {
        double value{};
        read_exact(fd, &value, sizeof(value));
        return value;
    }
};

template <>
struct PipeSerializer<std::uint64_t> {
    static void write(int fd, const std::uint64_t& value) {
        write_exact(fd, &value, sizeof(value));
    }

    static std::uint64_t read(int fd) {
        std::uint64_t value{};
        read_exact(fd, &value, sizeof(value));
        return value;
    }
};

template <>
struct PipeSerializer<std::string> {
    static void write(int fd, const std::string& value) {
        std::uint64_t size = static_cast<std::uint64_t>(value.size());
        pipe_write(fd, size);
        if (!value.empty()) {
            write_exact(fd, value.data(), value.size());
        }
    }

    static std::string read(int fd) {
        std::uint64_t size = pipe_read<std::uint64_t>(fd);
        std::string value;
        value.resize(static_cast<std::size_t>(size));
        if (!value.empty()) {
            read_exact(fd, value.data(), value.size());
        }
        return value;
    }
};

template <class T, class U>
struct PipeSerializer<std::pair<T, U>> {
    static void write(int fd, const std::pair<T, U>& value) {
        pipe_write(fd, value.first);
        pipe_write(fd, value.second);
    }

    static std::pair<T, U> read(int fd) {
        std::pair<T, U> value;
        value.first = pipe_read<T>(fd);
        value.second = pipe_read<U>(fd);
        return value;
    }
};

template <class T>
struct PipeSerializer<std::vector<T>> {
    static void write(int fd, const std::vector<T>& value) {
        std::uint64_t size = static_cast<std::uint64_t>(value.size());
        pipe_write(fd, size);
        for (const T& item : value) {
            pipe_write(fd, item);
        }
    }

    static std::vector<T> read(int fd) {
        std::uint64_t size = pipe_read<std::uint64_t>(fd);
        std::vector<T> value;
        value.reserve(static_cast<std::size_t>(size));
        for (std::uint64_t i = 0; i < size; ++i) {
            value.push_back(pipe_read<T>(fd));
        }
        return value;
    }
};

template <class T, std::size_t N>
struct PipeSerializer<std::array<T, N>> {
    static void write(int fd, const std::array<T, N>& value) {
        for (const T& item : value) {
            pipe_write(fd, item);
        }
    }

    static std::array<T, N> read(int fd) {
        std::array<T, N> value{};
        for (std::size_t i = 0; i < N; ++i) {
            value[i] = pipe_read<T>(fd);
        }
        return value;
    }
};

${customSerializers}
`;
}
