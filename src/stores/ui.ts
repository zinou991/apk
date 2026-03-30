import { defineStore } from 'pinia'

export const useUIStore = defineStore('ui', {
  state: () => ({
    showAdd: false,
    // a counter to indicate open requests (useful if we want to re-open with defaults)
    openCounter: 0,
    // optional payload provided when opening Add modal (e.g., { category, walletId })
    addPayload: null as any
    ,
    // simple toast system
    toasts: [] as Array<{ id: number; message: string; type?: string; timeout?: number }>,
    // confirm dialog state (used by askConfirm)
    confirmMessage: null as string | null,
    // optional localized labels for confirm modal
    confirmOkText: 'OK' as string,
    confirmCancelText: 'Cancel' as string,
    // internal resolver for current confirm dialog (stored on state to be callable from components)
    confirmResolve: null as any
    ,
    // global wallet modal
    showWalletModal: false
  }),
  actions: {
    openAdd(payload?: any) {
      this.showAdd = true
      this.openCounter += 1
      this.addPayload = payload ?? null
    },
    closeAdd() {
      this.showAdd = false
    }
    ,
    notify(message: string, type = 'info', timeout = 5000) {
      const id = Date.now() + Math.floor(Math.random() * 1000)
      this.toasts.push({ id, message, type, timeout })
      // auto-remove after timeout
      setTimeout(() => {
        const idx = this.toasts.findIndex(t => t.id === id)
        if (idx !== -1) this.toasts.splice(idx, 1)
      }, timeout)
      return id
    },
    removeToast(id: number) {
      const idx = this.toasts.findIndex(t => t.id === id)
      if (idx !== -1) this.toasts.splice(idx, 1)
    },
    // promise-style confirm dialog
    askConfirm(message: string, opts?: { okText?: string; cancelText?: string }) {
      return new Promise<boolean>((resolve) => {
        this.confirmMessage = message
        if (opts?.okText) this.confirmOkText = opts.okText
        else this.confirmOkText = 'OK'
        if (opts?.cancelText) this.confirmCancelText = opts.cancelText
        else this.confirmCancelText = 'Cancel'
        this.confirmResolve = (val: boolean) => {
          resolve(val)
          this.confirmMessage = null
          this.confirmResolve = null
        }
      })
    },
    // internal helper called by modal actions
    answerConfirm(val: boolean) {
      if (this.confirmResolve) this.confirmResolve(val)
      this.confirmMessage = null
      this.confirmResolve = null
    },
    openWalletModal() {
      this.showWalletModal = true
    },
    closeWalletModal() {
      this.showWalletModal = false
    }
  }
})
