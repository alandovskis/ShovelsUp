// The design system's copy button: copies the page's canonical link and says beside the button, for a few seconds, that
// it did or could not. The button's own words never change.
const SHOWN_MS = 4000;

// For pages without a clipboard (not served over HTTPS) and browsers that refuse it.
function copyWithSelection(text) {
    const focused = document.activeElement;
    const textarea = document.createElement('textarea');
    textarea.value = text;
    textarea.setAttribute('readonly', '');
    textarea.style.position = 'fixed';
    textarea.style.opacity = '0';
    document.body.appendChild(textarea);
    textarea.select();
    let copied = false;
    try {
        copied = document.execCommand('copy');
    } catch (err) {
        copied = false;
    }
    textarea.remove();
    focused?.focus();
    return copied;
}

async function copy(text) {
    if (window.isSecureContext && navigator.clipboard) {
        try {
            await navigator.clipboard.writeText(text);
            return true;
        } catch (err) {
            // Refused: try the selection instead.
        }
    }
    return copyWithSelection(text);
}

const button = document.getElementById('copy-link-button');
const outcome = document.getElementById('copy-link-feedback');

if (button && outcome) {
    let timer;
    button.addEventListener('click', async () => {
        clearTimeout(timer);
        // Emptied first, so that the same words are read out again.
        outcome.textContent = '';
        const copied = await copy(button.dataset.copyUrl);
        outcome.textContent = copied ? button.dataset.copiedLabel : button.dataset.failedLabel;
        clearTimeout(timer);
        timer = setTimeout(() => { outcome.textContent = ''; }, SHOWN_MS);
    });
}
