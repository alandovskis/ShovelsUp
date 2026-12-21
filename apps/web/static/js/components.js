// The design system's shared site header: header.site-header > a.brand + nav.site-nav > a, styled by forge.css and the
// brand's header tokens. The current page's link carries aria-current="page".
class ShovelsHeader extends HTMLElement {
    connectedCallback() {
        const header = document.createElement('header');
        header.className = 'site-header';

        const brand = document.createElement('a');
        brand.href = '/';
        brand.className = 'brand';
        const logo = document.createElement('img');
        logo.src = '/static/logo.svg';
        logo.alt = 'ShovelsUp';
        brand.appendChild(logo);

        const nav = document.createElement('nav');
        nav.className = 'site-nav';
        nav.setAttribute('aria-label', this.dataset.label || 'Main');

        const projectsLink = document.createElement('a');
        projectsLink.href = '/projects';
        projectsLink.textContent = this.dataset.projects || 'Projects';
        if (window.location.pathname === '/projects') {
            projectsLink.setAttribute('aria-current', 'page');
        }
        nav.appendChild(projectsLink);

        header.appendChild(brand);
        header.appendChild(nav);
        this.appendChild(header);
    }
}

customElements.define('shovels-header', ShovelsHeader);
