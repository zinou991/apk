import { CapacitorConfig } from '@capacitor/cli'

const config: CapacitorConfig = {
  appId: 'com.moneyflow.app',
  appName: 'MoneyFlow Pro',
  webDir: 'dist',
  bundledWebRuntime: false,
  plugins: {
    LocalNotifications: {
      smallIcon: 'ic_stat_icon_config_sample'
    },
    SafeArea: {
      offset: 0
    }
  },
  android: {
    allowMixedContent: true,
    webContentsDebuggingEnabled: false
  },
  server: {
    // When using live reload during development, set `url` to your dev server
    // e.g. `http://192.168.1.100:5173` and run `vite --host`.
    androidScheme: 'https'
  }
}

export default config
