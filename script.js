// Get all gallery elements
const galleryItems = document.querySelectorAll(".gallery-item");
const filterButtons = document.querySelectorAll(".filter-btn");

// Lightbox elements
const lightbox = document.getElementById("lightbox");
const lightboxImg = document.getElementById("lightboxImg");

const closeBtn = document.getElementById("closeBtn");
const nextBtn = document.getElementById("nextBtn");
const prevBtn = document.getElementById("prevBtn");

// Store the currently selected image
let currentImage = 0;

// Store visible images
let visibleImages = [];

// Remember the gallery item that opened the lightbox
let lightboxTrigger = null;

// Update the visible images
function updateGallery() {
    visibleImages = Array.from(galleryItems).filter(item => {
        return item.style.display !== "none";
    });
}

// Display the selected image in lightbox
function showImage(index) {
    currentImage = index;

    const selectedImage = visibleImages[currentImage].querySelector("img");

    lightboxImg.src = selectedImage.src;
    lightboxImg.alt = selectedImage.alt;

    lightbox.hidden = false;
    closeBtn.focus();
}

// Close the lightbox and return focus to the selected gallery item
function closeLightbox() {
    lightbox.hidden = true;

    if (lightboxTrigger) {
        lightboxTrigger.focus();
        lightboxTrigger = null;
    }
}

// Open image when clicked
galleryItems.forEach(item => {
    item.addEventListener("click", function () {

        updateGallery();

        const selectedIndex = visibleImages.indexOf(item);

        lightboxTrigger = item;
        showImage(selectedIndex);
    });
});

// Filter images by category
filterButtons.forEach(button => {

    button.addEventListener("click", function () {

        const category = this.dataset.filter;

        filterButtons.forEach(btn => {
            btn.classList.remove("active");
        });

        this.classList.add("active");

        galleryItems.forEach(item => {

            const imageCategory = item.dataset.category;

            if (category === "all" || category === imageCategory) {
                item.style.display = "block";
            } else {
                item.style.display = "none";
            }

        });

        updateGallery();

    });

});

// Next image
nextBtn.addEventListener("click", function () {

    currentImage++;

    if (currentImage >= visibleImages.length) {
        currentImage = 0;
    }

    showImage(currentImage);

});

// Previous image
prevBtn.addEventListener("click", function () {

    currentImage--;

    if (currentImage < 0) {
        currentImage = visibleImages.length - 1;
    }

    showImage(currentImage);

});

// Close lightbox
closeBtn.addEventListener("click", closeLightbox);

// Close lightbox when clicking outside the image
lightbox.addEventListener("click", function (event) {

    if (event.target === lightbox) {
        closeLightbox();
    }
});

// Keyboard controls for the image gallery
document.addEventListener("keydown", function (event) {

    // Check whether lightbox is open
    if (lightbox.hidden) {
        return;
    }

    if (event.key === "ArrowRight") {
        event.preventDefault();
        nextBtn.click();
    }

    else if (event.key === "ArrowLeft") {
        event.preventDefault();
        prevBtn.click();
    }

    else if (event.key === "Escape") {
        closeLightbox();
    }

    else if (event.key === "Tab") {
        const firstButton = closeBtn;
        const lastButton = nextBtn;

        if (event.shiftKey && document.activeElement === firstButton) {
            event.preventDefault();
            lastButton.focus();
        } else if (!event.shiftKey && document.activeElement === lastButton) {
            event.preventDefault();
            firstButton.focus();
        }
    }

});