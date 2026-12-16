export const CPP_TRACK = {
  id: "cpp",
  language: "cpp",
  title: "C++ without the ceremony",
  blurb:
    "The parts of modern C++ that earn their place in firmware tooling and host-side parsers: references, containers, algorithms, classes and RAII.",
  level: "after c",
  modules: [
    {
      id: "cpp-values",
      title: "References, const and value semantics",
      summary: "`&` and `const` in a signature are how a function documents ownership.",
      teach: {
        lead:
          "C++ lets you pass by reference and promise not to change the thing. Those two words, `&` and `const`, are the whole contract: no copy, no permission to modify. Getting them right is most of what makes C++ code readable.",
        points: [
          "`const std::string&` passes without copying and without the right to modify.",
          "`auto` deduces the type; `auto&` binds a reference; `const auto&` binds without copying.",
          "`std::string_view` is a non-owning window onto text: no allocation, no mutation.",
          "Returning by value is cheap: the compiler elides the copy.",
        ],
        example: {
          caption: "One reference parameter, changed through a local copy",
          stdin: "",
          expected: "FIRMWARE\noriginal: firmware\n",
          code:
            '#include <iostream>\n#include <string>\n\nstatic void shout(const std::string& text) {\n    for (char c : text) {\n        std::cout << (char)(c >= \'a\' && c <= \'z\' ? c - 32 : c);\n    }\n    std::cout << "\\n";\n}\n\nint main() {\n    std::string name = "firmware";\n    shout(name);\n    std::cout << "original: " << name << "\\n";\n}\n',
        },
        gotcha:
          "A reference to a local returned from a function is a dangling reference: undefined behaviour that often 'works' in a debug build.",
        check: {
          q: "`void f(const std::string& s)` means:",
          options: ["no copy, no modification", "copy, no modification", "no copy, may modify", "copy and modify"],
          answer: 0,
          why: "A reference avoids the copy; const forbids changing the referent.",
        },
      },
      exercises: [
        {
          id: "cpp-values-1",
          title: "Min and max without sorting",
          difficulty: "warmup",
          prompt: "Read n then n integers. Print the smallest and the largest, separated by a space.",
          io: "in: `5` then `3 1 4 1 5` · out: `1 5`",
          starter:
            '#include <iostream>\n#include <vector>\n\nint main() {\n    int n = 0;\n    std::cin >> n;\n    std::vector<int> v(n);\n    for (int& x : v) std::cin >> x;\n    // find the smallest and largest\n}\n',
          tests: [
            { stdin: "5\n3 1 4 1 5\n", expected: "1 5\n" },
            { stdin: "2\n-7 7\n", expected: "-7 7\n" },
          ],
          hints: ["`std::min_element` and `std::max_element` return iterators; dereference them."],
          solution:
            '#include <algorithm>\n#include <iostream>\n#include <vector>\n\nint main() {\n    int n = 0;\n    std::cin >> n;\n    std::vector<int> v(n);\n    for (int& x : v) std::cin >> x;\n    std::cout << *std::min_element(v.begin(), v.end()) << " "\n              << *std::max_element(v.begin(), v.end()) << "\\n";\n}\n',
        },
        {
          id: "cpp-values-2",
          title: "Clamp into range",
          difficulty: "warmup",
          prompt:
            "Read a value, then a range `low high` on the next line. Print the value clamped into that range: the low bound when it is under, the high bound when it is over.",
          io: "in: `12` then `0 10` · out: `10`",
          starter:
            '#include <iostream>\n\nint main() {\n    int value = 0, low = 0, high = 0;\n    std::cin >> value >> low >> high;\n    // clamp value into [low, high]\n}\n',
          tests: [
            { stdin: "12\n0 10\n", expected: "10\n" },
            { stdin: "-3\n0 10\n", expected: "0\n" },
            { stdin: "5\n0 10\n", expected: "5\n" },
          ],
          hints: ["`std::clamp(value, low, high)` needs `<algorithm>`."],
          solution:
            '#include <algorithm>\n#include <iostream>\n\nint main() {\n    int value = 0, low = 0, high = 0;\n    std::cin >> value >> low >> high;\n    std::cout << std::clamp(value, low, high) << "\\n";\n}\n',
        },
        {
          id: "cpp-values-3",
          title: "Uppercase a line",
          difficulty: "core",
          prompt:
            "Read one line and print it with every lowercase ASCII letter uppercased. Take the text by reference so the caller's string is changed in place.",
          io: "in: `Firmware Lab` · out: `FIRMWARE LAB`",
          starter:
            '#include <iostream>\n#include <string>\n\nstatic void upper(std::string& text) {\n    // change text in place\n}\n\nint main() {\n    std::string line;\n    std::getline(std::cin, line);\n    upper(line);\n    std::cout << line << "\\n";\n}\n',
          tests: [
            { stdin: "abc123\n", expected: "ABC123\n" },
            { stdin: "Firmware Lab\n", expected: "FIRMWARE LAB\n" },
          ],
          hints: ["Loop over `char& c` so the change sticks.", "`c -= 32` when `c >= 'a' && c <= 'z'`."],
          solution:
            '#include <iostream>\n#include <string>\n\nstatic void upper(std::string& text) {\n    for (char& c : text) {\n        if (c >= \'a\' && c <= \'z\') c = (char)(c - 32);\n    }\n}\n\nint main() {\n    std::string line;\n    std::getline(std::cin, line);\n    upper(line);\n    std::cout << line << "\\n";\n}\n',
        },
      ],
    },
    {
      id: "cpp-containers",
      title: "Containers and algorithms",
      summary: "`vector` by default, `map` when order matters, and an algorithm instead of a hand-written loop.",
      teach: {
        lead:
          "`std::vector` is the default container. `std::map` keeps keys sorted, `std::unordered_map` hashes them. And most of the loops you would write by hand already exist as an algorithm with a name.",
        points: [
          "`std::sort`, `std::count_if`, `std::accumulate`, `std::max_element` replace most loops.",
          "`map::find` returns an iterator: compare against `end()` before dereferencing.",
          "`reserve` avoids repeated reallocation when the size is known.",
          "`emplace_back` constructs in place instead of building a temporary.",
        ],
        example: {
          caption: "Sort, sum, count and take the last element",
          stdin: "",
          expected: "sum 31, odds 5, max 9\n",
          code:
            '#include <algorithm>\n#include <iostream>\n#include <numeric>\n#include <vector>\n\nint main() {\n    std::vector<int> v{3, 1, 4, 1, 5, 9, 2, 6};\n    std::sort(v.begin(), v.end());\n    int sum = std::accumulate(v.begin(), v.end(), 0);\n    int odds = (int)std::count_if(v.begin(), v.end(), [](int x) { return x % 2; });\n    std::cout << "sum " << sum << ", odds " << odds << ", max " << v.back() << "\\n";\n}\n',
        },
        gotcha: "`v[i]` does not check bounds; `v.at(i)` throws. Use `at` when the index came from data.",
        check: {
          q: "Which call looks a key up without inserting it?",
          options: ["m.find(k)", "m[k]", "m.insert({k, 0})", "m.emplace(k, 0)"],
          answer: 0,
          why: "operator[] default-inserts a missing key; find returns end() instead.",
        },
      },
      exercises: [
        {
          id: "cpp-containers-1",
          title: "Median",
          difficulty: "core",
          prompt:
            "Read n then n integers. Print the median. With an odd count that is the middle element; with an even count print the average of the two middle elements rounded down.",
          io: "in: `5` then `3 1 4 1 5` · out: `3`",
          starter:
            '#include <algorithm>\n#include <iostream>\n#include <vector>\n\nint main() {\n    int n = 0;\n    std::cin >> n;\n    std::vector<int> v(n);\n    for (int& x : v) std::cin >> x;\n    // sort, then take the middle\n}\n',
          tests: [
            { stdin: "5\n3 1 4 1 5\n", expected: "3\n" },
            { stdin: "4\n1 2 3 4\n", expected: "2\n" },
          ],
          hints: ["Sort first, then `v[n / 2]` when n is odd.", "For even n, `(v[n / 2 - 1] + v[n / 2]) / 2` with integer division."],
          solution:
            '#include <algorithm>\n#include <iostream>\n#include <vector>\n\nint main() {\n    int n = 0;\n    std::cin >> n;\n    std::vector<int> v(n);\n    for (int& x : v) std::cin >> x;\n    std::sort(v.begin(), v.end());\n    if (n % 2) std::cout << v[n / 2] << "\\n";\n    else std::cout << (v[n / 2 - 1] + v[n / 2]) / 2 << "\\n";\n}\n',
        },
        {
          id: "cpp-containers-2",
          title: "Word frequency",
          difficulty: "core",
          prompt:
            "Read one line of words separated by spaces. Print each distinct word and how often it appears, sorted alphabetically, one per line as `word count`.",
          io: "in: `a b a` · out: `a 2` then `b 1`",
          starter:
            '#include <iostream>\n#include <map>\n#include <sstream>\n#include <string>\n\nint main() {\n    std::string line;\n    std::getline(std::cin, line);\n    // count words in a map, then print it\n}\n',
          tests: [
            { stdin: "a b a\n", expected: "a 2\nb 1\n" },
            { stdin: "x\n", expected: "x 1\n" },
          ],
          hints: ["`std::map` keeps keys sorted, so printing it in order is a plain loop.", "`std::istringstream` splits on whitespace."],
          solution:
            '#include <iostream>\n#include <map>\n#include <sstream>\n#include <string>\n\nint main() {\n    std::string line;\n    std::getline(std::cin, line);\n    std::map<std::string, int> counts;\n    std::istringstream stream(line);\n    std::string word;\n    while (stream >> word) counts[word] += 1;\n    for (const auto& [text, count] : counts) std::cout << text << " " << count << "\\n";\n}\n',
        },
        {
          id: "cpp-containers-3",
          title: "First index of a byte",
          difficulty: "core",
          prompt:
            "Read a hex string of bytes, then a byte in hex on the next line. Print the index of its first occurrence, or `-1` when it is absent.",
          io: "in: `deadbeef` then `be` · out: `2`",
          starter:
            '#include <iostream>\n#include <string>\n#include <vector>\n\nint main() {\n    std::string hex, needle;\n    std::cin >> hex >> needle;\n    // decode hex to bytes, then search\n}\n',
          tests: [
            { stdin: "deadbeef\nbe\n", expected: "2\n" },
            { stdin: "001122\nff\n", expected: "-1\n" },
          ],
          hints: [
            "`std::stoi(hex.substr(i, 2), nullptr, 16)` decodes two characters.",
            "`std::find` returns an iterator: subtract `bytes.begin()` to get the index.",
          ],
          solution:
            '#include <algorithm>\n#include <iostream>\n#include <string>\n#include <vector>\n\nint main() {\n    std::string hex, needle;\n    std::cin >> hex >> needle;\n    std::vector<unsigned> bytes;\n    for (std::size_t i = 0; i + 1 < hex.size(); i += 2) {\n        bytes.push_back((unsigned)std::stoi(hex.substr(i, 2), nullptr, 16));\n    }\n    unsigned target = (unsigned)std::stoi(needle, nullptr, 16);\n    auto it = std::find(bytes.begin(), bytes.end(), target);\n    if (it == bytes.end()) std::cout << -1 << "\\n";\n    else std::cout << (it - bytes.begin()) << "\\n";\n}\n',
        },
      ],
    },
    {
      id: "cpp-classes",
      title: "Classes, RAII and a decoder",
      summary: "The destructor is the cleanup, on every exit path, and that is the whole idea.",
      teach: {
        lead:
          "RAII is the C++ idea that matters: a resource belongs to an object and the destructor releases it. `std::vector` frees its buffer, `std::unique_ptr` frees its object, a file stream closes the file, all on every exit path including an exception.",
        points: [
          "Members are private in a `class`, public in a `struct`.",
          "`std::unique_ptr<T>` is the only owner: move it, never copy it.",
          "`std::optional<T>` says 'a value, or nothing' without a magic sentinel.",
          "Mark a method `const` when it does not change the object; the compiler then enforces it.",
        ],
        example: {
          caption: "A register file that refuses out-of-range access",
          stdin: "",
          expected: "ok 48879\nmissing\n",
          code:
            '#include <iostream>\n#include <optional>\n#include <vector>\n\nclass RegisterFile {\npublic:\n    explicit RegisterFile(std::size_t size) : regs_(size, 0) {}\n\n    bool write(std::size_t index, unsigned value) {\n        if (index >= regs_.size()) return false;\n        regs_[index] = value;\n        return true;\n    }\n\n    std::optional<unsigned> read(std::size_t index) const {\n        if (index >= regs_.size()) return std::nullopt;\n        return regs_[index];\n    }\n\nprivate:\n    std::vector<unsigned> regs_;\n};\n\nint main() {\n    RegisterFile rf(4);\n    rf.write(2, 0xBEEF);\n    auto value = rf.read(2);\n    std::cout << (value ? "ok" : "missing") << " " << *value << "\\n";\n    std::cout << (rf.read(9) ? "ok" : "missing") << "\\n";\n}\n',
        },
        gotcha: "`*opt` on an empty optional is undefined behaviour. Check it, or use `value_or`.",
        check: {
          q: "Who frees the buffer inside a std::vector?",
          options: ["its destructor", "the caller", "the allocator at exit", "nobody"],
          answer: 0,
          why: "RAII: the object owns the buffer, so the destructor releases it however the scope is left.",
        },
      },
      exercises: [
        {
          id: "cpp-classes-1",
          title: "Register file with bounds checks",
          difficulty: "core",
          prompt:
            "The first line is the register count n, all starting at 0. Then operations, one per line: `W index value` writes, `R index` prints that register or `ERR` when the index is out of range.",
          io: "in: `2`, `W 1 42`, `R 1`, `R 5` · out: `42` then `ERR`",
          starter:
            '#include <iostream>\n#include <optional>\n#include <string>\n#include <vector>\n\nint main() {\n    std::size_t n = 0;\n    std::cin >> n;\n    std::vector<unsigned> regs(n, 0);\n    char op;\n    while (std::cin >> op) {\n        // handle W and R\n    }\n}\n',
          tests: [
            { stdin: "2\nW 1 42\nR 1\nR 5\n", expected: "42\nERR\n" },
            { stdin: "1\nR 0\n", expected: "0\n" },
          ],
          hints: ["Read the index as `std::size_t`, then compare against `regs.size()`.", "`R` prints the value or `ERR`; `W` reads one more number."],
          solution:
            '#include <iostream>\n#include <vector>\n\nint main() {\n    std::size_t n = 0;\n    std::cin >> n;\n    std::vector<unsigned> regs(n, 0);\n    char op;\n    while (std::cin >> op) {\n        std::size_t index = 0;\n        std::cin >> index;\n        if (op == \'W\') {\n            unsigned value = 0;\n            std::cin >> value;\n            if (index < regs.size()) regs[index] = value;\n        } else if (op == \'R\') {\n            if (index < regs.size()) std::cout << regs[index] << "\\n";\n            else std::cout << "ERR\\n";\n        }\n    }\n}\n',
        },
        {
          id: "cpp-classes-2",
          title: "Decode fixed frames",
          difficulty: "core",
          prompt:
            "Read a hex string of 3-byte frames: `id, hi, lo`. For each frame print `id:value`, where value is the 16-bit big-endian number formed by hi and lo, one frame per line.",
          io: "in: `01aabb02ccdd` · out: `1:43707` then `2:52445`",
          starter:
            '#include <iostream>\n#include <string>\n\nint main() {\n    std::string hex;\n    std::cin >> hex;\n    // step through 6 characters at a time\n}\n',
          tests: [{ stdin: "01aabb02ccdd\n", expected: "1:43707\n2:52445\n" }],
          hints: [
            "Three bytes per frame means six hex characters: `i += 6`.",
            "`(hi << 8) | lo` assembles the value.",
          ],
          solution:
            '#include <iostream>\n#include <string>\n\nint main() {\n    std::string hex;\n    std::cin >> hex;\n    for (std::size_t i = 0; i + 5 < hex.size(); i += 6) {\n        unsigned id = (unsigned)std::stoi(hex.substr(i, 2), nullptr, 16);\n        unsigned hi = (unsigned)std::stoi(hex.substr(i + 2, 2), nullptr, 16);\n        unsigned lo = (unsigned)std::stoi(hex.substr(i + 4, 2), nullptr, 16);\n        std::cout << id << ":" << ((hi << 8) | lo) << "\\n";\n    }\n}\n',
        },
        {
          id: "cpp-classes-3",
          title: "Two's complement checksum",
          difficulty: "core",
          prompt:
            "Read a hex string of bytes. Print the two's complement checksum: the byte that makes the sum of all bytes zero modulo 256. Print two lowercase hex digits.",
          io: "in: `313233343536373839` · out: `23`",
          starter:
            '#include <iomanip>\n#include <iostream>\n#include <string>\n\nint main() {\n    std::string hex;\n    std::cin >> hex;\n    unsigned sum = 0;\n    // sum the bytes, then complement\n}\n',
          tests: [
            { stdin: "313233343536373839\n", expected: "23\n" },
            { stdin: "00\n", expected: "00\n" },
          ],
          hints: [
            "`sum = (sum + byte) & 0xFF` as you go.",
            "The checksum is `(256 - sum) & 0xFF`, printed with `std::hex` and `std::setw(2)` / `std::setfill('0')`.",
          ],
          solution:
            '#include <iomanip>\n#include <iostream>\n#include <string>\n\nint main() {\n    std::string hex;\n    std::cin >> hex;\n    unsigned sum = 0;\n    for (std::size_t i = 0; i + 1 < hex.size(); i += 2) {\n        sum = (sum + (unsigned)std::stoi(hex.substr(i, 2), nullptr, 16)) & 0xFF;\n    }\n    std::cout << std::hex << std::setw(2) << std::setfill(\'0\') << ((256 - sum) & 0xFF) << "\\n";\n}\n',
        },
      ],
    },
  ],
};