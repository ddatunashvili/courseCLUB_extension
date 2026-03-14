

// contentScript.js
// Function to filter articles based on stored values
function filterArticles(targetStrings, includeTags) {
    const articles = document.querySelectorAll("article");
    if (articles.length > 0) {
        articles.forEach(article => {
            const article_tags = article.querySelectorAll("a");
            const combinedText = Array.from(article_tags)
                .map(tag => tag.textContent.trim())
                .join(' ');

            // let includesAll = targetStrings.every(target => combinedText.includes(target));
            let includesAll = targetStrings.every(tag => combinedText.toLowerCase().includes(tag.toLowerCase()));
            let includesAny = targetStrings.some(tag => combinedText.toLowerCase().includes(tag.toLowerCase()));

            console.log(includesAll)
            if (includeTags) {
                if (!includesAll) {
                    article.remove();

                }
            } else {
                if (includesAny) {
                    console.log("removed")
                    article.remove();
                }
            }
            // Count the remaining visible articles
            let remainingArticlesCount = document.querySelectorAll("article:not([style*='display: none'])").length;

            const url = window.location.href;

            // Use a regular expression to find the page number
            const match = url.match(/\/page\/(\d+)\//);

            if (match) {
                const pageNumber = parseInt(match[1], 10);
                console.log(`Current page number: ${pageNumber}`);

                if (remainingArticlesCount === 0) {
                    // Move to the next page
                    const nextPageNumber = pageNumber + 1;
                    const nextPageUrl = url.replace(/\/page\/\d+\//, `/page/${nextPageNumber}/`);

                    window.location.href = nextPageUrl;
                }
            } else {
                console.log('Page number not found');
            }
        });


    }
}

document.addEventListener("DOMContentLoaded", () => {

    // Load data from chrome.storage.local and filter articles
    chrome.storage.local.get(["targetStrings", "includeTags"], (result) => {
        const targetStrings = result.targetStrings || [];
        console.log(result)
        const includeTags = result.includeTags === 'true';

        filterArticles(targetStrings, includeTags);
    });

    // Listen for messages from the popup script
    chrome.runtime.onMessage.addListener((message, sender, sendResponse) => {
        if (message.action === 'reloadPage') {
            window.location.reload();
        }
    });
})