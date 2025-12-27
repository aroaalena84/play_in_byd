function getShortMonthName(monthIndex) {
    const months = ["Jan", "Feb", "Mar", "Apr", "May", "Jun",
        "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"];

    // monthIndex can be 0-11 or a Date object
    if (monthIndex instanceof Date) {
        return months[monthIndex.getMonth()];
    }

    // If passed as number
    return months[monthIndex];
}

module.exports = getShortMonthName