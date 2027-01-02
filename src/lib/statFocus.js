// The stats each combat style wants most, best first.
export function statFocus(c) {
  const f = c.role?.function;
  const p = c.role?.prefix;
  if (f === 'Healer') return ['HP', 'Healing Efficiency', 'Ultimate Charge Efficiency'];
  if (f === 'Breaker') return ['Break DMG', 'Break Exploit', 'ATK'];
  if (f === 'Support')
    return p === 'Resonance'
      ? ['Ultimate Charge Efficiency', 'Resonance CRIT', 'ATK']
      : ['Ultimate Charge Efficiency', 'ATK', 'CRIT Rate'];
  if (p === 'Resonance') return ['Resonance CRIT', 'Resonance CRIT Multiplier', 'ATK', `${c.attribute} DMG`];
  return ['CRIT Rate', 'CRIT DMG', 'ATK', `${c.attribute} DMG`];
}
