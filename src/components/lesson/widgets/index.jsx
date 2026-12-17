import KMapLab from "./KMapLab";
import BitfieldLab from "./BitfieldLab";
import TimingLab from "./TimingLab";
import FsmLab from "./FsmLab";
import DividerLab from "./DividerLab";
import RcLab from "./RcLab";
import SamplingLab from "./SamplingLab";
import CpaLab from "./CpaLab";
import GlitchLab from "./GlitchLab";
import XorLab from "./XorLab";
import PhasorLab from "./PhasorLab";
import BayesLab from "./BayesLab";
import ConvolutionLab from "./ConvolutionLab";
import ModelLab from "./ModelLab";
import AskLab from "./AskLab";
import MatchLab from "./MatchLab";
import OrderLab from "./OrderLab";
import ResumeGrader from "@/components/career/ResumeGrader";

export const WIDGETS = {
  model: ModelLab,
  ask: AskLab,
  match: MatchLab,
  order: OrderLab,
  kmap: KMapLab,
  bitfield: BitfieldLab,
  timing: TimingLab,
  fsm: FsmLab,
  divider: DividerLab,
  rc: RcLab,
  sampling: SamplingLab,
  cpa: CpaLab,
  glitch: GlitchLab,
  xor: XorLab,
  phasor: PhasorLab,
  bayes: BayesLab,
  convolution: ConvolutionLab,
  "resume-grader": ResumeGrader,
};


import Drill from "./Drill";
import Ladder from "./Ladder";

export function getWidget(name) {
  if (typeof name === "string" && name.startsWith("drill-")) return Drill;
  if (typeof name === "string" && name.startsWith("ladder-")) return Ladder;
  return WIDGETS[name] || null;
}