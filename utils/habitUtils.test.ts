import {calculateProgress, calculateStreak, toDateKey} from './habitUtils';

describe('calculated progress utility function', () => {
    test('should return 0% when total is 0', () => {
        expect(calculateProgress(0,0)).toBe(0);
    });

    test('returns 50% when half of the tasks are completed', () => {
        expect(calculateProgress(4,2)).toBe(50);
    });

    test('returns 100% when all tasks are completed', () => {
        expect(calculateProgress(5,5)).toBe(100);
    });
    
    test('returns 30.33% when 3 out of 10 tasks are completed', () => {
        expect(calculateProgress(10,3)).toBe(30);
    });     
});

describe('calculateStreak with 3-day grace period', () => {
    test('counts completions up to 3 days apart', () => {
        expect(calculateStreak(['2026-12-25', '2026-12-28', '2026-12-30'], '2026-12-31')).toBe(3);
    });

    test('is 0 when the last completion is older than the grace period', () => {
        expect(calculateStreak(['2026-12-20'], '2026-12-31')).toBe(0);
    });

    test('stops at the first large gap', () => {
        expect(calculateStreak(['2026-12-01', '2026-12-30', '2026-12-31'], '2026-12-31')).toBe(2);
    });
});

describe('toDateKey', () => {
    test('uses the local day just after midnight', () => {
        expect(toDateKey(new Date(2027, 0, 1, 0, 30))).toBe('2027-01-01');
    });
});
