import { getDaysLeft, getExpirationLabel, getExpirationStatus } from '../utils/expiration'

// Builds "YYYY-MM-DD" for a day relative to today
function dayFromToday(offset) {
  const d = new Date()
  d.setDate(d.getDate() + offset)
  return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`
}

describe('expiration helpers', () => {
  test('counts the days left until a date', () => {
    expect(getDaysLeft(dayFromToday(5))).toBe(5)
    expect(getDaysLeft(dayFromToday(0))).toBe(0)
    expect(getDaysLeft(dayFromToday(-2))).toBe(-2)
  })

  test('picks green / yellow / red like the badges', () => {
    expect(getExpirationStatus(10)).toBe('green')
    expect(getExpirationStatus(3)).toBe('yellow')
    expect(getExpirationStatus(1)).toBe('yellow')
    expect(getExpirationStatus(0)).toBe('red')
    expect(getExpirationStatus(-4)).toBe('red')
  })

  test('writes the label the user sees', () => {
    expect(getExpirationLabel(1)).toBe('1 day left')
    expect(getExpirationLabel(4)).toBe('4 days left')
    expect(getExpirationLabel(0)).toBe('Expires today')
    expect(getExpirationLabel(-1)).toBe('Expired 1 day ago')
    expect(getExpirationLabel(-3)).toBe('Expired 3 days ago')
  })
})
