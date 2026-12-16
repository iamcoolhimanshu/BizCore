/**
 * Robust clipboard utility that works across:
 * 1. Secure contexts (HTTPS and localhost) via modern navigator.clipboard API.
 * 2. Insecure contexts (HTTP remote servers, external IP addresses like http://157.66.191.31:30178)
 *    via document.execCommand('copy') fallback with hidden textarea.
 * 3. Mobile devices (iOS/Android WebViews and Chrome).
 */
export const copyToClipboard = async (text) => {
  if (!text) return false;

  // 1. Try modern Async Clipboard API if available and context is secure
  try {
    if (typeof navigator !== "undefined" && navigator.clipboard && window.isSecureContext) {
      await navigator.clipboard.writeText(text);
      return true;
    }
  } catch (err) {
    // Fallback to legacy execCommand
  }

  // 2. Fallback using document.execCommand('copy') for plain HTTP origins
  try {
    const textArea = document.createElement("textarea");
    textArea.value = text;
    textArea.style.position = "fixed";
    textArea.style.left = "-9999px";
    textArea.style.top = "-9999px";
    textArea.style.opacity = "0";
    textArea.setAttribute("readonly", "");
    document.body.appendChild(textArea);
    textArea.focus();
    textArea.select();
    textArea.setSelectionRange(0, 99999); // Mobile compatibility
    const success = document.execCommand("copy");
    document.body.removeChild(textArea);
    return success;
  } catch (err) {
    console.warn("Could not copy text using execCommand:", err);
    return false;
  }
};

export default copyToClipboard;
