// VISUALMOMENTS - COMPLETE IMAGE GALLERY
// ==========================================

// ---------- ORIGINAL GALLERY IMAGES ----------

const originalImages = [
    { id: "nature-1", title: "Mountain Lake", category: "nature", description: "A peaceful lake surrounded by beautiful mountains.", src: "https://images.unsplash.com/photo-1470770841072-f978cf4d019e?w=900" },
    { id: "nature-2", title: "Green Forest", category: "nature", description: "A beautiful green forest filled with natural beauty.", src: "https://images.unsplash.com/photo-1448375240586-882707db888b?w=900" },
    { id: "nature-3", title: "Ocean Waves", category: "nature", description: "Beautiful ocean waves meeting the shore.", src: "https://images.unsplash.com/photo-1507525428034-b723cf961d3e?w=900" },
    { id: "nature-4", title: "Sunset Mountains", category: "nature", description: "A stunning sunset behind mountain peaks.", src: "https://images.unsplash.com/photo-1464822759023-fed622ff2c3b?w=900" },
    { id: "nature-5", title: "Waterfall", category: "nature", description: "A breathtaking waterfall surrounded by greenery.", src: "https://images.unsplash.com/photo-1432405972618-c60b0225b8f9?w=900" },
    { id: "nature-6", title: "Desert Landscape", category: "nature", description: "A beautiful desert landscape under the open sky.", src: "https://images.unsplash.com/photo-1509316785289-025f5b846b35?w=900" },

    { id: "city-1", title: "New York City", category: "city", description: "An impressive modern cityscape.", src: "https://images.unsplash.com/photo-1497366754035-f200968a6e72?w=900" },
    { id: "city-2", title: "City Streets", category: "city", description: "A lively city street filled with buildings and lights.", src: "https://images.unsplash.com/photo-1519608487953-e999c86e7455?w=900" },
    { id: "city-3", title: "Night City", category: "city", description: "A beautiful city illuminated at night.", src: "https://images.unsplash.com/photo-1519501025264-65ba15a82390?w=900" },
    { id: "city-4", title: "Modern Architecture", category: "city", description: "Modern architecture reaching towards the sky.", src: "https://images.unsplash.com/photo-1487958449943-2429e8be8625?w=900" },
    { id: "city-5", title: "City Bridge", category: "city", description: "A beautiful bridge connecting two parts of a city.", src: "https://images.unsplash.com/photo-1511818966892-d7d671e672a2?w=900" },
    { id: "city-6", title: "Urban Buildings", category: "city", description: "A collection of impressive urban buildings.", src: "https://images.unsplash.com/photo-1480714378408-67cf0d13bc1b?w=900" },

    { id: "animal-1", title: "Beautiful Lion", category: "animals", description: "A majestic lion in its natural environment.", src: "https://images.unsplash.com/photo-1546182990-dffeafbe841d?w=900" },
    { id: "animal-2", title: "Cute Cat", category: "animals", description: "A lovely cat captured in a beautiful photograph.", src: "https://images.unsplash.com/photo-1514888286974-6c03e2ca1dba?w=900" },
    { id: "animal-3", title: "Wild Elephant", category: "animals", description: "A magnificent elephant in the wild.", src: "https://images.unsplash.com/photo-1557050543-4d5f4e07ef46?w=900" },
    { id: "animal-4", title: "Colorful Parrot", category: "animals", description: "A colorful bird showing off its beautiful feathers.", src: "https://images.unsplash.com/photo-1552728089-57bdde30beb3?w=900" },
    { id: "animal-5", title: "Beautiful Deer", category: "animals", description: "A deer standing peacefully in nature.", src: "https://images.unsplash.com/photo-1484406566174-9da000fda645?w=900" },
    { id: "animal-6", title: "Fox in Nature", category: "animals", description: "A beautiful fox captured in its natural habitat.", src: "https://images.unsplash.com/photo-1474511320723-9a56873867b5?w=900" }
];

let uploadedImages = [];
let allImages = [...originalImages];
let activeCategory = "all";
let currentPopupIndex = -1;

let favourites = JSON.parse(
    localStorage.getItem("visualMomentsFavourites") || "[]"
);


// ---------- HTML ELEMENTS ----------

const welcomePage = document.getElementById("welcomePage");
const dashboard = document.getElementById("dashboard");
const exploreBtn = document.getElementById("exploreBtn");
const homeBtn = document.getElementById("homeBtn");
const themeToggle = document.getElementById("themeToggle");

const galleryGrid = document.getElementById("galleryGrid");
const searchInput = document.getElementById("searchInput");
const sortSelect = document.getElementById("sortSelect");

const uploadBtn = document.getElementById("uploadBtn");
const imageUpload = document.getElementById("imageUpload");
const uploadMessage = document.getElementById("uploadMessage");

const imageCount = document.getElementById("imageCount");
const emptyState = document.getElementById("emptyState");

const lightbox = document.getElementById("lightbox");
const lightboxImg = document.getElementById("lightboxImg");
const lightboxCaption = document.getElementById("lightboxCaption");
const lightboxCategory = document.getElementById("lightboxCategory");
const lightboxDimensions = document.getElementById("lightboxDimensions");
const lightboxDescription = document.getElementById("lightboxDescription");

const closeBtn = document.getElementById("closeBtn");
const prevBtn = document.getElementById("prevBtn");
const nextBtn = document.getElementById("nextBtn");


// ==========================================
// INDEXEDDB STORAGE
// ==========================================

const DB_NAME = "VisualMomentsDatabase";
const STORE_NAME = "uploadedImages";
const DB_VERSION = 1;

function openDatabase() {
    return new Promise((resolve, reject) => {
        const request = indexedDB.open(DB_NAME, DB_VERSION);

        request.onupgradeneeded = () => {
            const db = request.result;

            if (!db.objectStoreNames.contains(STORE_NAME)) {
                db.createObjectStore(STORE_NAME, { keyPath: "id" });
            }
        };

        request.onsuccess = () => resolve(request.result);
        request.onerror = () => reject(request.error);
    });
}

async function saveUploadedImage(image) {
    const db = await openDatabase();

    return new Promise((resolve, reject) => {
        const transaction = db.transaction(STORE_NAME, "readwrite");

        transaction.objectStore(STORE_NAME).put(image);

        transaction.oncomplete = () => {
            db.close();
            resolve();
        };

        transaction.onerror = () => {
            db.close();
            reject(transaction.error);
        };
    });
}

async function getUploadedImages() {
    const db = await openDatabase();

    return new Promise((resolve, reject) => {
        const transaction = db.transaction(STORE_NAME, "readonly");
        const request = transaction.objectStore(STORE_NAME).getAll();

        request.onsuccess = () => {
            db.close();
            resolve(request.result || []);
        };

        request.onerror = () => {
            db.close();
            reject(request.error);
        };
    });
}

async function deleteUploadedImage(id) {
    const db = await openDatabase();

    return new Promise((resolve, reject) => {
        const transaction = db.transaction(STORE_NAME, "readwrite");

        transaction.objectStore(STORE_NAME).delete(id);

        transaction.oncomplete = () => {
            db.close();
            resolve();
        };

        transaction.onerror = () => {
            db.close();
            reject(transaction.error);
        };
    });
}


// ==========================================
// INITIALIZE GALLERY
// ==========================================

async function initializeGallery() {
    loadTheme();

    try {
        uploadedImages = await getUploadedImages();
    } catch (error) {
        console.error("Could not load uploaded images:", error);
        uploadedImages = [];
        showUploadMessage("Could not load saved uploads.");
    }

    allImages = [...originalImages, ...uploadedImages];

    renderGallery();
}

initializeGallery();


// ==========================================
// WELCOME PAGE NAVIGATION
// ==========================================

exploreBtn.addEventListener("click", () => {
    welcomePage.classList.add("hidden");
    dashboard.classList.remove("hidden");
    window.scrollTo(0, 0);
});

homeBtn.addEventListener("click", () => {
    dashboard.classList.add("hidden");
    welcomePage.classList.remove("hidden");
    closePopup();
    window.scrollTo(0, 0);
});


// ==========================================
// DARK AND LIGHT MODE
// ==========================================

function loadTheme() {
    const savedTheme = localStorage.getItem("visualMomentsTheme");

    if (savedTheme === "light") {
        document.body.classList.add("light-mode");
    }

    updateThemeButton();
}

function updateThemeButton() {
    themeToggle.textContent =
        document.body.classList.contains("light-mode")
            ? "☾ Dark Mode"
            : "☀ Light Mode";
}

themeToggle.addEventListener("click", () => {
    document.body.classList.toggle("light-mode");

    const theme = document.body.classList.contains("light-mode")
        ? "light"
        : "dark";

    localStorage.setItem("visualMomentsTheme", theme);
    updateThemeButton();
});


// ==========================================
// GALLERY RENDERING
// ==========================================

function renderGallery() {
    galleryGrid.innerHTML = "";

    let filteredImages = [...allImages];

    if (activeCategory === "favourites") {
        filteredImages = filteredImages.filter(image =>
            favourites.includes(image.id)
        );
    } else if (activeCategory !== "all") {
        filteredImages = filteredImages.filter(image =>
            image.category === activeCategory
        );
    }

    const searchText = searchInput.value.toLowerCase().trim();

    if (searchText) {
        filteredImages = filteredImages.filter(image =>
            image.title.toLowerCase().includes(searchText) ||
            image.description.toLowerCase().includes(searchText) ||
            image.category.toLowerCase().includes(searchText)
        );
    }

    if (sortSelect.value === "az") {
        filteredImages.sort((a, b) => a.title.localeCompare(b.title));
    } else if (sortSelect.value === "za") {
        filteredImages.sort((a, b) => b.title.localeCompare(a.title));
    }

    imageCount.textContent =
        `${filteredImages.length} image${filteredImages.length !== 1 ? "s" : ""} found`;

    emptyState.classList.toggle("hidden", filteredImages.length !== 0);

    filteredImages.forEach(image => {
        const card = document.createElement("article");
        card.className = "gallery-item";
        card.dataset.id = image.id;

        const isFavourite = favourites.includes(image.id);
        const isUploaded = image.category === "uploads";

        card.innerHTML = `
            <div class="image-wrapper" data-action="open">
                <img src="${escapeHTML(image.src)}"
                     alt="${escapeHTML(image.title)}"
                     loading="lazy">

                <button class="favourite-btn ${isFavourite ? "favourited" : ""}"
                        data-action="favourite"
                        aria-label="Toggle favourite">
                    ♥
                </button>
            </div>

            <div class="card-info">
                <h3>${escapeHTML(image.title)}</h3>

                <p class="card-category">
                    ${escapeHTML(image.category)}
                </p>

                <div class="card-actions">
                    <button data-action="details">Details</button>
                    <button data-action="download">Download</button>
                    <button data-action="share">Share</button>

                    ${isUploaded ? `
                        <button data-action="edit" class="edit-btn">
                            ✏️ Edit
                        </button>

                        <button data-action="delete" class="delete-btn">
                            🗑 Delete
                        </button>
                    ` : ""}
                </div>
            </div>
        `;

        galleryGrid.appendChild(card);
    });
}

function escapeHTML(value) {
    return String(value).replace(/[&<>"']/g, character => ({
        "&": "&amp;",
        "<": "&lt;",
        ">": "&gt;",
        '"': "&quot;",
        "'": "&#039;"
    })[character]);
}


// ==========================================
// CATEGORY FILTERS
// ==========================================

document.querySelectorAll(".filter-btn").forEach(button => {
    button.addEventListener("click", () => {
        document.querySelector(".filter-btn.active")
            ?.classList.remove("active");

        button.classList.add("active");

        activeCategory = button.dataset.category;

        renderGallery();
    });
});


// ==========================================
// SEARCH AND SORT
// ==========================================

searchInput.addEventListener("input", renderGallery);
sortSelect.addEventListener("change", renderGallery);


// ==========================================
// IMAGE UPLOAD
// ==========================================

uploadBtn.addEventListener("click", () => {
    imageUpload.click();
});

imageUpload.addEventListener("change", async event => {
    const files = Array.from(event.target.files || []);

    if (files.length === 0) return;

    let addedCount = 0;

    for (const file of files) {
        if (!file.type.startsWith("image/")) {
            showUploadMessage("Please select image files only.");
            continue;
        }

        if (file.size > 8 * 1024 * 1024) {
            showUploadMessage(`${file.name} is larger than 8 MB.`);
            continue;
        }

        try {
            const dataURL = await readFileAsDataURL(file);

            const image = {
                id: `upload-${Date.now()}-${Math.random().toString(36).slice(2, 9)}`,
                title: file.name.replace(/\.[^/.]+$/, ""),
                category: "uploads",
                description: "An image uploaded to your personal VisualMoments gallery.",
                src: dataURL,
                uploadedAt: new Date().toISOString()
            };

            await saveUploadedImage(image);

            uploadedImages.push(image);
            allImages.push(image);

            addedCount++;

        } catch (error) {
            console.error("Image upload failed:", error);
            showUploadMessage(`Could not save ${file.name}.`);
        }
    }

    if (addedCount > 0) {
        activeCategory = "uploads";

        document.querySelectorAll(".filter-btn").forEach(button => {
            button.classList.toggle(
                "active",
                button.dataset.category === "uploads"
            );
        });

        searchInput.value = "";
        sortSelect.value = "default";

        renderGallery();

        showUploadMessage(
            `${addedCount} image${addedCount > 1 ? "s" : ""} uploaded successfully!`
        );
    }

    imageUpload.value = "";
});

function readFileAsDataURL(file) {
    return new Promise((resolve, reject) => {
        const reader = new FileReader();

        reader.onload = () => resolve(reader.result);
        reader.onerror = () => reject(reader.error);

        reader.readAsDataURL(file);
    });
}

function showUploadMessage(message) {
    uploadMessage.textContent = message;

    setTimeout(() => {
        uploadMessage.textContent = "";
    }, 5000);
}


// ==========================================
// DELETE UPLOADED IMAGE
// ==========================================

async function removeUploadedImage(id) {
    const image = uploadedImages.find(item => item.id === id);

    if (!image) {
        alert("Only uploaded images can be deleted.");
        return;
    }

    const confirmed = confirm(
        `Are you sure you want to delete "${image.title}"?`
    );

    if (!confirmed) return;

    try {
        await deleteUploadedImage(id);

        uploadedImages = uploadedImages.filter(item => item.id !== id);
        allImages = allImages.filter(item => item.id !== id);

        favourites = favourites.filter(item => item !== id);

        localStorage.setItem(
            "visualMomentsFavourites",
            JSON.stringify(favourites)
        );

        if (
            currentPopupIndex !== -1 &&
            allImages[currentPopupIndex]?.id === id
        ) {
            closePopup();
        }

        renderGallery();

        showUploadMessage("Image deleted successfully!");

    } catch (error) {
        console.error("Image deletion failed:", error);
        alert("Unable to delete this image. Please try again.");
    }
}


// ==========================================
// EDIT IMAGE DETAILS
// ==========================================

let editingImageId = null;

function createEditImageModal() {
    if (document.getElementById("editImageModal")) return;

    const style = document.createElement("style");

    style.textContent = `
        #editImageModal {
            position: fixed;
            inset: 0;
            z-index: 10001;
            display: flex;
            align-items: center;
            justify-content: center;
            padding: 20px;
            background: rgba(0,0,0,.78);
            backdrop-filter: blur(8px);
        }

        #editImageModal.hidden {
            display: none;
        }

        .edit-image-panel {
            width: min(100%, 460px);
            padding: 26px;
            border: 1px solid rgba(255,255,255,.14);
            border-radius: 18px;
            background: #171629;
            color: #fff;
            box-shadow: 0 24px 70px rgba(0,0,0,.4);
        }

        body.light-mode .edit-image-panel {
            background: #fff;
            color: #202033;
            border-color: rgba(0,0,0,.12);
        }

        .edit-image-panel h2 {
            margin: 0 0 8px;
            font-size: 1.35rem;
        }

        .edit-image-panel .edit-help {
            margin: 0 0 20px;
            opacity: .72;
            font-size: .9rem;
        }

        .edit-image-panel label {
            display: block;
            margin: 14px 0 7px;
            font-weight: 600;
        }

        .edit-image-panel input,
        .edit-image-panel textarea {
            width: 100%;
            box-sizing: border-box;
            padding: 12px 13px;
            border: 1px solid rgba(150,150,180,.35);
            border-radius: 10px;
            outline: none;
            background: rgba(255,255,255,.07);
            color: inherit;
            font: inherit;
        }

        body.light-mode .edit-image-panel input,
        body.light-mode .edit-image-panel textarea {
            background: #f6f6fb;
        }

        .edit-image-panel textarea {
            min-height: 110px;
            resize: vertical;
        }

        .edit-image-actions {
            display: flex;
            justify-content: flex-end;
            gap: 10px;
            margin-top: 20px;
        }

        .edit-image-actions button {
            border: 0;
            border-radius: 9px;
            padding: 10px 16px;
            cursor: pointer;
            font: inherit;
            font-weight: 600;
        }

        #cancelImageEdit {
            background: rgba(150,150,180,.2);
            color: inherit;
        }

        #saveImageEdit {
            background: #8b5cf6;
            color: #fff;
        }

        #saveImageEdit:disabled {
            opacity: .6;
            cursor: wait;
        }

        .card-actions .edit-btn {
            background: rgba(139,92,246,.16);
        }
    `;

    document.head.appendChild(style);

    const modal = document.createElement("div");

    modal.id = "editImageModal";
    modal.className = "hidden";

    modal.innerHTML = `
        <form class="edit-image-panel" id="editImageForm">

            <h2>✏️ Edit Image Details</h2>

            <p class="edit-help">
                Update the title and description of your uploaded image.
            </p>

            <label for="editImageTitle">Image title</label>

            <input
                id="editImageTitle"
                type="text"
                maxlength="100"
                required
            >

            <label for="editImageDescription">Description</label>

            <textarea
                id="editImageDescription"
                maxlength="500"
                required
            ></textarea>

            <div class="edit-image-actions">

                <button type="button" id="cancelImageEdit">
                    Cancel
                </button>

                <button type="submit" id="saveImageEdit">
                    Save Changes
                </button>

            </div>

        </form>
    `;

    document.body.appendChild(modal);

    modal.addEventListener("click", event => {
        if (event.target === modal) {
            closeEditImageModal();
        }
    });

    document.getElementById("cancelImageEdit")
        .addEventListener("click", closeEditImageModal);

    document.getElementById("editImageForm")
        .addEventListener("submit", saveEditedImageDetails);
}

function openEditImageModal(id) {
    const image = uploadedImages.find(item => item.id === id);

    if (!image) {
        alert("Only uploaded images can be edited.");
        return;
    }

    createEditImageModal();

    editingImageId = id;

    document.getElementById("editImageTitle").value =
        image.title || "";

    document.getElementById("editImageDescription").value =
        image.description || "";

    document.getElementById("editImageModal")
        .classList.remove("hidden");

    document.body.style.overflow = "hidden";

    document.getElementById("editImageTitle").focus();
}

function closeEditImageModal() {
    const modal = document.getElementById("editImageModal");

    if (modal) {
        modal.classList.add("hidden");
    }

    editingImageId = null;

    if (lightbox.classList.contains("hidden")) {
        document.body.style.overflow = "";
    }
}

async function saveEditedImageDetails(event) {
    event.preventDefault();

    if (!editingImageId) return;

    const titleInput = document.getElementById("editImageTitle");
    const descriptionInput = document.getElementById("editImageDescription");
    const saveButton = document.getElementById("saveImageEdit");

    const title = titleInput.value.trim();
    const description = descriptionInput.value.trim();

    if (!title || !description) {
        alert("Please enter both a title and a description.");
        return;
    }

    const image = uploadedImages.find(
        item => item.id === editingImageId
    );

    if (!image) {
        alert("This uploaded image could not be found.");
        closeEditImageModal();
        return;
    }

    const updatedImage = {
        ...image,
        title,
        description
    };

    saveButton.disabled = true;
    saveButton.textContent = "Saving...";

    try {
        await saveUploadedImage(updatedImage);

        uploadedImages = uploadedImages.map(item =>
            item.id === updatedImage.id ? updatedImage : item
        );

        allImages = allImages.map(item =>
            item.id === updatedImage.id ? updatedImage : item
        );

        closeEditImageModal();

        renderGallery();

        showUploadMessage("Image details updated successfully!");

    } catch (error) {
        console.error("Could not update image details:", error);
        alert("Unable to save the changes. Please try again.");

    } finally {
        saveButton.disabled = false;
        saveButton.textContent = "Save Changes";
    }
}


// ==========================================
// FAVOURITES
// ==========================================

function toggleFavourite(id) {
    if (favourites.includes(id)) {
        favourites = favourites.filter(item => item !== id);
    } else {
        favourites.push(id);
    }

    localStorage.setItem(
        "visualMomentsFavourites",
        JSON.stringify(favourites)
    );

    renderGallery();
}


// ==========================================
// GALLERY BUTTON ACTIONS
// ==========================================

galleryGrid.addEventListener("click", async event => {
    const actionElement = event.target.closest("[data-action]");

    if (!actionElement) return;

    const card = actionElement.closest(".gallery-item");

    if (!card) return;

    const image = allImages.find(
        item => item.id === card.dataset.id
    );

    if (!image) return;

    const action = actionElement.dataset.action;

    if (action === "favourite") {
        event.stopPropagation();
        toggleFavourite(image.id);
    }

    if (action === "open" || action === "details") {
        openPopup(image.id);
    }

    if (action === "download") {
        await downloadImage(image);
    }

    if (action === "share") {
        await shareImage(image);
    }

    if (action === "edit") {
        openEditImageModal(image.id);
    }

    if (action === "delete") {
        await removeUploadedImage(image.id);
    }
});


// ==========================================
// IMAGE DETAILS POPUP
// ==========================================

function openPopup(id) {
    const index = allImages.findIndex(
        image => image.id === id
    );

    if (index === -1) return;

    currentPopupIndex = index;

    updatePopup();

    lightbox.classList.remove("hidden");

    document.body.style.overflow = "hidden";
}

function updatePopup() {
    const image = allImages[currentPopupIndex];

    if (!image) return;

    lightboxImg.src = image.src;
    lightboxImg.alt = image.title;

    lightboxCaption.textContent = image.title;
    lightboxCategory.textContent = image.category;
    lightboxDescription.textContent = image.description;

    lightboxDimensions.textContent = "Image dimensions: Loading...";

    lightboxImg.onload = () => {
        lightboxDimensions.textContent =
            `Image dimensions: ${lightboxImg.naturalWidth} × ${lightboxImg.naturalHeight} pixels`;
    };

    if (lightboxImg.complete && lightboxImg.naturalWidth) {
        lightboxDimensions.textContent =
            `Image dimensions: ${lightboxImg.naturalWidth} × ${lightboxImg.naturalHeight} pixels`;
    }
}

function closePopup() {
    pauseSlideshow();
    lightbox.classList.add("hidden");
    document.body.style.overflow = "";
    currentPopupIndex = -1;
}

function showNextImage() {
    if (currentPopupIndex === -1) return;

    currentPopupIndex =
        (currentPopupIndex + 1) % allImages.length;

    updatePopup();
}

function showPreviousImage() {
    if (currentPopupIndex === -1) return;

    currentPopupIndex =
        (currentPopupIndex - 1 + allImages.length) % allImages.length;

    updatePopup();
}

closeBtn.addEventListener("click", closePopup);
nextBtn.addEventListener("click", showNextImage);
prevBtn.addEventListener("click", showPreviousImage);

lightbox.addEventListener("click", event => {
    if (event.target === lightbox) {
        closePopup();
    }
});


// ==========================================
// KEYBOARD NAVIGATION
// ==========================================

document.addEventListener("keydown", event => {
    const editModal = document.getElementById("editImageModal");

    if (
        event.key === "Escape" &&
        editModal &&
        !editModal.classList.contains("hidden")
    ) {
        closeEditImageModal();
        return;
    }

    if (lightbox.classList.contains("hidden")) return;

    if (event.key === "Escape") {
        closePopup();
    }

    if (event.key === "ArrowRight") {
        showNextImage();
    }

    if (event.key === "ArrowLeft") {
        showPreviousImage();
    }
});


// ==========================================
// DOWNLOAD IMAGE
// ==========================================

async function downloadImage(image) {
    try {
        const response = await fetch(image.src);

        if (!response.ok) {
            throw new Error("Image download failed");
        }

        const blob = await response.blob();
        const objectURL = URL.createObjectURL(blob);

        const link = document.createElement("a");

        link.href = objectURL;
        link.download =
            `${image.title.replace(/[^a-z0-9-_]/gi, "_")}.jpg`;

        document.body.appendChild(link);
        link.click();
        link.remove();

        setTimeout(() => {
            URL.revokeObjectURL(objectURL);
        }, 1000);

    } catch (error) {
        if (image.src.startsWith("data:")) {
            const link = document.createElement("a");

            link.href = image.src;
            link.download =
                `${image.title.replace(/[^a-z0-9-_]/gi, "_")}.png`;

            document.body.appendChild(link);
            link.click();
            link.remove();

        } else {
            const link = document.createElement("a");

            link.href = image.src;
            link.target = "_blank";
            link.rel = "noopener";

            link.click();
        }
    }
}


// ==========================================
// SHARE IMAGE
// ==========================================

async function shareImage(image) {
    try {
        if (navigator.share && navigator.canShare) {
            const response = await fetch(image.src);
            const blob = await response.blob();

            const file = new File(
                [blob],
                `${image.title}.jpg`,
                { type: blob.type || "image/jpeg" }
            );

            if (navigator.canShare({ files: [file] })) {
                await navigator.share({
                    title: image.title,
                    text: image.description,
                    files: [file]
                });

                return;
            }
        }

        const shareURL = window.location.href.split("#")[0];

        if (navigator.share) {
            await navigator.share({
                title: image.title,
                text: image.description,
                url: shareURL
            });

        } else if (navigator.clipboard) {
            await navigator.clipboard.writeText(shareURL);
            alert("Gallery link copied to clipboard!");

        } else {
            prompt("Copy this gallery link:", shareURL);
        }

    } catch (error) {
        if (error.name !== "AbortError") {
            alert("Unable to share this image right now.");
        }
    }
}


// ==========================================
// VISUALMOMENTS - IMAGE SLIDESHOW
// ==========================================

let slideshowTimer = null;
let slideshowSpeed = 3000;

function createSlideshowControls() {
    // Prevent duplicate controls if this function is called again.
    if (document.getElementById("slideshowControls")) return;

    const controls = document.createElement("div");
    controls.id = "slideshowControls";

    controls.innerHTML = `
        <button type="button" id="slideshowPlay">▶ Play Slideshow</button>
        <button type="button" id="slideshowPause">⏸ Pause</button>

        <select id="slideshowSpeed" aria-label="Slideshow speed">
            <option value="5000">Slow (5 seconds)</option>
            <option value="3000" selected>Normal (3 seconds)</option>
            <option value="1500">Fast (1.5 seconds)</option>
        </select>
    `;

    Object.assign(controls.style, {
        display: "flex",
        justifyContent: "center",
        alignItems: "center",
        gap: "10px",
        flexWrap: "wrap",
        margin: "15px auto",
        padding: "10px",
        position: "relative",
        zIndex: "2"
    });

    lightbox.appendChild(controls);

    controls.querySelectorAll("button").forEach(button => {
        Object.assign(button.style, {
            padding: "10px 16px",
            border: "none",
            borderRadius: "8px",
            cursor: "pointer",
            background: "#7c3aed",
            color: "#ffffff",
            fontWeight: "600"
        });
    });

    const speedSelect = document.getElementById("slideshowSpeed");

    Object.assign(speedSelect.style, {
        padding: "10px",
        borderRadius: "8px",
        cursor: "pointer"
    });

    document.getElementById("slideshowPlay")
        .addEventListener("click", startSlideshow);

    document.getElementById("slideshowPause")
        .addEventListener("click", pauseSlideshow);

    speedSelect.addEventListener("change", () => {
        slideshowSpeed = Number(speedSelect.value);

        // If the slideshow is already playing, restart it at the new speed.
        if (slideshowTimer !== null) {
            startSlideshow();
        }
    });
}

function startSlideshow() {
    pauseSlideshow();

    if (currentPopupIndex === -1 || lightbox.classList.contains("hidden")) {
        alert("Please open an image first.");
        return;
    }

    slideshowTimer = window.setInterval(() => {
        if (currentPopupIndex === -1 || lightbox.classList.contains("hidden")) {
            pauseSlideshow();
            return;
        }

        showNextImage();
    }, slideshowSpeed);
}

function pauseSlideshow() {
    if (slideshowTimer !== null) {
        window.clearInterval(slideshowTimer);
        slideshowTimer = null;
    }
}

// Add slideshow controls once when the script loads.
createSlideshowControls();