/** @type {import('stylelint').Config} */
module.exports = {
    customSyntax: "postcss-scss",
    extends: [
        "stylelint-config-standard-scss",
        "stylelint-config-clean-order"
    ],
    plugins: ["stylelint-order"],
    ignoreFiles: ["**/*.min.css", "dist/**", "node_modules/**"],
    rules: {
        "selector-class-pattern": "^[a-z][a-z0-9-]*(__[a-z0-9-]+)?(--[a-z0-9-]+)?$",
        "scss/dollar-variable-pattern": "^[_a-z][a-z0-9-]*",
        "scss/percent-placeholder-pattern": "^[a-z0-9\\-]+$",
        "scss/at-mixin-pattern": "^[a-z0-9\\-]+$",
        "no-empty-source": null,
        "scss/at-rule-no-unknown": [true, {
            ignoreAtRules: ["tailwind", "apply", "layer", "variants", "responsive", "screen", "source", "theme", "utility", "variant"]
        }],
    }
};
