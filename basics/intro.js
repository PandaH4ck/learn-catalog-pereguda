const catalogName = 'Мережевий та веб-каталог';

function describeDuration(minutes) {
  if (minutes <= 15) {
    return `${catalogName}: швидкий огляд (${minutes} хв)`;
  }
  return `${catalogName}: поглиблене опрацювання (${minutes} хв)`;
}

console.log(describeDuration(15));
console.log(describeDuration(16));
