/**
 * Toast Service for Product Search MFE
 * This service provides a simple interface to show toast messages
 * by communicating with the global toast service through the event bus
 */
export class ToastService {
  private static getEventBus() {
    try {
      const rootModule = (window as any).root;
      if (rootModule && rootModule.eventBus) {
        return rootModule.eventBus;
      }
      return null;
    } catch (error) {
      console.error('ToastService: Failed to load eventBus:', error);
      return null;
    }
  }

  /**
   * Show a success toast message
   */
  static showSuccess(message: string, duration?: number): void {
    const eventBus = this.getEventBus();
    if (eventBus && eventBus.showToast) {
      eventBus.showToast({
        message,
        type: 'success',
        duration: duration || 4000
      }, 'product-search-mfe');
    } else {
      console.warn('ToastService: Event bus not available, falling back to console log');
      console.log(`SUCCESS: ${message}`);
    }
  }

  /**
   * Show an error toast message
   */
  static showError(message: string, duration?: number): void {
    const eventBus = this.getEventBus();
    if (eventBus && eventBus.showToast) {
      eventBus.showToast({
        message,
        type: 'error',
        duration: duration || 5000
      }, 'product-search-mfe');
    } else {
      console.warn('ToastService: Event bus not available, falling back to console log');
      console.error(`ERROR: ${message}`);
    }
  }

  /**
   * Show an info toast message
   */
  static showInfo(message: string, duration?: number): void {
    const eventBus = this.getEventBus();
    if (eventBus && eventBus.showToast) {
      eventBus.showToast({
        message,
        type: 'info',
        duration: duration || 4000
      }, 'product-search-mfe');
    } else {
      console.warn('ToastService: Event bus not available, falling back to console log');
      console.log(`INFO: ${message}`);
    }
  }

  /**
   * Show a warning toast message
   */
  static showWarning(message: string, duration?: number): void {
    const eventBus = this.getEventBus();
    if (eventBus && eventBus.showToast) {
      eventBus.showToast({
        message,
        type: 'warning',
        duration: duration || 4500
      }, 'product-search-mfe');
    } else {
      console.warn('ToastService: Event bus not available, falling back to console log');
      console.warn(`WARNING: ${message}`);
    }
  }
}