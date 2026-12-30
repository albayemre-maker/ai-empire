/* Portal SDK Bridge — CrazyGames SDK v3 + Poki SDK + Local Ad Simulator
 * Handles Incognito-safe storage (Poki requirement) and ad-break mute hooks.
 */
(function (global) {
  "use strict";

  const PortalSDK = {
    provider: "local",
    initialized: false,
    onAudioSuspend: null,
    onAudioResume: null,
    onSimulateAd: null,

    async init() {
      if (this.initialized) return;
      this.initialized = true;

      if (global.PokiSDK && typeof global.PokiSDK.init === "function") {
        this.provider = "poki";
        try {
          await global.PokiSDK.init();
        } catch (_) {}
        return;
      }

      if (global.CrazyGames && global.CrazyGames.SDK) {
        this.provider = "crazygames";
        try {
          await global.CrazyGames.SDK.init();
        } catch (_) {}
        return;
      }

      this.provider = "local";
    },

    gameplayStart() {
      try {
        if (this.provider === "poki" && global.PokiSDK) global.PokiSDK.gameplayStart();
        else if (this.provider === "crazygames" && global.CrazyGames?.SDK?.game) {
          global.CrazyGames.SDK.game.gameplayStart();
        }
      } catch (_) {}
    },

    gameplayStop() {
      try {
        if (this.provider === "poki" && global.PokiSDK) global.PokiSDK.gameplayStop();
        else if (this.provider === "crazygames" && global.CrazyGames?.SDK?.game) {
          global.CrazyGames.SDK.game.gameplayStop();
        }
      } catch (_) {}
    },

    happytime() {
      try {
        if (this.provider === "crazygames" && global.CrazyGames?.SDK?.game) {
          global.CrazyGames.SDK.game.happytime();
        }
      } catch (_) {}
    },

    async showRewardedAd(label) {
      this.gameplayStop();
      if (typeof this.onAudioSuspend === "function") this.onAudioSuspend();

      let rewarded = false;
      try {
        if (this.provider === "poki" && global.PokiSDK) {
          rewarded = await global.PokiSDK.rewardedBreak();
        } else if (this.provider === "crazygames" && global.CrazyGames?.SDK?.ad) {
          rewarded = await new Promise((resolve) => {
            global.CrazyGames.SDK.ad.requestAd("rewarded", {
              adFinished: () => resolve(true),
              adError: () => resolve(false),
              adStarted: () => {}
            });
          });
        } else if (typeof this.onSimulateAd === "function") {
          rewarded = await this.onSimulateAd(label || "Rewarded Video");
        } else {
          rewarded = true;
        }
      } catch (_) {
        rewarded = false;
      } finally {
        if (typeof this.onAudioResume === "function") this.onAudioResume();
        this.gameplayStart();
      }
      return rewarded;
    },

    safeSave(key, value) {
      try {
        global.localStorage.setItem(key, JSON.stringify(value));
      } catch (_) {
        /* Incognito / blocked storage fallback */
      }
    },

    safeLoad(key) {
      try {
        const raw = global.localStorage.getItem(key);
        return raw ? JSON.parse(raw) : null;
      } catch (_) {
        return null;
      }
    }
  };

  global.PortalSDK = PortalSDK;
})(window);
