"use strict";
// Stable CLI entry point used by Netlify, npm and the article publishing workflow.
require("./lib/build-site.cjs")(__dirname);
