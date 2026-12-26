export const SUCCESS_POPUP_EVENT = 'etherna:success-popup';

export function showSuccessPopup(message = 'Data berhasil disimpan.') {
  if (typeof window === 'undefined') return;
  window.dispatchEvent(
    new CustomEvent(SUCCESS_POPUP_EVENT, {
      detail: {
        id: Date.now() + Math.random(),
        message,
      },
    })
  );
}
