function formatDateToDDMMYYYY(isoDate = new Date()) {
    const date = new Date(isoDate);
    const day = String(date.getDate()).padStart(2, '0');       // 2-digit day
    const month = String(date.getMonth() + 1).padStart(2, '0'); // Month is 0-based
    const year = date.getFullYear();

    return `${day}-${month}-${year}`;
}

export default formatDateToDDMMYYYY;