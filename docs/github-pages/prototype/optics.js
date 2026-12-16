/* Tutorial values selected for this review, not measurements or a fit to the papers. */
export const shift = power => 30 * power  // pm, power in mW
export const transmission = (nm, power) => 1 - .9 / (1 + ((nm-1550-shift(power)/1000)/.035)**2)
export const response = (us,power) => shift(power)*(1-Math.exp(-us/6))
export const mode = (x,y) => Math.exp(-2*((x/.88)**2 + (y/.47)**2))
export const tooth = i => [.24,.44,.8,.46,.94,.75,1,.75,.94,.46,.8,.44,.24][i]
export const combTransmission = ghz => {
  const detuning=ghz-100*Math.round(ghz/100)
  const halfWidth=299792458*.035/(1550.24**2) // GHz, linearized about 8 mW
  return 1-.9/(1+(detuning/halfWidth)**2)
}
