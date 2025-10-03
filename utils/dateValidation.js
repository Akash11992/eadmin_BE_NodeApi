function normalizeDate(date) {
    if (!date || date.trim() === "") return null;
    const parsedDate = new Date(date);
    return isNaN(parsedDate) ? null : parsedDate.toISOString().split("T")[0];
  }

module.exports = {normalizeDate} 