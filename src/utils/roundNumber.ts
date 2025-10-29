import formatNumber from './formatNumber';

const roundNumber = (number: number, discount: number, numberRound?: number) => {
  const multiplier = Math.pow(10, numberRound || 0);
  //số mũ. vd: Math.pow(10, -2) = 10^-2
  return formatNumber(Math.round((number / (100 - discount)) * 100 * multiplier) / multiplier);
};

export default roundNumber;
