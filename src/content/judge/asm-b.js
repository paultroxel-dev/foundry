/**
 * The second half of the assembly track: flags, bytes as strings, and shifts.
 */
export const ASM_MORE = [
  {
    id: "asm-flags",
    title: "cmp, flags and the conditional jump",
    summary: "There is no `if` in assembly: there is a subtraction that sets flags and a jump that reads them.",
    widget: "stack",
    use: "A glitch skips an instruction, and what it skips is almost always a conditional jump. Reading `cmp` and `jne` in a disassembly is how a bypass is found and written up.",
    teach: {
      lead:
        "`cmp a, b` subtracts without keeping the result: it exists to set the flags. `jz`, `jne`, `jl` and `jg` read those flags. Signed and unsigned comparisons use different jumps, and using the wrong one is a real bug with a real CVE.",
      points: [
        "`cmp rax, 3` sets ZF when the two are equal, and SF/OF based on the subtraction.",
        "`jl` and `jg` are signed; `jb` and `ja` are unsigned.",
        "`test al, 1` sets the flags from an AND without changing `al`.",
        "`syscall` clobbers `rcx` and `r11`, so a loop counter in `rcx` needs saving around it.",
      ],
      example: {
        caption: "Compare two registers and print the branch that was taken",
        stdin: "",
        expected: "gt\n",
        code:
          'section .data\ngt: db "gt", 10\nle: db "le", 10\n\nsection .text\nglobal _start\n\n_start:\n    mov rax, 7\n    cmp rax, 3\n    jg .greater\n    lea rsi, [le]\n    mov rdx, 3\n    jmp .write\n.greater:\n    lea rsi, [gt]\n    mov rdx, 3\n.write:\n    mov rax, 1\n    mov rdi, 1\n    syscall\n\n    mov rax, 60\n    xor rdi, rdi\n    syscall\n',
      },
      gotcha:
        "`jmp .write` is not optional: without it the fall-through executes the greater branch too, and the program prints both lines.",
      check: {
        q: "Which jump is the unsigned comparison?",
        options: ["jb", "jl", "js", "jz"],
        answer: 0,
        why: "`jb` and `ja` treat the operands as unsigned; `jl` and `jg` treat them as signed.",
      },
    },
    exercises: [
      {
        id: "asm-flags-1",
        title: "Even or odd",
        difficulty: "easy",
        prompt:
          "Read one byte from stdin. Print `even` when its low bit is 0, and `odd` when it is 1, each followed by a newline.",
        io: "in: `4` · out: `even`",
        starter:
          'section .data\nbuf: db 0\neven: db "even", 10\nodd: db "odd", 10\n\nsection .text\nglobal _start\n\n_start:\n    ; read 1 byte, test the low bit, write the right word\n',
        tests: [
          { stdin: "4", expected: "even\n" },
          { stdin: "7", expected: "odd\n" },
        ],
        hints: ["`xor rax, rax` then `xor rdi, rdi`, `lea rsi, [buf]`, `mov rdx, 1`, `syscall` reads one byte.", "`test al, 1` then `jnz .odd`."],
        solution:
          'section .data\nbuf: db 0\neven: db "even", 10\nodd: db "odd", 10\n\nsection .text\nglobal _start\n\n_start:\n    xor rax, rax\n    xor rdi, rdi\n    lea rsi, [buf]\n    mov rdx, 1\n    syscall\n\n    mov al, [buf]\n    test al, 1\n    jnz .odd\n    mov rax, 1\n    mov rdi, 1\n    lea rsi, [even]\n    mov rdx, 5\n    syscall\n    jmp .done\n.odd:\n    mov rax, 1\n    mov rdi, 1\n    lea rsi, [odd]\n    mov rdx, 4\n    syscall\n.done:\n    mov rax, 60\n    xor rdi, rdi\n    syscall\n',
      },
      {
        id: "asm-flags-2",
        title: "A counted loop",
        difficulty: "medium",
        prompt: "Without reading any input, print the digits `012` followed by a newline, using a counter and a comparison.",
        io: "out: `012`",
        starter:
          'section .data\nbuf: db 0\nnewline: db 10\n\nsection .text\nglobal _start\n\n_start:\n    xor rcx, rcx\n.loop:\n    ; compare the counter, write one digit, increment\n',
        tests: [{ stdin: "", expected: "012\n" }],
        hints: ["`cmp rcx, 3` then `jge .done`.", "The digit is `cl + 0x30`; save `rcx` around the syscall with `push`/`pop`."],
        solution:
          'section .data\nbuf: db 0\nnewline: db 10\n\nsection .text\nglobal _start\n\n_start:\n    xor rcx, rcx\n.loop:\n    cmp rcx, 3\n    jge .done\n    mov al, cl\n    add al, 0x30\n    mov [buf], al\n    push rcx\n    mov rax, 1\n    mov rdi, 1\n    lea rsi, [buf]\n    mov rdx, 1\n    syscall\n    pop rcx\n    inc rcx\n    jmp .loop\n.done:\n    mov rax, 1\n    mov rdi, 1\n    lea rsi, [newline]\n    mov rdx, 1\n    syscall\n    mov rax, 60\n    xor rdi, rdi\n    syscall\n',
      },
      {
        id: "asm-flags-3",
        title: "Is it an A?",
        difficulty: "easy",
        prompt: "Read one byte from stdin. Print `ok` when it is `A`, otherwise `no`, each followed by a newline.",
        io: "in: `A` · out: `ok`",
        starter:
          'section .data\nbuf: db 0\nok: db "ok", 10\nno: db "no", 10\n\nsection .text\nglobal _start\n\n_start:\n    ; read one byte, compare it with A, branch\n',
        tests: [
          { stdin: "A", expected: "ok\n" },
          { stdin: "B", expected: "no\n" },
        ],
        hints: ["`cmp al, 0x41` compares with the character A.", "`je .ok` after the compare."],
        solution:
          'section .data\nbuf: db 0\nok: db "ok", 10\nno: db "no", 10\n\nsection .text\nglobal _start\n\n_start:\n    xor rax, rax\n    xor rdi, rdi\n    lea rsi, [buf]\n    mov rdx, 1\n    syscall\n\n    mov al, [buf]\n    cmp al, 0x41\n    je .yes\n    mov rax, 1\n    mov rdi, 1\n    lea rsi, [no]\n    mov rdx, 3\n    syscall\n    jmp .done\n.yes:\n    mov rax, 1\n    mov rdi, 1\n    lea rsi, [ok]\n    mov rdx, 3\n    syscall\n.done:\n    mov rax, 60\n    xor rdi, rdi\n    syscall\n',
      },
    ],
  },
  {
    id: "asm-strings",
    title: "Bytes, strings and the length you must carry",
    summary: "Assembly has no strings. It has an address and a count, and you supply the count.",
    use: "A parser written in assembly is a loop over a buffer with a bound. Getting that bound wrong is how a boot ROM reads past the end of a header.",
    teach: {
      lead:
        "`write` needs a pointer and a length. There is no `strlen` unless you write one, and no terminator unless the data has one. A string in assembly is a convention, not a type.",
      points: [
        "`len equ $ - msg` computes a literal's length at assembly time.",
        "`read` returns the number of bytes in `rax`: use it, do not guess.",
        "`times 16 db 0` reserves sixteen zero bytes.",
        "A loop over bytes compares each one, so the bound is your responsibility.",
      ],
      example: {
        caption: "Let the assembler count the bytes for you",
        stdin: "",
        expected: "SIG\n",
        code:
          'section .data\nmsg: db "SIG", 10\nlen equ $ - msg\n\nsection .text\nglobal _start\n\n_start:\n    mov rax, 1\n    mov rdi, 1\n    lea rsi, [msg]\n    mov rdx, len\n    syscall\n\n    mov rax, 60\n    xor rdi, rdi\n    syscall\n',
      },
      gotcha:
        "`mov rdx, 3` is correct only until the message changes. `$ - msg` stays correct, which is why it is worth the extra line.",
      check: {
        q: "What is `len equ $ - msg`?",
        options: ["the byte count from msg to here", "the address of msg", "the first byte of msg", "a label for a jump"],
        answer: 0,
        why: "`$` is the current position, so the subtraction is the number of bytes emitted since `msg`.",
      },
    },
    exercises: [
      {
        id: "asm-strings-1",
        title: "Echo the input",
        difficulty: "easy",
        prompt: "Read up to 16 bytes from stdin and write exactly that many back out.",
        io: "in: `abc` · out: `abc`",
        starter:
          'section .data\nbuf: times 16 db 0\n\nsection .text\nglobal _start\n\n_start:\n    ; read into buf, then write back the count read returned\n',
        tests: [
          { stdin: "abc", expected: "abc" },
          { stdin: "hi", expected: "hi" },
        ],
        hints: ["`read` leaves the byte count in `rax`.", "Move `rax` into `rdx` before setting up `write`."],
        solution:
          'section .data\nbuf: times 16 db 0\n\nsection .text\nglobal _start\n\n_start:\n    xor rax, rax\n    xor rdi, rdi\n    lea rsi, [buf]\n    mov rdx, 16\n    syscall\n\n    mov rdx, rax\n    mov rax, 1\n    mov rdi, 1\n    lea rsi, [buf]\n    syscall\n\n    mov rax, 60\n    xor rdi, rdi\n    syscall\n',
      },
      {
        id: "asm-strings-2",
        title: "Uppercase one letter",
        difficulty: "medium",
        prompt: "Read one byte from stdin. If it is a lowercase letter, print it uppercased; otherwise print it unchanged.",
        io: "in: `a` · out: `A`",
        starter:
          'section .data\nbuf: db 0\n\nsection .text\nglobal _start\n\n_start:\n    ; read one byte, shift it into the uppercase range if it is a-z\n',
        tests: [
          { stdin: "a", expected: "A" },
          { stdin: "B", expected: "B" },
        ],
        hints: ["Compare with `0x61` (a) and `0x7a` (z).", "Subtract 32 to uppercase."],
        solution:
          'section .data\nbuf: db 0\n\nsection .text\nglobal _start\n\n_start:\n    xor rax, rax\n    xor rdi, rdi\n    lea rsi, [buf]\n    mov rdx, 1\n    syscall\n\n    mov al, [buf]\n    cmp al, 0x61\n    jl .write\n    cmp al, 0x7a\n    jg .write\n    sub al, 32\n.write:\n    mov [buf], al\n    mov rax, 1\n    mov rdi, 1\n    lea rsi, [buf]\n    mov rdx, 1\n    syscall\n\n    mov rax, 60\n    xor rdi, rdi\n    syscall\n',
      },
      {
        id: "asm-strings-3",
        title: "Print the length as a digit",
        difficulty: "easy",
        prompt: "Read up to 9 bytes from stdin and print how many bytes you received as a single ASCII digit.",
        io: "in: `abc` · out: `3`",
        starter:
          'section .data\nbuf: times 9 db 0\n\nsection .text\nglobal _start\n\n_start:\n    ; read, then turn the count into a character\n',
        tests: [
          { stdin: "abc", expected: "3" },
          { stdin: "hello", expected: "5" },
        ],
        hints: ["The count arrives in `rax`.", "Add `0x30` to turn 3 into the character `3`, store it, then write one byte."],
        solution:
          'section .data\nbuf: times 9 db 0\n\nsection .text\nglobal _start\n\n_start:\n    xor rax, rax\n    xor rdi, rdi\n    lea rsi, [buf]\n    mov rdx, 9\n    syscall\n\n    add al, 0x30\n    mov [buf], al\n    mov rax, 1\n    mov rdi, 1\n    lea rsi, [buf]\n    mov rdx, 1\n    syscall\n\n    mov rax, 60\n    xor rdi, rdi\n    syscall\n',
      },
    ],
  },
  {
    id: "asm-bits",
    title: "Shifts, masks and a hex digit",
    summary: "Turning a nibble into a character, by hand, the way a boot ROM does it.",
    use: "Every checksum and every register dump is printed by code exactly like this. When a device prints garbage instead of a CRC, this is the loop that is wrong.",
    teach: {
      lead:
        "A hex digit is a nibble plus an offset. Digits 0 to 9 map to `0x30`, and 10 to 15 map to `0x61` (a) after adding `0x57`. Two of those, and you have printed a byte.",
      points: [
        "`shr rax, 4` brings the high nibble down into the low four bits.",
        "`and rax, 0xF` isolates a nibble.",
        "`add rax, 0x30` makes a digit; `add rax, 0x57` makes a to f.",
        "Store bytes into a buffer and write once, rather than a syscall per character.",
      ],
      example: {
        caption: "0xAB printed as two hex characters",
        stdin: "",
        expected: "ab\n",
        code:
          'section .data\nbuf: db 0, 0, 10\n\nsection .text\nglobal _start\n\n_start:\n    mov rax, 0xAB\n    mov rcx, rax\n    shr rcx, 4\n    and rcx, 0xF\n    mov rdx, rax\n    and rdx, 0xF\n\n    cmp rcx, 9\n    jle .hi_digit\n    add rcx, 0x57\n    jmp .hi_store\n.hi_digit:\n    add rcx, 0x30\n.hi_store:\n    mov [buf], cl\n\n    cmp rdx, 9\n    jle .lo_digit\n    add rdx, 0x57\n    jmp .lo_store\n.lo_digit:\n    add rdx, 0x30\n.lo_store:\n    mov [buf + 1], dl\n\n    mov rax, 1\n    mov rdi, 1\n    lea rsi, [buf]\n    mov rdx, 3\n    syscall\n\n    mov rax, 60\n    xor rdi, rdi\n    syscall\n',
      },
      gotcha:
        "Writing `cl` and `dl` instead of `rcx` and `rdx` is not a style choice: the buffer holds bytes, and the full register holds eight of them.",
      check: {
        q: "How do you turn the nibble 0xB into the character `b`?",
        options: ["add 0x57", "add 0x30", "or 0x20", "sub 0x41"],
        answer: 0,
        why: "0xB + 0x57 = 0x62, which is `b`. Digits use 0x30 instead.",
      },
    },
    exercises: [
      {
        id: "asm-bits-1",
        title: "Print a nibble",
        difficulty: "warmup",
        prompt:
          "Without reading input, load the value 5, convert it to a hex character and print it followed by a newline.",
        io: "out: `5`",
        starter:
          'section .data\nbuf: db 0, 10\n\nsection .text\nglobal _start\n\n_start:\n    mov rax, 5\n    ; turn it into a character, store it, write two bytes\n',
        tests: [{ stdin: "", expected: "5\n" }],
        hints: ["5 is a digit, so `add al, 0x30`.", "Store into `[buf]`, then write two bytes."],
        solution:
          'section .data\nbuf: db 0, 10\n\nsection .text\nglobal _start\n\n_start:\n    mov rax, 5\n    add al, 0x30\n    mov [buf], al\n\n    mov rax, 1\n    mov rdi, 1\n    lea rsi, [buf]\n    mov rdx, 2\n    syscall\n\n    mov rax, 60\n    xor rdi, rdi\n    syscall\n',
      },
      {
        id: "asm-bits-2",
        title: "Two hex digits",
        difficulty: "medium",
        prompt: "Without reading input, print the value 0x3F as two lowercase hex characters followed by a newline.",
        io: "out: `3f`",
        starter:
          'section .data\nbuf: db 0, 0, 10\n\nsection .text\nglobal _start\n\n_start:\n    mov rax, 0x3F\n    ; high nibble, low nibble, two characters, one write\n',
        tests: [{ stdin: "", expected: "3f\n" }],
        hints: ["High nibble: `shr` by 4 then `and` with 0xF.", "Both nibbles here are digits, so 0x30 is enough."],
        solution:
          'section .data\nbuf: db 0, 0, 10\n\nsection .text\nglobal _start\n\n_start:\n    mov rax, 0x3F\n    mov rcx, rax\n    shr rcx, 4\n    and rcx, 0xF\n    add rcx, 0x30\n    mov [buf], cl\n\n    mov rdx, rax\n    and rdx, 0xF\n    add rdx, 0x30\n    mov [buf + 1], dl\n\n    mov rax, 1\n    mov rdi, 1\n    lea rsi, [buf]\n    mov rdx, 3\n    syscall\n\n    mov rax, 60\n    xor rdi, rdi\n    syscall\n',
      },
      {
        id: "asm-bits-3",
        title: "High nibble of the input",
        difficulty: "medium",
        prompt:
          "Read one byte from stdin and print its high nibble as a single hex character. The byte `Z` (0x5A) must print `5`.",
        io: "in: `Z` · out: `5`",
        starter:
          'section .data\nbuf: db 0\n\nsection .text\nglobal _start\n\n_start:\n    ; read one byte, shift right by four, print the nibble\n',
        tests: [
          { stdin: "Z", expected: "5" },
          { stdin: "a", expected: "6" },
        ],
        hints: ["`shr al, 4` keeps the high nibble.", "Add `0x30` and write one byte."],
        solution:
          'section .data\nbuf: db 0\n\nsection .text\nglobal _start\n\n_start:\n    xor rax, rax\n    xor rdi, rdi\n    lea rsi, [buf]\n    mov rdx, 1\n    syscall\n\n    mov al, [buf]\n    shr al, 4\n    add al, 0x30\n    mov [buf], al\n\n    mov rax, 1\n    mov rdi, 1\n    lea rsi, [buf]\n    mov rdx, 1\n    syscall\n\n    mov rax, 60\n    xor rdi, rdi\n    syscall\n',
      },
    ],
  },
];