chrome.runtime.onInstalled.addListener(() => {
  console.log("TruthLens extension installed.");
});

chrome.runtime.onMessage.addListener((message, sender, sendResponse) => {
  if (message.tweetText) {
    chrome.storage.local.set({ tweetText: message.tweetText });
  }
});
