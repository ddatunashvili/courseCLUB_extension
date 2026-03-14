// popup.js
import './popup.css';
// Function to capitalize and update targetStrings
function updateTargetStrings(tags) {
    const targetStrings = tags.split(',')
        .map(tag => tag.trim())
        .map(tag => tag.charAt(0).toUpperCase() + tag.slice(1).toLowerCase());
    console.log('Updated targetStrings:', targetStrings);
    localStorage.setItem("targetStrings", JSON.stringify(targetStrings));
    chrome.storage.local.set({ "targetStrings": targetStrings });
}

// On DOMContentLoaded event
document.addEventListener('DOMContentLoaded', () => {
    const textarea = document.getElementById('myTextarea');
    const saveButton = document.getElementById('saveButton');
    const checkbox = document.getElementById('includeTags');

    try {
        // Load and set textarea value and checkbox state from localStorage
        const savedTags = localStorage.getItem("targetStrings");
        if (savedTags) {
            textarea.value = JSON.parse(savedTags).join(', ');
        }

        const savedIncludeTags = localStorage.getItem("includeTags");
        if (savedIncludeTags) {
            checkbox.checked = savedIncludeTags === 'true';
        }

    } catch (error) {
        console.error('Error loading from localStorage:', error);
    }

    saveButton.addEventListener('click', () => {
        const text = textarea.value;
        const includeTags = checkbox.checked;
        console.log('Saving to localStorage:', { text, includeTags });
        localStorage.setItem("includeTags", includeTags.toString());
        chrome.storage.local.set({ "includeTags": includeTags.toString() });
        updateTargetStrings(text);

        // Send a message to the content script to reload the page and apply changes
        chrome.tabs.query({ active: true, currentWindow: true }, (tabs) => {
            chrome.tabs.sendMessage(tabs[0].id, { action: 'reloadPage' });
        });
    });
});
