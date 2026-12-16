// Cards that are not glossary definitions: the numbers, formulas, commands and
// bench habits you have to recall without looking anything up.
// ids are prefixed dr- so they never collide with a compendium entry.

const card = (id, category, front, back) => ({ id: `dr-${id}`, category, front, back, tags: ["drill"] });

export const DRILL_CARDS = [
  // ── Formulas ──────────────────────────────────────────────────────────────
  card("tau", "Formulas", "RC time constant: the formula, and the value at 1τ, 3τ and 5τ.", "τ = RC. One τ charges to 63 %, three τ to ~95 %, five τ to ~99 % — the usual definition of settled."),
  card("fc", "Formulas", "Cutoff frequency of a first-order RC low-pass, and the phase there.", "f_c = 1 / (2πRC). That is the −3 dB point, where the output is 0.707 of the input and lags by 45°."),
  card("z", "Formulas", "Impedance of a capacitor and of an inductor at frequency f.", "Z_C = 1 / (jωC), Z_L = jωL, with ω = 2πf. The capacitor's impedance falls with frequency, the inductor's rises."),
  card("rms", "Formulas", "RMS of a sine wave, given its peak.", "V_rms = V_peak / √2 ≈ 0.707 · V_peak. A 3.3 V peak sine delivers 2.33 V RMS into a resistive load."),
  card("divider", "Formulas", "The resistor divider rule, and what it assumes.", "V_out = V_in · R2 / (R1 + R2), with R2 the resistor to ground. It assumes nothing downstream draws current."),
  card("db", "Formulas", "Decibels for voltage and for power, and what +6 dB means.", "dB = 20 log10(V1/V2) = 10 log10(P1/P2). +6 dB is about double the voltage; +20 dB is ten times."),
  card("nyquist", "Formulas", "Nyquist: the sample rate a signal needs, and what happens if you break it.", "Sample at more than twice the highest frequency present. Below that, content folds back as an alias that no filter afterwards can remove."),
  card("hw", "Formulas", "Hamming weight, and why it appears in a power analysis.", "The number of 1 bits in a value. Leakage tracks it closely, so correlating measured power against the HW of a guessed intermediate recovers the key."),
  card("lsb", "Formulas", "The size of one LSB on an n-bit ADC.", "LSB = V_ref / 2^n. On a 12-bit, 3.3 V reference one count is about 0.8 mV."),
  card("period", "Formulas", "Clock period from frequency, and the period of a 16 MHz clock.", "T = 1/f. 16 MHz is 62.5 ns per cycle, so a 62.5 ns glitch is one clock of work."),
  card("parallel", "Formulas", "Resistors in series and in parallel.", "Series: add them. Parallel: 1/R = 1/R1 + 1/R2 + …, which for two resistors is R1·R2 / (R1 + R2)."),
  card("rise", "Formulas", "Rise time from bandwidth, and the probe bandwidth that follows.", "t_r ≈ 0.35 / BW. Choose a probe with at least 3–5× the bandwidth of the fastest edge you need to see."),

  // ── Constants ─────────────────────────────────────────────────────────────
  card("jtag", "Constants", "The four mandatory JTAG signals, and what each does.", "TCK clocks the TAP, TMS walks the state machine, TDI shifts data in, TDO shifts it out. TRST, VREF and GND are optional or support."),
  card("swd", "Constants", "The two wires of SWD.", "SWDIO (bidirectional data) and SWCLK (clock), plus GND and VREF. It replaces the five-wire JTAG on most ARM Cortex parts."),
  card("uart", "Constants", "What 8N1 means, and the idle state of a UART line.", "8 data bits, no parity, 1 stop bit. The line idles high, and a start bit pulls it low — that edge is what a scope triggers on."),
  card("i2c", "Constants", "I²C: addressing, the pull-ups, and how a transfer is acknowledged.", "7-bit addresses (usually written as 8-bit with the R/W bit), open-drain lines with pull-ups to Vcc, ACK driven low by the receiver on the ninth clock."),
  card("spi", "Constants", "SPI mode 0: what CPOL and CPHA are set to.", "CPOL = 0 (clock idles low), CPHA = 0 (data sampled on the first, rising edge). Mismatched modes give shifted, useless bytes."),
  card("aes", "Constants", "AES block size, key sizes and round counts.", "128-bit block. Keys of 128, 192 or 256 bits, giving 10, 12 or 14 rounds. The last round drops MixColumns."),
  card("sha256", "Constants", "SHA-256 digest size and internal block size.", "A 256-bit (32-byte) digest built from 512-bit blocks, 64 rounds per block."),
  card("crc32", "Constants", "The CRC-32 polynomial, in both normal and reflected form.", "0x04C11DB7, or 0xEDB88320 reflected, which is what most software implementations use. Init 0xFFFFFFFF, final XOR 0xFFFFFFFF."),
  card("ttl", "Constants", "5 V TTL input thresholds, and the CMOS rule of thumb.", "TTL: V_IH ≥ 2.0 V, V_IL ≤ 0.8 V. CMOS is roughly 0.7·V_dd high and 0.3·V_dd low, so a 3.3 V CMOS output may not clear a 5 V TTL input's high threshold."),
  card("can", "Constants", "Typical CAN bit rates and the termination a bus needs.", "125, 250 or 500 kbit/s in automotive use, 1 Mbit/s on a bench. Exactly two 120 Ω terminators, one at each physical end of the bus."),

  // ── Commands ──────────────────────────────────────────────────────────────
  card("strings", "Commands", "First two commands on an unknown firmware image.", "`binwalk -E fw.bin` for entropy (flat means compressed or encrypted), then `strings -n 8 fw.bin | less` for build paths, versions and banners."),
  card("extract", "Commands", "Extract a filesystem out of a firmware dump.", "`binwalk -eM fw.bin` carves the recognised sections; then mount the result read-only with `sudo mount -o loop,ro rootfs.squashfs /mnt/fw`."),
  card("flashrom", "Commands", "Read and write a SPI flash chip with flashrom over a CH341A.", "`flashrom -p ch341a_spi -r dump.bin` to read, `-w dump.bin` to write. Read twice and compare before you ever write."),
  card("cmp", "Commands", "Compare two firmware images byte by byte.", "`cmp -l a.bin b.bin | head` lists the offsets that differ; `vbindiff` or `xxd` side by side when you need to read them."),
  card("uboot", "Commands", "How you get a U-Boot prompt over UART.", "Open the port at 115200 8N1 and send a key during the countdown to interrupt `bootdelay`. Then `printenv`, and `setenv bootargs` before `bootm`."),
  card("ghidra", "Commands", "Import a raw firmware blob into Ghidra headless.", "`analyzeHeadless <proj> <name> -import fw.bin -processor ARM:LE:32:Cortex` — the processor and endianness are the two arguments that matter."),
  card("openocd", "Commands", "Attach GDB to a target through OpenOCD.", "`openocd -f interface/stlink.cfg -f target/stm32f1x.cfg`, then `gdb -ex \"target extended-remote :3333\" ./fw.elf`."),
  card("tshark", "Commands", "Pull raw payload bytes out of a capture with tshark.", "`tshark -r cap.pcap -Y \"usb\" -T fields -e usb.capdata` prints the data field per packet; `-e frame.time_relative` adds timing for side-channel work."),
  card("flashid", "Commands", "Identify an unknown SPI flash chip from software.", "`flashrom --flash-name` (or reading the JEDEC ID at 0x9F) gives the manufacturer and device bytes, which map to a datasheet."),
  card("esptool", "Commands", "Read a whole ESP32 flash image.", "`esptool.py --port /dev/ttyUSB0 read_flash 0 0x400000 fw.bin`, then `esptool.py image_info --version 2 fw.bin` for the header fields."),

  // ── Benchcraft ────────────────────────────────────────────────────────────
  card("first-three", "Benchcraft", "The first three things you do to a board you have never seen.", "Unplug every source of power, photograph both sides at good light, and continuity-check ground against the USB shell or a bulk-cap negative."),
  card("find-gnd", "Benchcraft", "Two quick ways to find ground on an unknown board.", "Continuity to the USB connector shell or mounting-hole plating, or to the negative pad of the largest electrolytic capacitor."),
  card("find-uart", "Benchcraft", "How you find a UART header on a consumer board.", "Look for three or four pads or a 0.1\" header near the SoC or the boot flash. TX idles high at 3V3; sweep the pads with a scope during boot and the one that toggles is TX."),
  card("qfn", "Benchcraft", "Hot-air settings and order of operations for lifting a QFN.", "Preheat the board to ~150 °C, flux, then 350 °C at low airflow. Lift only after the solder is fully molten — the joint should move, not the part."),
  card("esd", "Benchcraft", "The practical ESD discipline before you touch a bare board.", "Wrist strap to the same ground as the mat, no synthetic sleeves, handle boards by the edges, and discharge the supply's bulk caps before probing."),
  card("probe-loading", "Benchcraft", "Why a 10× probe is the right default on a 1.8 V bus.", "A 1× probe loads the node with ~100 pF and can stop a bus or smear the edges; 10× drops it to ~10 pF and adds a 10 MΩ load instead."),
  card("shunt", "Benchcraft", "How you measure the current a board draws during boot.", "Put a small shunt in series with the supply rail and read it differentially, or use a current probe. Keep the shunt value low so the rail does not sag."),
  card("strap", "Benchcraft", "The board will not enter its bootloader. What do you check first?", "The boot strap pins and their pull resistors, the crystal or clock input, and the rail voltage — before blaming the cable or the tool."),
  card("first-power", "Benchcraft", "How you power up a board you just repaired, for the first time.", "A current-limited bench supply at the expected voltage, limit set near 1.2× the expected draw, watching the current before touching anything."),
  card("reflow-check", "Benchcraft", "How you check a solder joint you cannot see under a BGA.", "X-ray if you have it; otherwise check the rails for shorts, tap the part while watching the supply current, and reflow with flux if a rail droops."),

  // ── Measurement ───────────────────────────────────────────────────────────
  card("termination", "Measurement", "Why 50 Ω termination matters on a fast signal.", "It matches the cable and kills the reflection that would otherwise ring on every edge. A scope's 1 MΩ input with a long lead rings; the 50 Ω path does not."),
  card("aliasing", "Measurement", "What aliasing looks like on a scope and how you avoid it.", "A faster signal appearing at a lower, wrong frequency that shifts as you change the time base. Set the time base from the signal, not from auto-set, and low-pass first."),
  card("averaging", "Measurement", "What scope averaging fixes and what it cannot.", "It reduces random noise by √N. It cannot remove a coherent interferer or a jitter that repeats — those need a different trigger or a filter."),
  card("diff-probe", "Measurement", "What a differential probe buys you.", "Common-mode rejection: you can measure across a shunt or between two live nodes that are not ground referenced, without shorting either to earth."),
  card("esr", "Measurement", "Why decoupling capacitors are placed at the pin, and what ESR does.", "Low ESR keeps the rail stiff at high frequency, and the short path to the pin keeps the loop inductance low. A cap an inch away is an inductor at 100 MHz."),
  card("counter", "Measurement", "Frequency counter or scope: which one, and why.", "The counter for stability and long-term drift, the scope for shape, jitter and edge quality. A counter will happily lock onto a signal with terrible edges."),
  card("ground-clip", "Measurement", "What the probe's ground clip actually does, and the mistake to avoid.", "It returns the probe's current and sets the reference. Clip it to the nearest ground point — the long lead turns into an antenna and adds ringing to every edge."),
  card("jitter", "Measurement", "How you see jitter on a scope.", "Trigger on the clock and use persistence or an eye diagram: the trace thickens horizontally. Measure it as peak-to-peak at a fixed threshold, not by eye on a single edge."),
];