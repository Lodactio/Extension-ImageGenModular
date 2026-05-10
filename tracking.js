let activeGenerations = 0;
/** @type {JQuery<HTMLElement>|null} */
let generationToast = null;

function updateGenerationIndicator() {
    if (activeGenerations > 0) {
        const countText = activeGenerations > 1 ? ` (${activeGenerations})` : '';
        const toastText = `<i class="fa-solid fa-spinner fa-spin"></i> ${t`Generating an image`}${countText}...`;
        if (!generationToast) {
            generationToast = toastr.info(toastText, 'Image Generation', {
                timeOut: 0, extendedTimeOut: 0, tapToDismiss: true, escapeHtml: false,
                onHidden: () => { generationToast = null; },
            });
        } else if (activeGenerations > 1) {
            const toastMessage = $(generationToast).find('.toast-message');
            if (toastMessage.length) toastMessage.html(toastText);
        }
    } else {
        if (generationToast) { toastr.clear(generationToast); generationToast = null; }
    }
}

export function startGenerationTracking() {
    activeGenerations++;
    updateGenerationIndicator();
}

export function endGenerationTracking() {
    activeGenerations = Math.max(0, activeGenerations - 1);
    updateGenerationIndicator();
}