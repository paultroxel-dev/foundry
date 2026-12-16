// Two drills for the AI course: the arithmetic you do before a prompt, generated
// fresh each run so repetition trains the estimate rather than one answer.
const rnd = (n) => Math.floor(Math.random() * n);
const pick = (arr) => arr[rnd(arr.length)];

const WORDS_PER_TOKEN = 0.75;

export const DRILLS_AI = [
  {
    id: "token-estimate",
    title: "Token Estimate",
    icon: "workflow",
    accent: "violet",
    blurb: "Everything you pay for is counted in tokens. Estimate before you paste, not after the bill.",
    seconds: 45,
    generate: () => {
      const words = pick([400, 750, 1200, 1800, 2500, 3200, 4000, 6000]);
      const tokens = Math.round(words / WORDS_PER_TOKEN);
      return {
        prompt: `${words} words of English prose, at 0.75 words per token. How many tokens?`,
        answer: String(tokens),
        hint: "Divide the word count by 0.75, which is the same as multiplying by four thirds.",
        format: "integer",
      };
    },
  },
  {
    id: "context-budget",
    title: "Context Budget",
    icon: "cpu",
    accent: "azure",
    blurb: "A window is a budget: instructions, passages and the answer all come out of it.",
    seconds: 60,
    generate: () => {
      const window = pick([8192, 16384, 32768, 128000]);
      const overhead = pick([600, 1200, 2500]);
      const chunk = pick([300, 400, 500]);
      const fits = Math.floor((window - overhead) / chunk);
      return {
        prompt: `A ${window} token window, ${overhead} tokens of instructions and question, ${chunk} tokens per passage. How many passages fit?`,
        answer: String(fits),
        hint: "Subtract the overhead first, then divide by the chunk size and round down.",
        format: "integer",
      };
    },
  },
];