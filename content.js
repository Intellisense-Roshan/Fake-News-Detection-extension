chrome.runtime.onMessage.addListener((message, sender, sendResponse) => {
  if (message.type === "GET_SELECTED_TEXT") {
    const tweetElement = document.querySelector("article div[lang]");
    const tweetText = tweetElement?.innerText;
    sendResponse({ selectedText: tweetText || "No tweet content found." });
  }
});
