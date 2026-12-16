import LogicGateLab from "./LogicGateLab";
import KMapLab from "./KMapLab";
import CpuLab from "./CpuLab";
import FilterLab from "./FilterLab";
import StackLab from "./StackLab";
import BusLab from "./BusLab";
import GlitchLab from "./GlitchLab";
import SideChannelLab from "./SideChannelLab";
import UartRaceLab from "./UartRaceLab";
import JtagLab from "./JtagLab";
import HeapLab from "./HeapLab";
import WiringLab from "./WiringLab";
import ScopeLab from "./ScopeLab";
import AiBenchLab from "./AiBenchLab";
import ContractLab from "./ContractLab";
import EvalBenchLab from "./EvalBenchLab";
import ModeLab from "./ModeLab";
import KeyringLab from "./KeyringLab";
import TimingLab from "./TimingLab";

export const SIMULATORS = {
  logic: LogicGateLab,
  kmap: KMapLab,
  cpu: CpuLab,
  filter: FilterLab,
  stack: StackLab,
  bus: BusLab,
  glitch: GlitchLab,
  sidechannel: SideChannelLab,
  uartrace: UartRaceLab,
  jtag: JtagLab,
  heap: HeapLab,
  wiring: WiringLab,
  scope: ScopeLab,
  aibench: AiBenchLab,
  contract: ContractLab,
  evalbench: EvalBenchLab,
  modes: ModeLab,
  keyring: KeyringLab,
  timing: TimingLab,
};

export default function Simulator({ name, config }) {
  const C = SIMULATORS[name] || LogicGateLab;
  return <C config={config || {}} />;
}