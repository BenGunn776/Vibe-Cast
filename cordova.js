// Cordova placeholder for browser / web preview environment
if (typeof window !== 'undefined' && !window.cordova) {
  // Safe mock for splashscreen and deviceready in browser
  window.addEventListener('DOMContentLoaded', () => {
    document.dispatchEvent(new Event('deviceready'));
  });
}
