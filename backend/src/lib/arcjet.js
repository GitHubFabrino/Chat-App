// import arcjet, { shield, detectBot, slidingWindow } from "@arcjet/node";
// import { ENV } from "./env.js";

// // Use DRY_RUN in any non-production env so Arcjet doesn't block local testing
// const devValues = new Set(["development", "dev", "local", "test", "staging"]);
// const ARCJET_ENV_VALUE = (ENV.ARCJET_ENV || "").toLowerCase();
// const NODE_ENV_VALUE = (ENV.NODE_ENV || "").toLowerCase();
// const isNonProd = devValues.has(ARCJET_ENV_VALUE) || (NODE_ENV_VALUE && NODE_ENV_VALUE !== "production");
// const MODE = isNonProd ? "DRY_RUN" : "LIVE";

// const aj = arcjet({
//     key: ENV.ARCJET_KEY,
//     rules: [
//       // Shield protects your app from common attacks e.g. SQL injection
//       shield({ mode: MODE }),
//       // Create a bot detection rule
//       detectBot({
//         mode: MODE, // Blocks requests in LIVE, logs only in DRY_RUN
//         // Block all bots except the following
//         allow: [
//           "CATEGORY:SEARCH_ENGINE", // Google, Bing, etc
//           // Uncomment to allow these other common bot categories
//           // See the full list at https://arcjet.com/bot-list
//           //"CATEGORY:MONITOR", // Uptime monitoring services
//           //"CATEGORY:PREVIEW", // Link previews e.g. Slack, Discord
//         ],
//       }),
//       // Create a token bucket rate limit. Other algorithms are supported.
//       slidingWindow({
//         mode: MODE,
//         max: 100,
//         interval: 60,
//       }),
//     ],
//   });
  

//   export default aj;

import arcjet, { shield, detectBot, slidingWindow } from "@arcjet/node";

import { ENV } from "./env.js";

const aj = arcjet({
  key: ENV.ARCJET_KEY,
  rules: [
    // Shield protects your app from common attacks e.g. SQL injection
    shield({ mode: "LIVE" }),
    // Create a bot detection rule
    detectBot({
      mode: "DRY_RUN", // Blocks requests. Use "DRY_RUN" to log only
      // Block all bots except the following
      allow: [
        "CATEGORY:SEARCH_ENGINE", // Google, Bing, etc
        // Uncomment to allow these other common bot categories
        // See the full list at https://arcjet.com/bot-list
        //"CATEGORY:MONITOR", // Uptime monitoring services
        //"CATEGORY:PREVIEW", // Link previews e.g. Slack, Discord
      ],
    }),
    // Create a token bucket rate limit. Other algorithms are supported.
    slidingWindow({
      mode: "DRY_RUN", // Blocks requests. Use "DRY_RUN" to log only
      max: 100,
      interval: 60,
    }),
  ],
});

export default aj;