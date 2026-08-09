function timeSince(timestamp) {
    const seconds = Math.floor((Date.now() - timestamp) / 1000);
    const intervals = {
        year: 31536000,
        month: 2592000,
        week: 604800,
        day: 86400,
        hour: 3600,
        minute: 60,
        second: 1
    };

    for (const [unit, secondsInUnit] of Object.entries(intervals)) {
        const count = Math.floor(seconds / secondsInUnit);
        if (count >= 1) {
            return `${count} ${unit}${count > 1 ? 's' : ''} ago`;
        }
    }
    return "just now";
}

// Call the function when DOM is loaded
document.addEventListener('DOMContentLoaded', function () {
    const timeElement = document.getElementById('post-date-since');

    if (!timeElement) {
        return;
    }

    const timestamp = Number(timeElement.dataset.timestamp);

    // Keep the exact date rendered by Jekyll when no valid timestamp is provided.
    if (Number.isFinite(timestamp) && timestamp > 0) {
        timeElement.textContent = timeSince(timestamp);
    }
});
