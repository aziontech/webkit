// CANARY — must keep failing `oxfmt --check`.
// Semicolons, double quotes and 4-space indent violate .oxfmtrc.json
// (semi: false, singleQuote: true, tabWidth: 2).
// This tree is in the ignorePatterns of the root .oxfmtrc.json, so repo-wide
// `oxfmt --write` sweeps never "fix" it; the canary runner formats it with a
// copy of the config that has no ignorePatterns.
import { computed } from "vue";

const SIZES = ["small", "medium", "large"];

export const label = computed(() => {
    return SIZES[0];
});
