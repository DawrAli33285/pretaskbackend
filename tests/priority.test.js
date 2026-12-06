const { calculatePriority } = require('../utils/priority');

const now = new Date('2026-12-06T10:00:00Z');

describe('calculatePriority', () => {
  it('scores higher for closer due dates with the same quantity', () => {
    const soon = calculatePriority({ quantity: 100, dueDate: '2026-12-08', status: 'Pending' }, now);
    const later = calculatePriority({ quantity: 100, dueDate: '2027-01-15', status: 'Pending' }, now);
    expect(soon).toBeGreaterThan(later);
  });

  it('scores higher for larger quantities with the same due date', () => {
    const big = calculatePriority({ quantity: 1000, dueDate: '2026-12-20', status: 'Pending' }, now);
    const small = calculatePriority({ quantity: 10, dueDate: '2026-12-20', status: 'Pending' }, now);
    expect(big).toBeGreaterThan(small);
  });

  it('returns 100 for a large overdue order and 0 for completed orders', () => {
    expect(calculatePriority({ quantity: 1000, dueDate: '2026-12-01', status: 'In Progress' }, now)).toBe(100);
    expect(calculatePriority({ quantity: 1000, dueDate: '2026-12-01', status: 'Completed' }, now)).toBe(0);
  });
});

