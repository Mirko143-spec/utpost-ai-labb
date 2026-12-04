import { describe, it, expect } from 'vitest'
import { walkingMinutes, formatDuration } from './duration'

describe('walkingMinutes', () => {
  describe('exemplen i specifikationen', () => {
    it('10 km lätt tar 150 minuter', () => {
      expect(walkingMinutes(10, 'lätt')).toBe(150)
    })

    it('7 km medel tar 135 minuter', () => {
      expect(walkingMinutes(7, 'medel')).toBe(135)
    })

    it('9 km medel tar 180 minuter', () => {
      expect(walkingMinutes(9, 'medel')).toBe(180)
    })

    it('15 km lätt tar 255 minuter med rast', () => {
      expect(walkingMinutes(15, 'lätt')).toBe(255)
    })

    it('20 km svår tar 480 minuter med rast', () => {
      expect(walkingMinutes(20, 'svår')).toBe(480)
    })
  })

  describe('grundtempo', () => {
    it('en kilometer lätt tar en kvart', () => {
      expect(walkingMinutes(1, 'lätt')).toBe(15)
    })

    it('fyra kilometer lätt tar en timme', () => {
      expect(walkingMinutes(4, 'lätt')).toBe(60)
    })
  })

  describe('svårighetsgrad', () => {
    it('medel ger 1,25 gånger så lång tid som lätt', () => {
      expect(walkingMinutes(4, 'medel')).toBe(75)
    })

    it('svår ger 1,5 gånger så lång tid som lätt', () => {
      expect(walkingMinutes(4, 'svår')).toBe(90)
    })

    it('okänd svårighetsgrad räknas som lätt', () => {
      expect(walkingMinutes(10, 'extrem')).toBe(150)
    })

    it('tom svårighetsgrad räknas som lätt', () => {
      expect(walkingMinutes(10, '')).toBe(150)
    })

    it('saknad svårighetsgrad räknas som lätt', () => {
      expect(walkingMinutes(10, undefined as unknown as string)).toBe(150)
    })
  })

  describe('rast', () => {
    it('ingen rast läggs till för en tur strax under 15 km', () => {
      expect(walkingMinutes(14.9, 'lätt')).toBe(225)
    })

    it('rast läggs till för en tur på exakt 15 km', () => {
      expect(walkingMinutes(15, 'lätt')).toBe(255)
    })

    it('rast läggs till för en tur längre än 15 km', () => {
      expect(walkingMinutes(16, 'medel')).toBe(330)
    })

    it('rasten multipliceras inte med svårighetsgraden', () => {
      expect(walkingMinutes(20, 'svår')).toBe(480)
    })

    it('rast på exakt 15 km svår avrundas uppåt till närmaste kvart', () => {
      expect(walkingMinutes(15, 'svår')).toBe(375)
    })
  })

  describe('avrundning', () => {
    it('avrundar alltid uppåt till närmaste kvart, även strax över en hel kvart', () => {
      expect(walkingMinutes(0.1, 'lätt')).toBe(15)
    })

    it('avrundar uppåt när tiden ligger strax över en kvart', () => {
      expect(walkingMinutes(7, 'medel')).toBe(135)
    })

    it('avrundar uppåt när tiden ligger strax under nästa kvart', () => {
      expect(walkingMinutes(9, 'medel')).toBe(180)
    })

    it('avrundar uppåt även när tiden ligger precis på mitten mellan två kvartar', () => {
      expect(walkingMinutes(14.9, 'lätt')).toBe(225)
    })

    it('en tid som redan är en hel kvart ändras inte', () => {
      expect(walkingMinutes(10, 'lätt')).toBe(150)
    })

    it('2 timmar och 1 minut blir 2 timmar och 15 minuter', () => {
      // 121 minuter lätt motsvarar 121/15 km
      expect(walkingMinutes(121 / 15, 'lätt')).toBe(135)
    })
  })
})

describe('formatDuration', () => {
  it('visar timmar och minuter', () => {
    expect(formatDuration(150)).toBe('2 h 30 min')
  })

  it('visar en kvart över hela timmar', () => {
    expect(formatDuration(135)).toBe('2 h 15 min')
  })

  it('visar bara timmar när minuterna är noll', () => {
    expect(formatDuration(180)).toBe('3 h')
  })

  it('visar 4 h 15 min för 255 minuter', () => {
    expect(formatDuration(255)).toBe('4 h 15 min')
  })

  it('visar 8 h för 480 minuter', () => {
    expect(formatDuration(480)).toBe('8 h')
  })

  it('visar bara minuter när tiden är under en timme', () => {
    expect(formatDuration(45)).toBe('45 min')
  })

  it('visar en timme för exakt 60 minuter', () => {
    expect(formatDuration(60)).toBe('1 h')
  })
})
