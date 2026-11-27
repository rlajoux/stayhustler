const test = require('node:test');
const assert = require('node:assert/strict');
const { buildRequest } = require('../../public/assets/free-template');
const stay = { hotel: 'Audit Hotel', checkIn: '2026-10-30', checkOut: '2026-11-02', room: 'Deluxe King room', name: 'Sam Lee' };

test('free template states the booking facts and asks only for a complimentary upgrade', () => {
    const { subject, body } = buildRequest({ ...stay, paid: false });
    assert.equal(subject, 'Room upgrade enquiry for 30 October');
    assert(body.includes('my stay at Audit Hotel from 30 October to 2 November. I’ve booked a Deluxe King room.'));
    assert(body.includes('complimentary upgrade'));
    assert(!body.includes('price'));
    assert(body.endsWith('Thank you,\nSam Lee'));
});
test('paid variant asks for the price before any change and never accepts a charge', () => {
    const { subject, body } = buildRequest({ ...stay, paid: true });
    assert.equal(subject, 'Room options for 30 October');
    assert(body.includes('total additional price before making any change to my booking'));
    assert(!body.includes('complimentary'));
});
test('reservation number and a missing name stay as fields for the guest to complete', () => {
    const { body } = buildRequest({ ...stay, name: '', paid: false });
    assert(body.includes('Reservation: [Confirmation Number]'));
    assert(body.endsWith('[Your Name]'));
});
