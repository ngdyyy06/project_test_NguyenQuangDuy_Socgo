function normalizeText(text = '') {
    return text
        .trim()
        .toLowerCase()
        .normalize('NFD')
        .replace(/\p{M}/gu, '')
        .replace(/đ/g, 'd')
        .replace(/\s+/g, ' ');
}

export default normalizeText;