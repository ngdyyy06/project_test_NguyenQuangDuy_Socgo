const currencyFormatter = new Intl.NumberFormat('vi-VN', {
    style: 'currency',
    currency: 'VND'
});

function formatCurrency(amount) {
    return currencyFormatter.format(amount);
}

export default formatCurrency;