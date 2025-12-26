document.addEventListener('DOMContentLoaded', () => {
    const slides = document.querySelectorAll('.slide');
    const prevBtn = document.getElementById('prevBtn');
    const nextBtn = document.getElementById('nextBtn');
    const slideCounter = document.getElementById('slide-counter');

    let currentSlide = 0;

    function showSlide(n) {
        // Hide the current slide
        slides[currentSlide].classList.remove('active-slide');

        // Calculate the new slide index
        currentSlide = (n + slides.length) % slides.length;

        // Show the new slide
        slides[currentSlide].classList.add('active-slide');
        
        // Update the counter
        updateCounter();
    }

    function updateCounter() {
        slideCounter.textContent = `${currentSlide + 1} / ${slides.length}`;
    }

    // Event Listeners for buttons
    prevBtn.addEventListener('click', () => {
        showSlide(currentSlide - 1);
    });

    nextBtn.addEventListener('click', () => {
        showSlide(currentSlide + 1);
    });

    // Keyboard navigation
    document.addEventListener('keydown', (event) => {
        if (event.key === 'ArrowLeft') {
            showSlide(currentSlide - 1);
        } else if (event.key === 'ArrowRight') {
            showSlide(currentSlide + 1);
        }
    });

    // Initial setup
    showSlide(0);
});
