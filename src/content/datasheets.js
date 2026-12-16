// Datasheets and manufacturer documentation for every instrument in the kit.
// Links point at the vendor's own documentation wherever one exists.
export const DATASHEETS = {
  "chipwhisperer-husky": [
    { label: "ChipWhisperer docs", url: "https://chipwhisperer.readthedocs.io/" },
    { label: "NewAE Technology", url: "https://www.newaec.com/" },
  ],
  "cw308-target": [
    { label: "NewAE target docs", url: "https://www.newaec.com/" },
    { label: "STM32F303 datasheet", url: "https://www.st.com/en/microcontrollers-microprocessors/stm32f303.html" },
  ],
  tigard: [{ label: "Tigard repository and pinout", url: "https://github.com/tigard-tools/tigard" }],
  "bus-pirate": [
    { label: "Bus Pirate documentation", url: "https://dangerousprototypes.com/docs/Bus_Pirate" },
  ],
  faultycat: [{ label: "FaultyCat repository", url: "https://github.com/newaetech/faultycat" }],
  "saleae-logic": [
    { label: "Saleae documentation", url: "https://docs.saleae.com/" },
    { label: "Saleae", url: "https://www.saleae.com/" },
  ],
  oscilloscope: [
    { label: "XYZs of Oscilloscopes", url: "https://www.tek.com/en/documents/primer/xyzs-oscilloscopes" },
  ],
  "bench-psu": [{ label: "Rigol power supplies", url: "https://www.rigolna.com/" }],
  multimeter: [{ label: "Fluke 87V", url: "https://www.fluke.com/en-us/product/digital-multimeters/fluke-87v" }],
  "usb-uart": [
    { label: "USB-UART bridge drivers", url: "https://www.silabs.com/developers/usb-to-uart-bridge-vcp-drivers" },
  ],
  "swd-probe": [{ label: "SEGGER J-Link", url: "https://www.segger.com/products/debug-probes/j-link/" }],
  "hot-air": [{ label: "Hakko", url: "https://www.hakko.com/english/" }],
  "breadboard-kit": [
    { label: "How to use a breadboard", url: "https://learn.sparkfun.com/tutorials/how-to-use-a-breadboard" },
  ],
  "soic-clips": [{ label: "Pomona test accessories", url: "https://www.pomonaelectronics.com/" }],
  "flash-reader": [{ label: "Total Phase programmers", url: "https://www.totalphase.com/" }],
  "function-gen": [{ label: "Siglent instruments", url: "https://siglentna.com/" }],
  esd: [{ label: "ESD Association standards", url: "https://www.esda.org/" }],
  "logic-ics": [{ label: "TI logic products", url: "https://www.ti.com/logic-circuit/overview" }],

  "chipwhisperer-nano": [
    { label: "ChipWhisperer docs", url: "https://chipwhisperer.readthedocs.io/" },
  ],
  "cw-lite": [{ label: "ChipWhisperer docs", url: "https://chipwhisperer.readthedocs.io/" }],
  "cw305-fpga": [
    { label: "NewAE Technology", url: "https://www.newaec.com/" },
    { label: "Artix-7 family datasheet", url: "https://www.amd.com/en/products/adaptive-socs-and-fpgas/fpga/artix-7.html" },
  ],
  "saleae-pro16": [{ label: "Logic Pro 16 documentation", url: "https://docs.saleae.com/" }],
  "dslogic-u3pro16": [{ label: "DreamSourceLab", url: "https://www.dreamsourcelab.com/" }],
  "analog-discovery-3": [{ label: "Analog Discovery 3", url: "https://digilent.com/shop/analog-discovery-3/" }],
  "picoscope-5244d": [{ label: "PicoScope 5000D series", url: "https://www.picotech.com/oscilloscope/5000/flexible-resolution-oscilloscope" }],
  "rigol-ds1054z": [{ label: "Rigol DS1000Z series", url: "https://www.rigolna.com/" }],
  "tek-tbs2104x": [{ label: "Tektronix TBS2000 series", url: "https://www.tek.com/en/digital-oscilloscope/tbs2000" }],
  "current-probe": [{ label: "Tektronix current probes", url: "https://www.tek.com/en/products/oscilloscopes/current-probes" }],
  "diff-probe": [{ label: "Micsig probes", url: "https://www.micsig.com/" }],
  "em-probe": [{ label: "Langer EMV-Technik", url: "https://www.langer-emv.de/en/" }],
  "fluke-87v": [{ label: "Fluke 87V", url: "https://www.fluke.com/en-us/product/digital-multimeters/fluke-87v" }],
  "bench-dmm": [{ label: "Keysight 34465A", url: "https://www.keysight.com/us/en/products/digital-multimeters.html" }],
  "thermal-camera": [{ label: "FLIR E8", url: "https://www.flir.com/products/e8-xt/" }],
  awg: [{ label: "Siglent SDG series", url: "https://siglentna.com/" }],
  hackrf: [
    { label: "HackRF documentation", url: "https://hackrf.readthedocs.io/" },
    { label: "Great Scott Gadgets", url: "https://greatscottgadgets.com/hackrf/one/" },
  ],
  "rtl-sdr": [{ label: "RTL-SDR documentation", url: "https://www.rtl-sdr.com/rtl-sdr-quick-start-guide/" }],
  ubertooth: [{ label: "Ubertooth documentation", url: "https://ubertooth.readthedocs.io/" }],
  "nrf-sniffer": [{ label: "nRF Sniffer for Bluetooth LE", url: "https://www.nordicsemi.com/Products/Development-tools/nRF-Sniffer-for-Bluetooth-LE" }],
  "nrf52840-dk": [{ label: "nRF52840 DK", url: "https://www.nordicsemi.com/Products/Development-hardware/nRF52840-DK" }],
  "stm32-nucleo": [{ label: "Nucleo-F411RE", url: "https://www.st.com/en/evaluation-tools/nucleo-f411re.html" }],
  pico: [{ label: "RP2040 datasheet", url: "https://www.raspberrypi.com/documentation/microcontrollers/rp2040.html" }],
  icebreaker: [{ label: "iCEBreaker repository", url: "https://github.com/icebreaker-fpga/icebreaker" }],
  jlink: [{ label: "J-Link documentation", url: "https://www.segger.com/products/debug-probes/j-link/" }],
  stlink: [{ label: "ST-Link V3SET", url: "https://www.st.com/en/development-tools/stlink-v3set.html" }],
  "black-magic": [{ label: "Black Magic Probe docs", url: "https://black-magic.org/" }],
  jtagulator: [{ label: "JTAGulator repository", url: "https://github.com/grandideastudio/jtagulator" }],
  glasgow: [{ label: "Glasgow documentation", url: "https://glasgow-embedded.org/" }],
  hydrabus: [{ label: "HydraBus repository", url: "https://github.com/hydrabus/hydrabus" }],
  greatfet: [{ label: "GreatFET documentation", url: "https://greatscottgadgets.com/greatfet/" }],
  aardvark: [{ label: "Total Phase Aardvark", url: "https://www.totalphase.com/products/aardvark-i2cspi/" }],
  proxmark3: [{ label: "Proxmark3 documentation", url: "https://github.com/RfidResearchGroup/proxmark3" }],
  chipshouter: [{ label: "NewAE Technology", url: "https://www.newaec.com/" }],
  picoemp: [{ label: "PicoEMP repository", url: "https://github.com/newaetech/chipshouter-picoemp" }],
  "emfi-transducer": [{ label: "Riscure", url: "https://www.riscure.com/" }],
  ppk2: [{ label: "Power Profiler Kit II", url: "https://www.nordicsemi.com/Products/Development-hardware/Power-Profiler-Kit-2" }],
  "dc-load": [{ label: "B&K Precision 8500", url: "https://www.bkprecision.com/products/dc-electronic-loads/8500" }],
  smu: [{ label: "Keithley 2450", url: "https://www.tek.com/en/source-measure-units/2450" }],
  microscope: [{ label: "AmScope", url: "https://amscope.com/" }],
  "soldering-station": [{ label: "Hakko FX-888D", url: "https://www.hakko.com/english/" }],
  "hot-air-station": [{ label: "Quick", url: "https://www.quick-global.com/" }],
  tagconnect: [{ label: "Tag-Connect", url: "https://www.tag-connect.com/" }],
  "shunt-set": [{ label: "Vishay resistor datasheets", url: "https://www.vishay.com/resistors/" }],
  "sma-kit": [{ label: "Amphenol RF connectors", url: "https://www.amphenolrf.com/" }],
};

export function datasheetsFor(id) {
  return DATASHEETS[id] || [];
}

export const DATASHEET_COUNT = Object.values(DATASHEETS).reduce(
  (n, list) => n + list.length,
  0
);