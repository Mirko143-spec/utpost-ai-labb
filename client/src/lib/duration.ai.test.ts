import { describe, it, expect } from 'vitest'
import { walkingMinutes, formatDuration } from './duration'

describe('walkingMinutes', () => {
  it('räknar 15 minuter per kilometer för en lätt guide', () => {
    expect(walkingMinutes(4, 'lätt')).toBe(60)
  })

  it('ger en medelsvår guide 25 procent längre gångtid än en lätt', () => {
    expect(walkingMinutes(4, 'medel')).toBe(75)
  })

  it('ger en svår guide 50 procent längre gångtid än en lätt', () => {
    expect(walkingMinutes(4, 'svår')).toBe(90)
  })

  it('behandlar en okänd svårighetsgrad som lätt', () => {
    expect(walkingMinutes(4, 'okänd')).toBe(60)
    expect(walkingMinutes(4, '')).toBe(60)
  })

  it('ger noll minuter för en guide utan längd', () => {
    expect(walkingMinutes(0, 'lätt')).toBe(0)
    expect(walkingMinutes(0, 'svår')).toBe(0)
  })

  it('lägger till rast för en guide på exakt 15 km', () => {
    expect(walkingMinutes(15, 'lätt')).toBe(255)
  })

  it('lägger till 30 minuters rast för en guide som är längre än 15 km', () => {
    expect(walkingMinutes(16, 'lätt')).toBe(270)
  })

  it('lägger till rasten redan strax över 15 km', () => {
    // 15,1 × 15 = 226,5 + 30 = 256,5, uppåt till närmaste kvart
    expect(walkingMinutes(15.1, 'lätt')).toBe(270)
  })

  it('lägger till rasten efter att svårighetsfaktorn har räknats in', () => {
    expect(walkingMinutes(16, 'svår')).toBe(390)
    expect(walkingMinutes(20, 'medel')).toBe(405)
  })

  it('avrundar alltid till en hel kvart', () => {
    for (const km of [0.3, 1.7, 3.3, 7.9, 12.2, 18.6]) {
      for (const difficulty of ['lätt', 'medel', 'svår']) {
        expect(walkingMinutes(km, difficulty) % 15).toBe(0)
      }
    }
  })

  it('avrundar uppåt även när tiden ligger under en halv kvart över en hel kvart', () => {
    expect(walkingMinutes(0.4, 'lätt')).toBe(15)
    expect(walkingMinutes(1, 'medel')).toBe(30)
  })

  it('avrundar uppåt när tiden ligger exakt mitt emellan två kvartar', () => {
    expect(walkingMinutes(0.5, 'lätt')).toBe(15)
    expect(walkingMinutes(1, 'svår')).toBe(30)
  })
})

describe('formatDuration', () => {
  it('visar bara minuter när tiden är under en timme', () => {
    expect(formatDuration(45)).toBe('45 min')
  })

  it('visar noll minuter som "0 min"', () => {
    expect(formatDuration(0)).toBe('0 min')
  })

  it('visar 59 minuter utan timmar', () => {
    expect(formatDuration(59)).toBe('59 min')
  })

  it('visar exakt en timme utan minuter', () => {
    expect(formatDuration(60)).toBe('1 h')
  })

  it('visar timmar och minuter strax över en hel timme', () => {
    expect(formatDuration(61)).toBe('1 h 1 min')
  })

  it('visar timmar och minuter när båda finns', () => {
    expect(formatDuration(150)).toBe('2 h 30 min')
  })

  it('visar bara timmar när tiden är ett jämnt antal timmar', () => {
    expect(formatDuration(180)).toBe('3 h')
  })
})
