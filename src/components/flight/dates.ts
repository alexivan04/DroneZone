/** Data locala in formatul AAAA-LL-ZZ, folosit de <input type="date">. */
export function toDateInput(date: Date) {
  const pad = (n: number) => String(n).padStart(2, '0');
  return `${date.getFullYear()}-${pad(date.getMonth() + 1)}-${pad(date.getDate())}`;
}

export const today = () => toDateInput(new Date());

/** Miezul noptii, ora locala. */
export const fromDateInput = (text: string) => new Date(`${text}T00:00`);

export const daysFromToday = (day: Date) =>
  Math.round((fromDateInput(toDateInput(day)).getTime() - fromDateInput(today()).getTime()) / 86_400_000);
