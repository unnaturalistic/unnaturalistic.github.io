
const libraryView = document.getElementById("library-view");
const essayView = document.getElementById("essay-view");
const essayList = document.getElementById("essay-list");
const essayCount = document.getElementById("essay-count");

const articleCategory = document.getElementById("article-category");
const articleTitle = document.getElementById("article-title");
const articleSubtitle = document.getElementById("article-subtitle");
const articleMeta = document.getElementById("article-meta");
const articleContent = document.getElementById("article-content");

const backButton = document.getElementById("essay-back");

let essays = [];

// LOAD ESSAYS FROM JSON

async function loadEssays() {
    try {
        const response = await fetch("essays.json");

        if (!response.ok) {
            throw new Error("Could not load essays.json");
        }

        const data = await response.json();

        if (!Array.isArray(data.essays)) {
            throw new Error("Invalid essay database format");
        }

        essays = data.essays;

        displayEssayLibrary();

    } catch (error) {
        console.error(error);

        essayList.innerHTML = "";

        const message = document.createElement("div");
        message.className = "error-message";
        message.textContent =
            "Unable to load essays. We've been breached, They know about us. Please try again later.";

        essayList.appendChild(message);
        essayCount.textContent = "ERROR";
    }
}


// DISPLAY THE ESSAY LIBRARY

function displayEssayLibrary() {
    essayList.innerHTML = "";

    essayCount.textContent =
        String(essays.length).padStart(2, "0") + " ESSAYS";

    if (essays.length === 0) {
        const message = document.createElement("div");
        message.className = "loading";
        message.textContent = "No essays have been published yet.";
        essayList.appendChild(message);
        return;
    }

    essays.forEach((essay) => {
        const card = document.createElement("button");

        card.className = "essay-card";
        card.type = "button";

        const category = document.createElement("div");
        category.className = "essay-category";
        category.textContent = essay.category || "ESSAY";

        const title = document.createElement("h3");
        title.textContent = essay.title;

        const description = document.createElement("p");
        description.textContent = essay.subtitle || "";

        const readMore = document.createElement("div");
        readMore.className = "read-more";
        readMore.textContent = "READ ESSAY →";

        card.append(category, title, description, readMore);

        card.addEventListener("click", () => {
            openEssay(essay.id);
        });

        essayList.appendChild(card);
    });
}


// DISPLAY ONE FULL ESSAY

function openEssay(id) {
    const essay = essays.find(item => item.id === id);

    if (!essay) {
        return;
    }

    articleCategory.textContent = essay.category || "ESSAY";
    articleTitle.textContent = essay.title;
    articleSubtitle.textContent = essay.subtitle || "";

    articleMeta.replaceChildren();

    const author = document.createElement("span");
    author.textContent = "UNNATURALISTIC";

    const separator = document.createTextNode(" / ");

    const date = document.createTextNode(essay.date || "UNDATED");

    articleMeta.append(author, separator, date);

    articleContent.replaceChildren();

    if (Array.isArray(essay.content)) {
        essay.content.forEach(block => {
            renderContentBlock(block);
        });
    }

    libraryView.classList.add("hidden");
    essayView.classList.add("active");

    window.scrollTo({
        top: 0,
        behavior: "smooth"
    });

    // Update URL without reloading the page
    const url = new URL(window.location.href);
    url.searchParams.set("essay", essay.id);
    history.pushState({ essay: essay.id }, "", url);
}


// RENDER INDIVIDUAL CONTENT BLOCKS

function renderContentBlock(block) {
    let element;

    switch (block.type) {

        case "heading":
            element = document.createElement("h2");
            element.textContent = block.text || "";
            break;

        case "paragraph":
            element = document.createElement("p");
            element.textContent = block.text || "";
            break;

        case "quote":
            element = document.createElement("blockquote");

            const quoteText = document.createElement("p");
            quoteText.textContent = block.text || "";

            element.appendChild(quoteText);
            break;

        case "divider":
            element = document.createElement("hr");
            break;

        default:
            return;
    }

    articleContent.appendChild(element);
}


// RETURN TO THE LIBRARY

function closeEssay(updateHistory = true) {
    essayView.classList.remove("active");
    libraryView.classList.remove("hidden");

    if (updateHistory) {
        const url = new URL(window.location.href);
        url.searchParams.delete("essay");
        history.pushState({}, "", url);
    }

    window.scrollTo({
        top: 0,
        behavior: "smooth"
    });
}

backButton.addEventListener("click", () => {
    closeEssay();
});


// SUPPORT BROWSER BACK/FORWARD BUTTONS

window.addEventListener("popstate", () => {
    const selectedId =
        new URLSearchParams(window.location.search).get("essay");

    if (selectedId) {
        openEssayFromHistory(selectedId);
    } else {
        closeEssay(false);
    }
});

function openEssayFromHistory(id) {
    const essay = essays.find(item => item.id === id);

    if (!essay) {
        closeEssay(false);
        return;
    }

    articleCategory.textContent = essay.category || "ESSAY";
    articleTitle.textContent = essay.title;
    articleSubtitle.textContent = essay.subtitle || "";

    articleMeta.replaceChildren();

    const author = document.createElement("span");
    author.textContent = "UNNATURALISTIC";

    articleMeta.append(
        author,
        document.createTextNode(" / " + (essay.date || "UNDATED"))
    );

    articleContent.replaceChildren();

    if (Array.isArray(essay.content)) {
        essay.content.forEach(renderContentBlock);
    }

    libraryView.classList.add("hidden");
    essayView.classList.add("active");

    window.scrollTo(0, 0);
}


// INITIALIZE

loadEssays().then(() => {
    const selectedId =
        new URLSearchParams(window.location.search).get("essay");

    if (selectedId) {
        openEssayFromHistory(selectedId);
    }
});
