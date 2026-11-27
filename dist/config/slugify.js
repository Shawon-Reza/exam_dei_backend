export const slugify = (text) => {
    return text
        .toLowerCase()
        .trim()
        .normalize("NFC")
        .replace(/[^\p{L}\p{N}]+/gu, "-")
        .replace(/^-+|-+$/g, "");
};
//# sourceMappingURL=slugify.js.map