(() => {
    const site = window.XVISION_SITE || {};

    // Fill site settings (contact details, version, company) into the page.
    document.querySelectorAll('[data-site]').forEach((el) => {
        const value = site[el.dataset.site];
        if (!value) return;
        el.textContent = value;
        if (el.dataset.siteHref !== undefined) el.setAttribute('href', `${el.dataset.siteHref}${value}`);
    });
    document.querySelectorAll('[data-show]').forEach((el) => { if (!site[el.dataset.show]) el.remove(); });
    const year = document.getElementById('year');
    if (year) year.textContent = String(new Date().getFullYear());

    // Mobile menu.
    const toggle = document.querySelector('.menu-toggle');
    const menu = document.getElementById('menu');
    toggle.addEventListener('click', () => {
        const open = !menu.classList.contains('open');
        menu.classList.toggle('open', open);
        toggle.setAttribute('aria-expanded', String(open));
    });
    menu.querySelectorAll('a').forEach((a) => a.addEventListener('click', () => {
        menu.classList.remove('open');
        toggle.setAttribute('aria-expanded', 'false');
    }));

    // Before / after slider.
    document.querySelectorAll('.compare-slider').forEach((slider) => {
        const range = slider.querySelector('input[type=range]');
        const update = () => slider.style.setProperty('--pos', `${range.value}%`);
        range.addEventListener('input', update);
        update();
    });

    // "Request a demo" / "Request download link" links preselect the request type.
    const form = document.getElementById('contact-form');
    document.querySelectorAll('[data-intent]').forEach((link) => link.addEventListener('click', () => {
        const radio = form.querySelector(`input[name=intent][value="${link.dataset.intent}"]`);
        if (radio) radio.checked = true;
    }));

    // The form composes an email to the sales address (no third-party form service).
    const note = document.getElementById('form-note');
    form.addEventListener('submit', (event) => {
        event.preventDefault();
        const data = Object.fromEntries(new FormData(form).entries());
        let valid = true;
        for (const name of ['name', 'org', 'email']) {
            const input = form.elements[name];
            const ok = name === 'email' ? /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(input.value.trim()) : input.value.trim() !== '';
            input.classList.toggle('invalid', !ok);
            if (!ok && valid) input.focus();
            valid = valid && ok;
        }
        if (!valid) {
            note.textContent = 'Please enter your name, organisation and a valid email address.';
            note.className = 'form-note err';
            return;
        }
        if (!site.contactEmail) {
            note.textContent = 'The contact address is not set up yet. Please try again later.';
            note.className = 'form-note err';
            return;
        }
        const isDemo = data.intent !== 'download';
        const subject = `${isDemo ? 'Demo request' : 'Download request'} — ${data.org.trim()}`;
        const lines = [
            isDemo ? 'I would like to see a demonstration of XVision.' : 'Please send me the XVision installer download link.',
            '',
            `Name: ${data.name.trim()}`,
            `Organisation: ${data.org.trim()}`,
            `Email: ${data.email.trim()}`,
            data.phone ? `Phone: ${data.phone.trim()}` : '',
            data.country ? `Country: ${data.country.trim()}` : '',
            data.detector ? `Detector in use: ${data.detector.trim()}` : '',
            data.message ? `\n${data.message.trim()}` : '',
        ].filter((line) => line !== '');
        window.location.href = `mailto:${site.contactEmail}?subject=${encodeURIComponent(subject)}&body=${encodeURIComponent(lines.join('\n'))}`;
        note.textContent = `If your email program did not open, write to ${site.contactEmail}.`;
        note.className = 'form-note ok';
    });
})();
