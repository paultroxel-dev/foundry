export const ASM_TRACK = {
  id: "asm",
  language: "asm",
  title: "x86-64 assembly, from scratch",
  blurb:
    "Linux syscalls, registers, loops and a division routine for decimal output. No compiler to hide behind: every byte you print, you placed.",
  level: "after c",
  modules: [
    {
      id: "asm-registers",
      title: "Registers, mov and the exit syscall",
      summary: "Sixteen registers, one syscall table, and `_start` as the only entry point.",
      teach: {
        lead:
          "An x86-64 program is a sequence of instructions over sixteen registers. The kernel drops you at `_start` with nothing set up, and `syscall` is how you ask for anything at all, including your own exit.",
        points: [
          "`rax` holds the syscall number: 1 is write, 60 is exit.",
          "write takes `rdi` (fd), `rsi` (buffer address) and `rdx` (length).",
          "`lea rsi, [msg]` loads the address of a label; `mov rax, [msg]` would load the bytes at it.",
          "`db \"OK\", 10` declares bytes: 10 is the newline, so no escape is needed.",
        ],
        example: {
          caption: "Two bytes and a newline, then a clean exit",
          stdin: "",
          expected: "hi\n",
          code:
            'section .data\nmsg: db "hi", 10\n\nsection .text\nglobal _start\n\n_start:\n    mov rax, 1\n    mov rdi, 1\n    lea rsi, [msg]\n    mov rdx, 3\n    syscall\n\n    mov rax, 60\n    xor rdi, rdi\n    syscall\n',
        },
        gotcha: "`mov rax, msg` loads the address; `mov rax, [msg]` loads the first eight bytes stored there. One bracket, entirely different program.",
        check: {
          q: "Which register holds the syscall number?",
          options: ["rax", "rdi", "rsi", "rdx"],
          answer: 0,
          why: "The kernel reads the call number from rax, and the arguments from rdi, rsi, rdx and friends.",
        },
      },
      exercises: [
        {
          id: "asm-registers-1",
          title: "Print OK",
          difficulty: "warmup",
          prompt: "Print the two bytes `OK` followed by a newline, then exit with status 0.",
          io: "out: `OK` on its own line",
          starter:
            'section .data\nmsg: db "OK", 10\n\nsection .text\nglobal _start\n\n_start:\n    ; write the message, then exit\n',
          tests: [{ stdin: "", expected: "OK\n" }],
          hints: ["The message is 3 bytes: O, K and the newline.", "`mov rax, 1` then `mov rdi, 1` then the address and length, then `syscall`."],
          solution:
            'section .data\nmsg: db "OK", 10\n\nsection .text\nglobal _start\n\n_start:\n    mov rax, 1\n    mov rdi, 1\n    lea rsi, [msg]\n    mov rdx, 3\n    syscall\n\n    mov rax, 60\n    xor rdi, rdi\n    syscall\n',
        },
        {
          id: "asm-registers-2",
          title: "Print a computed digit",
          difficulty: "warmup",
          prompt:
            "Without reading any input, add 3 and 4 and print the result as a single ASCII digit followed by a newline.",
          io: "out: `7`",
          starter:
            'section .data\nbuf: db 0, 10\n\nsection .text\nglobal _start\n\n_start:\n    ; add 3 and 4, turn it into a character, write two bytes\n',
          tests: [{ stdin: "", expected: "7\n" }],
          hints: ["A digit character is its value plus `'0'` (48).", "Store it into `buf` and write 2 bytes from `buf`."],
          solution:
            'section .data\nbuf: db 0, 10\n\nsection .text\nglobal _start\n\n_start:\n    mov al, 3\n    add al, 4\n    add al, \'0\'\n    mov [buf], al\n\n    mov rax, 1\n    mov rdi, 1\n    lea rsi, [buf]\n    mov rdx, 2\n    syscall\n\n    mov rax, 60\n    xor rdi, rdi\n    syscall\n',
        },
        {
          id: "asm-registers-3",
          title: "Two lines",
          difficulty: "warmup",
          prompt: "Print `RAX` on one line and `RBX` on the next, then exit with status 0.",
          io: "out: `RAX` then `RBX`",
          starter:
            'section .data\nmsg: db "RAX", 10, "RBX", 10\n\nsection .text\nglobal _start\n\n_start:\n    ; one write is enough\n',
          tests: [{ stdin: "", expected: "RAX\nRBX\n" }],
          hints: ["Both lines are contiguous in `.data`, so one write with length 8 covers it."],
          solution:
            'section .data\nmsg: db "RAX", 10, "RBX", 10\n\nsection .text\nglobal _start\n\n_start:\n    mov rax, 1\n    mov rdi, 1\n    lea rsi, [msg]\n    mov rdx, 8\n    syscall\n\n    mov rax, 60\n    xor rdi, rdi\n    syscall\n',
        },
      ],
    },
    {
      id: "asm-loops",
      title: "Loops, memory and the read syscall",
      summary: "Read into a stack buffer, loop over the count the kernel returned, write it back.",
      teach: {
        lead:
          "read (syscall 0) fills a buffer and returns the number of bytes it got in `rax`. That count, not the size of the buffer, is your loop bound. Get that wrong and you print whatever was already on the stack.",
        points: [
          "syscall 0 with `rdi = 0`, `rsi = buffer`, `rdx = max bytes` reads from stdin.",
          "Save the returned length before the next syscall overwrites `rax`.",
          "`mov al, [rsp + rcx]` loads one byte; `cmp al, 'a'` compares it.",
          "`sub rsp, 128` reserves stack space for the buffer; no malloc needed.",
        ],
        example: {
          caption: "Echo the input back, using the length the kernel returned",
          stdin: "hello\n",
          expected: "hello\n",
          code:
            'section .text\nglobal _start\n\n_start:\n    sub rsp, 128\n    xor rax, rax\n    xor rdi, rdi\n    mov rsi, rsp\n    mov rdx, 128\n    syscall\n\n    mov rbx, rax\n\n    mov rax, 1\n    mov rdi, 1\n    mov rsi, rsp\n    mov rdx, rbx\n    syscall\n\n    mov rax, 60\n    xor rdi, rdi\n    syscall\n',
        },
        gotcha: "Reusing `rsi` for the write without reloading the buffer address is the first bug almost everyone writes.",
        check: {
          q: "After `read`, the number of bytes read is in:",
          options: ["rax", "rdx", "rcx", "rdi"],
          answer: 0,
          why: "Syscalls return their result in rax, so the length has to be moved somewhere safe before the next call.",
        },
      },
      exercises: [
        {
          id: "asm-loops-1",
          title: "Uppercase the input",
          difficulty: "core",
          prompt:
            "Read the input, convert every lowercase ASCII letter to uppercase, and write the whole buffer back. Everything else passes through unchanged.",
          io: "in: `abc` · out: `ABC`",
          starter:
            'section .text\nglobal _start\n\n_start:\n    sub rsp, 128\n    ; read, then loop over the bytes\n    xor rax, rax\n    xor rdi, rdi\n    mov rsi, rsp\n    mov rdx, 128\n    syscall\n    mov rbx, rax\n',
          tests: [{ stdin: "abc\n", expected: "ABC\n" }],
          hints: [
            "Compare each byte against `'a'` and `'z'`; skip when it is outside.",
            "`sub al, 32` converts one lowercase letter.",
            "Write back with the saved length in `rbx`, not the buffer size.",
          ],
          solution:
            'section .text\nglobal _start\n\n_start:\n    sub rsp, 128\n    xor rax, rax\n    xor rdi, rdi\n    mov rsi, rsp\n    mov rdx, 128\n    syscall\n    mov rbx, rax\n\n    xor rcx, rcx\n.loop:\n    cmp rcx, rbx\n    jge .done\n    mov al, [rsp + rcx]\n    cmp al, \'a\'\n    jb .next\n    cmp al, \'z\'\n    ja .next\n    sub al, 32\n    mov [rsp + rcx], al\n.next:\n    inc rcx\n    jmp .loop\n.done:\n    mov rax, 1\n    mov rdi, 1\n    mov rsi, rsp\n    mov rdx, rbx\n    syscall\n\n    mov rax, 60\n    xor rdi, rdi\n    syscall\n',
        },
        {
          id: "asm-loops-2",
          title: "Reverse the input",
          difficulty: "core",
          prompt: "Read the input and write its bytes back in reverse order.",
          io: "in: `abcd` and a newline · out: the newline first, then `dcba`",
          starter:
            'section .text\nglobal _start\n\n_start:\n    sub rsp, 256\n    ; read into rsp, write the reverse into rsp+128\n    xor rax, rax\n    xor rdi, rdi\n    mov rsi, rsp\n    mov rdx, 128\n    syscall\n    mov rbx, rax\n',
          tests: [{ stdin: "abcd\n", expected: "\ndcba" }],
          hints: [
            "For output index i, read input index `length - 1 - i`.",
            "`mov dl, [rsp + rax]` then `mov [rsp + 128 + rcx], dl`.",
          ],
          solution:
            'section .text\nglobal _start\n\n_start:\n    sub rsp, 256\n    xor rax, rax\n    xor rdi, rdi\n    mov rsi, rsp\n    mov rdx, 128\n    syscall\n    mov rbx, rax\n\n    xor rcx, rcx\n.rev:\n    cmp rcx, rbx\n    jge .done\n    mov rax, rbx\n    sub rax, rcx\n    dec rax\n    mov dl, [rsp + rax]\n    mov [rsp + 128 + rcx], dl\n    inc rcx\n    jmp .rev\n.done:\n    mov rax, 1\n    mov rdi, 1\n    lea rsi, [rsp + 128]\n    mov rdx, rbx\n    syscall\n\n    mov rax, 60\n    xor rdi, rdi\n    syscall\n',
        },
        {
          id: "asm-loops-3",
          title: "Count the newlines",
          difficulty: "core",
          prompt:
            "Read the input and print how many newline bytes (10) it contains, as a single ASCII digit followed by a newline. The tests never send ten or more.",
          io: "in: two lines · out: `2`",
          starter:
            'section .text\nglobal _start\n\n_start:\n    sub rsp, 256\n    ; read, count bytes equal to 10, print the count as a digit\n    xor rax, rax\n    xor rdi, rdi\n    mov rsi, rsp\n    mov rdx, 128\n    syscall\n    mov rbx, rax\n',
          tests: [
            { stdin: "a\nb\n", expected: "2\n" },
            { stdin: "abc", expected: "0\n" },
          ],
          hints: ["`cmp al, 10` and `jne` past the increment.", "Store `count + '0'` and the newline at an offset clear of the input buffer."],
          solution:
            'section .text\nglobal _start\n\n_start:\n    sub rsp, 256\n    xor rax, rax\n    xor rdi, rdi\n    mov rsi, rsp\n    mov rdx, 128\n    syscall\n    mov rbx, rax\n\n    xor rcx, rcx\n    xor r8, r8\n.loop:\n    cmp rcx, rbx\n    jge .done\n    mov al, [rsp + rcx]\n    cmp al, 10\n    jne .next\n    inc r8\n.next:\n    inc rcx\n    jmp .loop\n.done:\n    add r8, \'0\'\n    mov [rsp + 200], r8b\n    mov byte [rsp + 201], 10\n\n    mov rax, 1\n    mov rdi, 1\n    lea rsi, [rsp + 200]\n    mov rdx, 2\n    syscall\n\n    mov rax, 60\n    xor rdi, rdi\n    syscall\n',
        },
      ],
    },
    {
      id: "asm-functions",
      title: "Division, the stack and decimal output",
      summary: "There is no printf. Printing a number is a divide loop and a reversal.",
      teach: {
        lead:
          "`call` pushes the return address and jumps; `ret` pops it. Keeping the stack balanced is the whole discipline. And printing a number means dividing by ten, keeping the remainders, and writing them in the opposite order to the one they came out in.",
        points: [
          "`div r8` divides `rdx:rax` by `r8`: clear `rdx` first or the quotient is garbage.",
          "Remainders come out least significant first, so reverse them before writing.",
          "`test rax, rax` then `jnz` loops until the quotient is zero.",
          "Save the length of the digit string; it becomes the write length.",
        ],
        example: {
          caption: "Print the constant 42 in decimal",
          stdin: "",
          expected: "42\n",
          code:
            'section .text\nglobal _start\n\n_start:\n    sub rsp, 64\n\n    lea rdi, [rsp + 32]\n    mov rax, 42\n    xor rcx, rcx\n    mov r8, 10\n.digits:\n    xor rdx, rdx\n    div r8\n    add dl, \'0\'\n    mov [rdi + rcx], dl\n    inc rcx\n    test rax, rax\n    jnz .digits\n\n    lea rsi, [rsp + 16]\n    mov r9, rcx\n    xor rcx, rcx\n.rev:\n    cmp rcx, r9\n    jge .out\n    mov rax, r9\n    sub rax, rcx\n    dec rax\n    mov dl, [rdi + rax]\n    mov [rsi + rcx], dl\n    inc rcx\n    jmp .rev\n.out:\n    mov byte [rsi + r9], 10\n    mov rax, 1\n    mov rdi, 1\n    lea rsi, [rsp + 16]\n    mov rdx, r9\n    inc rdx\n    syscall\n\n    mov rax, 60\n    xor rdi, rdi\n    syscall\n',
        },
        gotcha: "`div` reads the 128-bit pair `rdx:rax`. Leaving an old value in `rdx` makes the quotient overflow and the program dies with a floating point exception.",
        check: {
          q: "Why must rdx be zeroed before `div r8`?",
          options: [
            "div divides the 128-bit pair rdx:rax",
            "div stores the remainder in rdx first",
            "rdx is the divisor",
            "it is a habit, not a requirement",
          ],
          answer: 0,
          why: "The dividend is the two-register pair, so a stale rdx corrupts the result and can overflow the quotient.",
        },
      },
      exercises: [
        {
          id: "asm-functions-1",
          title: "Print the length of the input",
          difficulty: "core",
          prompt: "Read the input and print how many bytes it contains, in decimal, followed by a newline.",
          io: "in: `hello` · out: `6`",
          starter:
            'section .text\nglobal _start\n\n_start:\n    sub rsp, 256\n    ; read, then convert the returned length to decimal\n    xor rax, rax\n    xor rdi, rdi\n    mov rsi, rsp\n    mov rdx, 64\n    syscall\n    mov rbx, rax\n',
          tests: [{ stdin: "hello\n", expected: "6\n" }],
          hints: [
            "The length is already in `rbx`; divide it by 10 until the quotient is zero.",
            "Write the reversed digits plus a newline with one write.",
          ],
          solution:
            'section .text\nglobal _start\n\n_start:\n    sub rsp, 256\n    xor rax, rax\n    xor rdi, rdi\n    mov rsi, rsp\n    mov rdx, 64\n    syscall\n    mov rbx, rax\n\n    lea rdi, [rsp + 64]\n    mov rax, rbx\n    xor rcx, rcx\n    mov r8, 10\n.digits:\n    xor rdx, rdx\n    div r8\n    add dl, \'0\'\n    mov [rdi + rcx], dl\n    inc rcx\n    test rax, rax\n    jnz .digits\n\n    lea rsi, [rsp + 96]\n    mov r9, rcx\n    xor rcx, rcx\n.rev:\n    cmp rcx, r9\n    jge .out\n    mov rax, r9\n    sub rax, rcx\n    dec rax\n    mov dl, [rdi + rax]\n    mov [rsi + rcx], dl\n    inc rcx\n    jmp .rev\n.out:\n    mov byte [rsi + r9], 10\n    mov rax, 1\n    mov rdi, 1\n    lea rsi, [rsp + 96]\n    mov rdx, r9\n    inc rdx\n    syscall\n\n    mov rax, 60\n    xor rdi, rdi\n    syscall\n',
        },
        {
          id: "asm-functions-2",
          title: "Print the sum of the bytes",
          difficulty: "hard",
          prompt: "Read the input and print the sum of its byte values in decimal, followed by a newline.",
          io: "in: `ab` and a newline · out: `205`",
          starter:
            'section .text\nglobal _start\n\n_start:\n    sub rsp, 256\n    ; read, sum the bytes, then convert the sum to decimal\n    xor rax, rax\n    xor rdi, rdi\n    mov rsi, rsp\n    mov rdx, 128\n    syscall\n    mov rbx, rax\n',
          tests: [{ stdin: "ab\n", expected: "205\n" }],
          hints: [
            "`movzx rax, byte [rsp + rcx]` loads one byte without sign extension.",
            "Sum into a register the divide loop does not use, then copy it into `rax` for the division.",
          ],
          solution:
            'section .text\nglobal _start\n\n_start:\n    sub rsp, 256\n    xor rax, rax\n    xor rdi, rdi\n    mov rsi, rsp\n    mov rdx, 128\n    syscall\n    mov rbx, rax\n\n    xor rcx, rcx\n    xor r8, r8\n.loop:\n    cmp rcx, rbx\n    jge .itoa\n    movzx rax, byte [rsp + rcx]\n    add r8, rax\n    inc rcx\n    jmp .loop\n.itoa:\n    lea rdi, [rsp + 160]\n    mov rax, r8\n    xor rcx, rcx\n    mov r9, 10\n.digits:\n    xor rdx, rdx\n    div r9\n    add dl, \'0\'\n    mov [rdi + rcx], dl\n    inc rcx\n    test rax, rax\n    jnz .digits\n\n    lea rsi, [rsp + 192]\n    mov r10, rcx\n    xor rcx, rcx\n.rev:\n    cmp rcx, r10\n    jge .out\n    mov rax, r10\n    sub rax, rcx\n    dec rax\n    mov dl, [rdi + rax]\n    mov [rsi + rcx], dl\n    inc rcx\n    jmp .rev\n.out:\n    mov byte [rsi + r10], 10\n    mov rax, 1\n    mov rdi, 1\n    lea rsi, [rsp + 192]\n    mov rdx, r10\n    inc rdx\n    syscall\n\n    mov rax, 60\n    xor rdi, rdi\n    syscall\n',
        },
        {
          id: "asm-functions-3",
          title: "Popcount of the first byte",
          difficulty: "core",
          prompt:
            "Read one byte and print the number of set bits in it, as a single ASCII digit followed by a newline.",
          io: "in: `A` · out: `2`",
          starter:
            'section .text\nglobal _start\n\n_start:\n    sub rsp, 128\n    ; read exactly one byte, then count its set bits\n    xor rax, rax\n    xor rdi, rdi\n    mov rsi, rsp\n    mov rdx, 1\n    syscall\n',
          tests: [
            { stdin: "A", expected: "2\n" },
            { stdin: "C", expected: "3\n" },
          ],
          hints: [
            "`movzx rbx, byte [rsp]` loads the byte without sign extension.",
            "Loop while `rbx` is not zero: `and rax, 1` into the count, then `shr rbx, 1`.",
          ],
          solution:
            'section .text\nglobal _start\n\n_start:\n    sub rsp, 128\n    xor rax, rax\n    xor rdi, rdi\n    mov rsi, rsp\n    mov rdx, 1\n    syscall\n\n    movzx rbx, byte [rsp]\n    xor rcx, rcx\n.loop:\n    test rbx, rbx\n    jz .done\n    mov rax, rbx\n    and rax, 1\n    add rcx, rax\n    shr rbx, 1\n    jmp .loop\n.done:\n    add rcx, \'0\'\n    mov [rsp + 64], cl\n    mov byte [rsp + 65], 10\n\n    mov rax, 1\n    mov rdi, 1\n    lea rsi, [rsp + 64]\n    mov rdx, 2\n    syscall\n\n    mov rax, 60\n    xor rdi, rdi\n    syscall\n',
        },
      ],
    },
  ],
};