function updateClock() {

    const now = new Date();

    const clock = document.getElementById("hero-clock");

    if (!clock) return;

    clock.textContent = now.toLocaleTimeString(
        "en-GB",
        {
            hour12: false
        }
    );

}

updateClock();
setInterval(updateClock, 1000);

document.getElementById("year").textContent =
    new Date().getFullYear();