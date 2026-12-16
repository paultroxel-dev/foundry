/** What an ADC actually resolves once the source, the amplifier and the converter have all added noise. */
export function budget({ bits, vref, gain, signalMv, sourceUv, enNv, bandwidthKhz, adcUv }) {
  const lsb = vref / 2 ** bits;
  const quantization = lsb / Math.sqrt(12);
  const ampNoise = enNv * 1e-9 * Math.sqrt(Math.max(bandwidthKhz, 0.001) * 1e3);
  const sourceNoise = sourceUv * 1e-6;
  const adcReferred = adcUv * 1e-6 / Math.max(gain, 0.001);
  const inputNoise = Math.hypot(sourceNoise, ampNoise, adcReferred);

  const signalPeak = signalMv * 1e-3 * Math.max(gain, 0.001);
  const signalRms = signalPeak / Math.SQRT2;
  const noiseAtAdc = Math.hypot(inputNoise * gain, quantization);
  const snr = 20 * Math.log10(signalRms / Math.max(noiseAtAdc, 1e-12));
  const enob = Math.max(0, Math.min(bits, (snr - 1.76) / 6.02));
  const fullScaleGain = vref / 2 / Math.max(signalMv * 1e-3, 1e-9);

  return {
    lsb,
    snr,
    idealSnr: 6.02 * bits + 1.76,
    enob,
    lost: bits - enob,
    fullScaleGain,
    clipping: gain > fullScaleGain,
    noiseLsb: noiseAtAdc / lsb,
    noise: {
      source: sourceNoise * 1e6,
      amplifier: ampNoise * 1e6,
      adc: adcReferred * 1e6,
    },
  };
}