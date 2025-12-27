// Utility to convert '03-05-2025 , 12:50 AM' to '2025-05-03T00:50'
function parseCustomDateTimeToInputValue(dateString: string) {
    const [datePart, timePartRaw] = dateString.split(',');
    const [day, month, year] = datePart.trim().split('-');
    let [time, meridian] = timePartRaw.trim().split(' ');
    let [hoursStr, minutes] = time.split(':');
    let hours = parseInt(hoursStr, 10);

    if (meridian.toUpperCase() === 'PM' && hours < 12) hours += 12;
    if (meridian.toUpperCase() === 'AM' && hours === 12) hours = 0;

    const formatted = `${year}-${month.padStart(2, '0')}-${day.padStart(2, '0')}T${hours
        .toString()
        .padStart(2, '0')}:${minutes}`;
    return formatted;
}

export default parseCustomDateTimeToInputValue