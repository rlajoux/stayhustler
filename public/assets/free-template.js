// Free request builder on the email-template guide. Everything runs in the browser; nothing is sent to the API.
(() => {
    // Add only links from affiliate programmes StayHustler has joined. The section stays hidden while this is empty.
    const PARTNERS = []; // { label: 'Compare hotel rates', url: 'https://…' }
    const MONTHS = ['January', 'February', 'March', 'April', 'May', 'June', 'July', 'August', 'September', 'October', 'November', 'December'];

    function formatDate(iso) {
        const [, month, day] = iso.split('-').map(Number);
        return `${day} ${MONTHS[month - 1]}`;
    }

    function buildRequest({ hotel, checkIn, checkOut, room, name, paid }) {
        const stay = `from ${formatDate(checkIn)} to ${formatDate(checkOut)}`;
        const signOff = `Thank you,\n${name || '[Your Name]'}`;
        if (paid) return {
            subject: `Room options for ${formatDate(checkIn)}`,
            body: `Hello,\n\nReservation: [Confirmation Number]\n\nI’ve booked a ${room} at ${hotel} ${stay}. Could you let me know whether a higher room category is available for the full stay? Please send the category and total additional price before making any change to my booking.\n\n${signOff}`
        };
        return {
            subject: `Room upgrade enquiry for ${formatDate(checkIn)}`,
            body: `Hello,\n\nReservation: [Confirmation Number]\n\nI’m looking forward to my stay at ${hotel} ${stay}. I’ve booked a ${room}.\n\nIf a higher room category is available for the full stay, would you be able to consider a complimentary upgrade? I understand this depends on availability and the hotel’s policy.\n\n${signOff}`
        };
    }

    if (typeof module === 'object' && module.exports) { module.exports = { buildRequest }; return; }

    const track = (name, params = {}) => { if (typeof gtag === 'function') gtag('event', name, params); };
    const form = document.getElementById('free-template-form');
    const result = document.getElementById('free-template-result');
    const copied = document.getElementById('free-template-copied');
    const field = name => form.elements[name].value.trim();

    form.addEventListener('submit', event => {
        event.preventDefault();
        const checkOut = form.elements.checkOut;
        checkOut.setCustomValidity(field('checkOut') > field('checkIn') ? '' : 'Check-out must be after check-in.');
        if (!form.reportValidity()) return;
        const paid = field('variant') === 'paid';
        const request = buildRequest({ hotel: field('hotel'), checkIn: field('checkIn'), checkOut: field('checkOut'), room: field('room'), name: field('name'), paid });
        document.getElementById('free-template-subject').textContent = `Subject: ${request.subject}`;
        document.getElementById('free-template-body').textContent = request.body;
        copied.textContent = '';
        result.hidden = false;
        result.scrollIntoView({ behavior: 'smooth', block: 'nearest' });
        track('free_template_built', { request_variant: paid ? 'paid' : 'complimentary' });
    });

    document.getElementById('free-template-copy').addEventListener('click', async () => {
        const text = `${document.getElementById('free-template-subject').textContent}\n\n${document.getElementById('free-template-body').textContent}`;
        try { await navigator.clipboard.writeText(text); copied.textContent = 'Copied. Add your reservation number before sending.'; track('free_template_copied'); }
        catch { copied.textContent = 'Copying is blocked in this browser. Select the text and copy it manually.'; }
    });

    document.querySelector('.guide-cta .btn-primary').addEventListener('click', () => track('paid_cta_click', { placement: 'guide_email_template' }));

    if (PARTNERS.length) {
        const section = document.getElementById('partner-links');
        for (const partner of PARTNERS) {
            const item = document.createElement('li'), link = document.createElement('a');
            link.href = partner.url; link.textContent = partner.label; link.rel = 'sponsored noopener'; link.target = '_blank';
            link.addEventListener('click', () => track('partner_click', { partner: partner.label }));
            item.append(link); section.querySelector('ul').append(item);
        }
        section.hidden = false;
    }
})();
