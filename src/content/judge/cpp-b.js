/**
 * The second half of the C++ track: ownership, error paths, and the compiler as a checker.
 */
export const CPP_MORE = [
  {
    id: "cpp-raii",
    title: "Ownership, RAII and the destructor that always runs",
    summary: "The resource is tied to a scope, so every exit path, including the one you did not write, cleans up.",
    use: "Firmware tooling holds file handles, sockets and memory maps. RAII is why a C++ tool survives an exception at 3 a.m. while the C version leaks the handle and the device stays locked.",
    teach: {
      lead:
        "C++ has no garbage collector and does not need one for this: a destructor runs at the end of scope, on every path out, including a `return` in the middle and a thrown exception. Put the release there and the resource cannot leak.",
      points: [
        "`std::vector` owns its buffer: no `new`, no `delete`, no size argument to remember.",
        "`std::unique_ptr<T>` is one owner; it cannot be copied, only moved.",
        "A destructor is the only correct place for cleanup, and it is the reason `goto cleanup` disappeared.",
        "`std::make_unique` and `push_back` are the whole allocation story for most tools.",
      ],
      example: {
        caption: "A vector that grows itself, and a pointer that frees itself",
        stdin: "",
        expected: "4\n7\nreleased\n",
        code:
          '#include <iostream>\n#include <memory>\n#include <vector>\n\nint main() {\n    std::vector<int> regs{0x10, 0x20, 0x30};\n    regs.push_back(0x40);\n    std::cout << regs.size() << "\\n";\n    {\n        auto guard = std::make_unique<int>(7);\n        std::cout << *guard << "\\n";\n    }\n    std::cout << "released\\n";\n}\n',
      },
      gotcha:
        "Copying a `unique_ptr` is a compile error, not a runtime bug: that is the type doing its job, and the fix is a move or a reference.",
      check: {
        q: "When does a stack object's destructor run?",
        options: ["at the end of its scope", "when delete is called", "at program exit only", "never"],
        answer: 0,
        why: "Scope exit, however it happens, is the single trigger.",
      },
    },
    exercises: [
      {
        id: "cpp-raii-1",
        title: "Sum a list",
        difficulty: "warmup",
        prompt:
          "Read a count, then that many integers. Print their sum. Use a container; do not size an array by hand.",
        io: "in: `3` then `1 2 3` · out: `6`",
        starter:
          '#include <iostream>\n#include <vector>\n\nint main() {\n    int n;\n    std::cin >> n;\n    std::vector<int> values;\n    // read n values, then print the sum\n    return 0;\n}\n',
        tests: [
          { stdin: "3\n1 2 3\n", expected: "6\n" },
          { stdin: "4\n10 20 30 40\n", expected: "100\n" },
        ],
        hints: ["`values.push_back(v)` inside a loop.", "Accumulate in a `long long` and print it."],
        solution:
          '#include <iostream>\n#include <vector>\n\nint main() {\n    int n;\n    std::cin >> n;\n    std::vector<int> values;\n    for (int i = 0; i < n; i++) {\n        int v;\n        std::cin >> v;\n        values.push_back(v);\n    }\n    long long total = 0;\n    for (int v : values) total += v;\n    std::cout << total << "\\n";\n    return 0;\n}\n',
      },
      {
        id: "cpp-raii-2",
        title: "Sort and print",
        difficulty: "easy",
        prompt:
          "Read a count, then that many integers. Print them in ascending order, separated by single spaces.",
        io: "in: `3` then `3 1 2` · out: `1 2 3`",
        starter:
          '#include <algorithm>\n#include <iostream>\n#include <vector>\n\nint main() {\n    int n;\n    std::cin >> n;\n    std::vector<int> values(n);\n    for (int& v : values) std::cin >> v;\n    // sort, then print with spaces\n    return 0;\n}\n',
        tests: [
          { stdin: "3\n3 1 2\n", expected: "1 2 3\n" },
          { stdin: "4\n9 4 4 1\n", expected: "1 4 4 9\n" },
        ],
        hints: ["`std::sort(values.begin(), values.end());`", "Print a space before every value except the first."],
        solution:
          '#include <algorithm>\n#include <iostream>\n#include <vector>\n\nint main() {\n    int n;\n    std::cin >> n;\n    std::vector<int> values(n);\n    for (int& v : values) std::cin >> v;\n    std::sort(values.begin(), values.end());\n    for (size_t i = 0; i < values.size(); i++) {\n        if (i) std::cout << " ";\n        std::cout << values[i];\n    }\n    std::cout << "\\n";\n    return 0;\n}\n',
      },
      {
        id: "cpp-raii-3",
        title: "Largest, then smallest",
        difficulty: "easy",
        prompt: "Read a count, then that many integers. Print the largest on one line and the smallest on the next.",
        io: "in: `3` then `3 1 2` · out: `3` then `1`",
        starter:
          '#include <algorithm>\n#include <iostream>\n#include <vector>\n\nint main() {\n    int n;\n    std::cin >> n;\n    std::vector<int> values(n);\n    for (int& v : values) std::cin >> v;\n    // print max, then min\n    return 0;\n}\n',
        tests: [
          { stdin: "3\n3 1 2\n", expected: "3\n1\n" },
          { stdin: "2\n-5 -9\n", expected: "-5\n-9\n" },
        ],
        hints: ["`*std::max_element(...)` and `*std::min_element(...)`.", "Or sort once and take the ends."],
        solution:
          '#include <algorithm>\n#include <iostream>\n#include <vector>\n\nint main() {\n    int n;\n    std::cin >> n;\n    std::vector<int> values(n);\n    for (int& v : values) std::cin >> v;\n    std::cout << *std::max_element(values.begin(), values.end()) << "\\n";\n    std::cout << *std::min_element(values.begin(), values.end()) << "\\n";\n    return 0;\n}\n',
      },
    ],
  },
  {
    id: "cpp-errors",
    title: "Optional, and the error you did not throw",
    summary: "A parse that can fail should say so in its type, not in a comment.",
    use: "Every field out of a firmware image is a parse that can fail. A tool that crashes on the first malformed byte cannot be run against a corpus, and a corpus is the whole method.",
    teach: {
      lead:
        "`std::optional<T>` is a value that may not be there. The caller has to look, which is the point: the failure is in the signature instead of in a global or an exception nobody catches.",
      points: [
        "`std::optional<int> f()` returns `std::nullopt` on failure and a value otherwise.",
        "`.value_or(x)` collapses the two cases when a default is honest.",
        "`std::stoi` throws; `std::from_chars` reports failure without an exception.",
        "`std::clamp(v, lo, hi)` is the bounded field, written once.",
      ],
      example: {
        caption: "Parse, or say nothing was parsed",
        stdin: "",
        expected: "16\n-1\n",
        code:
          '#include <iostream>\n#include <optional>\n#include <string>\n\nstd::optional<int> parse(const std::string& text) {\n    try {\n        return std::stoi(text, nullptr, 0);\n    } catch (...) {\n        return std::nullopt;\n    }\n}\n\nint main() {\n    std::cout << parse("0x10").value_or(-1) << "\\n";\n    std::cout << parse("zz").value_or(-1) << "\\n";\n}\n',
      },
      gotcha:
        "`std::stoi(\"12abc\")` succeeds and returns 12. Trailing garbage is not an error unless you check where the parse stopped.",
      check: {
        q: "What does `optional<T>::value_or(v)` return when empty?",
        options: ["v", "T{}", "it throws", "nullptr"],
        answer: 0,
        why: "The argument is the fallback for the empty case.",
      },
    },
    exercises: [
      {
        id: "cpp-errors-1",
        title: "Parse or -1",
        difficulty: "easy",
        prompt:
          "Read one token on stdin. Print its integer value, accepting a `0x` prefix, or `-1` when it is not a number.",
        io: "in: `0x10` · out: `16`",
        starter:
          '#include <iostream>\n#include <optional>\n#include <string>\n\nint main() {\n    std::string token;\n    std::cin >> token;\n    // parse, print the value or -1\n    return 0;\n}\n',
        tests: [
          { stdin: "0x10\n", expected: "16\n" },
          { stdin: "zz\n", expected: "-1\n" },
          { stdin: "42\n", expected: "42\n" },
        ],
        hints: ["Wrap `std::stoi(token, nullptr, 0)` in a try/catch.", "Return `std::nullopt` from the catch."],
        solution:
          '#include <iostream>\n#include <optional>\n#include <string>\n\nstd::optional<int> parse(const std::string& text) {\n    try {\n        return std::stoi(text, nullptr, 0);\n    } catch (...) {\n        return std::nullopt;\n    }\n}\n\nint main() {\n    std::string token;\n    std::cin >> token;\n    std::cout << parse(token).value_or(-1) << "\\n";\n    return 0;\n}\n',
      },
      {
        id: "cpp-errors-2",
        title: "Clamp to a register width",
        difficulty: "easy",
        prompt: "Read one integer on stdin and print it clamped to the range 0 to 255.",
        io: "in: `300` · out: `255`",
        starter:
          '#include <algorithm>\n#include <iostream>\n\nint main() {\n    int value;\n    std::cin >> value;\n    // clamp between 0 and 255\n    return 0;\n}\n',
        tests: [
          { stdin: "-5\n", expected: "0\n" },
          { stdin: "300\n", expected: "255\n" },
          { stdin: "77\n", expected: "77\n" },
        ],
        hints: ["`std::clamp(value, 0, 255)`.", "Print it with a newline."],
        solution:
          '#include <algorithm>\n#include <iostream>\n\nint main() {\n    int value;\n    std::cin >> value;\n    std::cout << std::clamp(value, 0, 255) << "\\n";\n    return 0;\n}\n',
      },
      {
        id: "cpp-errors-3",
        title: "Check the magic",
        difficulty: "easy",
        prompt:
          "Read four hexadecimal characters on stdin, the first two bytes of a header. Print `ok` when they are `4d41`, otherwise `bad`.",
        io: "in: `4d41` · out: `ok`",
        starter:
          '#include <iostream>\n#include <string>\n\nint main() {\n    std::string magic;\n    std::cin >> magic;\n    // compare, then print ok or bad\n    return 0;\n}\n',
        tests: [
          { stdin: "4d41\n", expected: "ok\n" },
          { stdin: "4d42\n", expected: "bad\n" },
        ],
        hints: ["The input is text, so compare it as text.", "`std::cout << (magic == \"4d41\" ? \"ok\" : \"bad\")`."],
        solution:
          '#include <iostream>\n#include <string>\n\nint main() {\n    std::string magic;\n    std::cin >> magic;\n    std::cout << (magic == "4d41" ? "ok" : "bad") << "\\n";\n    return 0;\n}\n',
      },
    ],
  },
  {
    id: "cpp-templates",
    title: "Templates and constexpr: the compiler as the checker",
    summary: "Write the operation once for any width, and let the build fail before the board does.",
    use: "Every bit-width helper in a firmware tool gets rewritten per type in C and written once in C++. `static_assert` is how a wrong width becomes a build error instead of a silent truncation.",
    teach: {
      lead:
        "A template is not a runtime feature: the compiler writes a version for each type you use and checks each one. `constexpr` goes further and evaluates at build time, so a mask can be a compile error rather than a wrong number at 2 a.m.",
      points: [
        "`template <typename T> T f(T v)` instantiates per type; each one is fully type-checked.",
        "`constexpr` values are computed during the build.",
        "`static_assert(condition, \"message\")` fails the build with your message.",
        "`std::array<T, N>` knows N, unlike a pointer.",
      ],
      example: {
        caption: "One mask function, a constant computed at build time",
        stdin: "",
        expected: "52\n3\n",
        code:
          '#include <array>\n#include <iostream>\n\ntemplate <typename T>\nT mask_of(T value, T mask) {\n    return value & mask;\n}\n\nconstexpr unsigned kWidth = 8;\nconstexpr unsigned kMask = (1u << kWidth) - 1;\n\nint main() {\n    std::cout << mask_of(0x1234u, kMask) << "\\n";\n    std::array<int, 3> a{1, 2, 3};\n    std::cout << a.size() << "\\n";\n}\n',
      },
      gotcha:
        "A template that only fails for some types compiles fine until someone instantiates it with the wrong one, which is why the test suite has to use every type the tool uses.",
      check: {
        q: "When is a `constexpr` value computed?",
        options: ["at compile time", "at run time", "on first use", "never"],
        answer: 0,
        why: "That is the contract: the value is available to the compiler itself.",
      },
    },
    exercises: [
      {
        id: "cpp-templates-1",
        title: "A generic maximum",
        difficulty: "warmup",
        prompt: "Read two integers on stdin and print the larger one, using a template function rather than a branch in `main`.",
        io: "in: `3 9` · out: `9`",
        starter:
          '#include <iostream>\n\ntemplate <typename T>\nT bigger(T a, T b) {\n    // return the larger\n}\n\nint main() {\n    int a, b;\n    std::cin >> a >> b;\n    std::cout << bigger(a, b) << "\\n";\n    return 0;\n}\n',
        tests: [
          { stdin: "3 9\n", expected: "9\n" },
          { stdin: "-4 -8\n", expected: "-4\n" },
        ],
        hints: ["`return a > b ? a : b;`", "The template is already declared; only the body is missing."],
        solution:
          '#include <iostream>\n\ntemplate <typename T>\nT bigger(T a, T b) {\n    return a > b ? a : b;\n}\n\nint main() {\n    int a, b;\n    std::cin >> a >> b;\n    std::cout << bigger(a, b) << "\\n";\n    return 0;\n}\n',
      },
      {
        id: "cpp-templates-2",
        title: "Mask with a build-time constant",
        difficulty: "easy",
        prompt:
          "Read a hexadecimal value on stdin and print the low 12 bits as a decimal number, using a `constexpr` mask rather than a literal.",
        io: "in: `0x1234` · out: `564`",
        starter:
          '#include <iostream>\n\nconstexpr unsigned kBits = 12;\nconstexpr unsigned kMask = (1u << kBits) - 1;\n\nint main() {\n    unsigned value;\n    std::cin >> std::hex >> value;\n    // print value & kMask\n    return 0;\n}\n',
        tests: [
          { stdin: "0x1234\n", expected: "564\n" },
          { stdin: "0xfff\n", expected: "4095\n" },
        ],
        hints: ["`std::cout << (value & kMask)` prints decimal.", "No literal mask in the body: use `kMask`."],
        solution:
          '#include <iostream>\n\nconstexpr unsigned kBits = 12;\nconstexpr unsigned kMask = (1u << kBits) - 1;\n\nint main() {\n    unsigned value;\n    std::cin >> std::hex >> value;\n    std::cout << (value & kMask) << "\\n";\n    return 0;\n}\n',
      },
      {
        id: "cpp-templates-3",
        title: "Size and sum from a container",
        difficulty: "easy",
        prompt: "Read a count, then that many integers. Print the count and the sum on one line, separated by a space.",
        io: "in: `3` then `1 2 3` · out: `3 6`",
        starter:
          '#include <iostream>\n#include <vector>\n\nint main() {\n    int n;\n    std::cin >> n;\n    std::vector<int> values(n);\n    for (int& v : values) std::cin >> v;\n    // print size and sum\n    return 0;\n}\n',
        tests: [
          { stdin: "3\n1 2 3\n", expected: "3 6\n" },
          { stdin: "2\n5 5\n", expected: "2 10\n" },
        ],
        hints: ["`values.size()` is a `size_t`.", "Accumulate with a loop or `std::accumulate`."],
        solution:
          '#include <iostream>\n#include <numeric>\n#include <vector>\n\nint main() {\n    int n;\n    std::cin >> n;\n    std::vector<int> values(n);\n    for (int& v : values) std::cin >> v;\n    std::cout << values.size() << " " << std::accumulate(values.begin(), values.end(), 0) << "\\n";\n    return 0;\n}\n',
      },
    ],
  },
];